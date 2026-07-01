import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { PART_REPOSITORY } from '../../core/constants';
import { Part } from './part.entity';
import { PartCreateDto } from './dto/partCreate.dto';
import { TransactionsService } from '../transactions/transactions.service';
import { TransactionDto } from '../transactions/dto/transaction.dto';
import { PartTypesService } from '../part_types/part_types.service';
import { PartDeleteDto } from './dto/partDelete.dto';
import { SuppliersService } from '../suppliers/suppliers.service';
import { AttributesService } from '../attributes/attributes.service';
import * as XLSX from 'xlsx';
import { PartTypeAttributesService } from '../part_type_attributes/part_type_attributes.service';
import { PartAttributesValuesService } from '../part_attributes_values/part_attributes_values.service';
import { PartAttributeValue } from '../part_attributes_values/part.attribute.value.entity';
import { User } from '../users/user.entity';
import { Transaction } from '../transactions/transaction.entity';
import { PartType } from '../part_types/part.type.entity';
import { Supplier } from '../suppliers/supplier.entity';

export interface Product {
  typeExists: boolean;
  [key: string]: string | number | boolean;
}

export interface AddedPartInfo {
  name: string;
  part_number: string;
  part_type: string;
  quantity: number;
  added: boolean;
  errorMessage: string;
  supplier_name: string;
}

@Injectable()
export class PartsService {

  constructor(
    @Inject(PART_REPOSITORY) private readonly partsRepository: typeof Part,
    private readonly transactionService: TransactionsService,
    private readonly partTypeService: PartTypesService,
    private readonly supplierService: SuppliersService,
    private readonly attributesService: AttributesService,
    private readonly partAttributesValuesService: PartAttributesValuesService,
    private readonly partTypeAttributesService: PartTypeAttributesService

  ) {  }

  async readProductsFromExcel(buffer: Buffer) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const firstSheet = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheet];

    const fullData = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
    }) as any[][];

    if (!fullData || fullData.length < 20) {
      throw new BadRequestException('Неверный формат файла');
    }

    let foundCount = 0;
    let supplierName: string | null = null;
    let uploadStatus: string | null = null;

    for (const row of fullData) {
      const index = row.findIndex(cell =>
        typeof cell === 'string' && cell.toLowerCase().includes('грузоотправитель')
      );

      if (index !== -1) {
        foundCount++;

        if (foundCount === 2) {
          supplierName = row[index + 3] ?? null;
          break;
        }
      }
    }

    if (!supplierName) {
      throw new BadRequestException('Неверный формат файла(не найдена строка "Грузоотправитель")');
    }

    const expectedHeaders = {
      0: "№",
      1: "Наименование товара",
      5: "Кол-во",
      6: "Цена, руб.",
      9: "Стоимость, руб.",
      13: "Артикул",
      17: "Тип товара",
      21: "Атрибуты запчасти"
    };

    const headerRow = fullData[19] as string[];

    if (!headerRow) {
      throw new BadRequestException('Неверный формат файла(товарная таблица начинается не с ожидаемой строки)');
    }

    for (const index in expectedHeaders) {
      if (expectedHeaders.hasOwnProperty(index)) {
        const expectedHeader = expectedHeaders[index];
        const header = headerRow[parseInt(index)]?.trim();

        if (header !== expectedHeader) {
          throw new BadRequestException('Неверный формат файла(товарная таблица имеет неверную структуру)');
        }
      }
    }

    const sheetJson = XLSX.utils.sheet_to_json(sheet, { range: 19 }) as Record<string, any>[];

    if (!sheetJson.length) {
      throw new Error('Неверный формат файла(отсутствует товарная таблица)');
    }

    const products = sheetJson.filter(row => {
      const number = row['№'];
      const name = row['Наименование товара'];
      return typeof number === 'number' && name !== 'Итого:';
    });

    for (const [index, row] of products.entries()) {
      const attr = row['Атрибуты запчасти'];
      if (attr === undefined || attr === null || attr.toString().trim() === '') {
        throw new BadRequestException(`Ошибка в строке №${row['№'] ?? index + 1}: отсутствуют атрибуты запчасти`);
      }
    }

    return {
      supplier: supplierName,
      products: products,
    };
  }

  async findAll() {
    const parts = await this.partsRepository.findAll({
      include: [
        {
          model: Transaction,
          attributes: ['transaction_type', 'quantity'],
        },
        {
          model: PartType,
          attributes: ['name'],
        },
        {
          model: Supplier,
          attributes: ['company_name'],
        },
        {
          model: PartAttributeValue,
          include: [
            {
              association: 'attribute',
              attributes: ['name'],
            },
          ],
        },
      ],
    });

    return parts.map(part => {
      const totalQuantity = part.dataValues.transactions.reduce((acc, t) => {
        if (['delivery', 'deliveryByAdmin'].includes(t.transaction_type)) {
          return acc + t.quantity;
        } else if (['sale', 'removal'].includes(t.transaction_type)) {
          return acc - t.quantity;
        }
        return acc;
      }, 0);

      return {
        part_id: part.part_id,
        name: part.name,
        part_number: part.part_number,
        price: part.price,
        description: part.dataValues.description,
        supplier: part.dataValues.supplier?.company_name,
        partType: part.dataValues.partType.name,
        quantity: totalQuantity,
        attributes: part.dataValues.attributes.map(attr => ({
          name: attr.dataValues.attribute?.dataValues.name,
          value: attr.dataValues.value,
        })),
      };
    });
  }

  async findOne(id: number): Promise<Part | null> {
    return await this.partsRepository.findOne({where:{ part_id: id }});
  }

  async create(user: User,products: Product[], supplier: string) : Promise<AddedPartInfo[] | null>{
    return await this.processProducts(products,supplier,user);
  }

  /*async deleteByNumberAndType(part_number: string, part_type: string, supplier_name:string){
    const pt = await this.partTypeService.getIdByName(part_type);
    return await this.partsRepository.destroy({where:{ part_number: part_number ,part_type_id : pt, supplier_name: supplier_name}})
  }*/

  async updateDescription(partId: number, description: string) {
    const part = await this.partsRepository.findByPk(partId);

    if (!part) {
      throw new BadRequestException(`Запчасть с id ${partId} не найдена`);
    }

    part.description = description;
    await part.save();

    return { message: 'Описание обновлено' };
  }

  private async processProducts(
    products: Product[],
    supplier: string,
    user: User
  ): Promise<AddedPartInfo[]> {
    const addedPartsInfo: AddedPartInfo[] = [];
    for (const product of products) {

      if (!product) {
        continue;
      }

      const type = String(product['Тип товара']);
      const number = <string>product['Артикул'];
      const name = <string>product['Наименование товара'];
      const quantity = <number>product['Кол-во'];

      let partType = await this.partTypeService.ensurePartTypeExists(<string>product['Тип товара'])

      let partTypeAttributes = await this.partTypeService.getAttributesByName(<string>product['Тип товара']);

      let attributes = <string>product['Атрибуты запчасти'];

      if (!partTypeAttributes) {
        addedPartsInfo.push({
          name,
          part_number: number,
          part_type: type,
          quantity,
          supplier_name: supplier,
          added: false,
          errorMessage: "Тип запчасти не найден"
        });
        continue;
      }

      let attributesArray = attributes.split(';').filter(attr => attr.trim() !== '');

      if (attributesArray.length !== partTypeAttributes.length) {
        addedPartsInfo.push({
          name,
          part_number: number,
          part_type: type,
          quantity,
          supplier_name: supplier,
          added: false,
          errorMessage: `Неверное количество атрибутов`,
        });
        continue;
      }

      let invalid = false;
      const usedAttributes = new Set<number>();

      for (const attr of attributesArray) {
        const [attrName, attrValue] = attr.split(':');

        if (!attrName || !attrValue) {
          addedPartsInfo.push({
            name,
            part_number: number,
            part_type: type,
            quantity,
            supplier_name: supplier,
            added: false,
            errorMessage: `Некорректный формат атрибута: "${attr}"`,
          });
          invalid = true;
          break;
        }

        const matched = partTypeAttributes.find(
          pta => pta.attribute.name === attrName && !usedAttributes.has(pta.attribute.attribute_id)
        );

        if (!matched) {
          addedPartsInfo.push({
            name,
            part_number: number,
            part_type: type,
            quantity,
            supplier_name: supplier,
            added: false,
            errorMessage: `Атрибут "${attrName}" не разрешён для типа "${type}"`,
          });
          invalid = true;
          break;
        }

        usedAttributes.add(matched.attribute.attribute_id);
      }

      if (invalid) {
        continue;
      }

      const supplierNameFromDB = await this.supplierService.ensureSupplierExist(supplier);

      let incomingPrice: number;
      try {
        const priceString = <string>product['Цена, руб.'];
        if (priceString === undefined || priceString === null) {

          addedPartsInfo.push({
            name,
            part_number: number,
            part_type: type,
            quantity,
            supplier_name: supplier,
            added: false,
            errorMessage: "Цена не указана в файле"
          });
          continue;
        }
        const [num1, num2] = String(priceString).split(',');
        const pr = num2 === undefined ? num1 : `${num1}.${num2}`;
        incomingPrice = Number(pr);
        if (isNaN(incomingPrice)) {
          addedPartsInfo.push({
            name,
            part_number: number,
            part_type: type,
            quantity,
            supplier_name: supplier,
            added: false,
            errorMessage: `Некорректный формат цены: "${priceString}"`
          });
          continue;
        }
      } catch (error) {
        addedPartsInfo.push({
          name,
          part_number: number,
          part_type: type,
          quantity,
          supplier_name: supplier,
          added: false,
          errorMessage: `Ошибка при обработке цены: ${error.message}`
        });
        continue;
      }

      let existsCheck = await this.ensurePartDoesNotExist(String(product['Тип товара']),<string>product['Артикул'], supplierNameFromDB);

      if(existsCheck){

        await this.supplierService.ensureSupplierExist(supplierNameFromDB);

        let existingPart = await this.findExistingPartOrThrow(String(product['Тип товара']),<string>product['Артикул'],supplierNameFromDB);

        const oldPrice = existingPart.price;
        let priceWasUpdated = false;

        if (oldPrice !== incomingPrice) {
          existingPart.price = incomingPrice;
          await existingPart.save();
          priceWasUpdated = true;
        }

        const existingAttributes = await this.partAttributesValuesService.getValuesByPartId(existingPart.part_id);
        const newAttributesMap = new Map<string, string>();
        const parsedAttributes = attributes.split(';').filter(a => a.trim() !== '');

        for (const attr of parsedAttributes) {
          const [attrName, attrValue] = attr.split(':');
          newAttributesMap.set(attrName.trim(), attrValue.trim());
        }

        let mismatch = false;
        if (existingAttributes.length !== newAttributesMap.size) {
          mismatch = true;
        } else {
          for (const existingAttr of existingAttributes) {
            const attrName = existingAttr.dataValues.attribute.name;
            const existingValue = existingAttr.dataValues.value.trim();
            const newValue = newAttributesMap.get(attrName);

            if (newValue === undefined || newValue !== existingValue) {
              mismatch = true;
              break;
            }
          }
        }

        if (mismatch) {
          addedPartsInfo.push({
            name: existingPart.name,
            part_number: number,
            part_type: type,
            quantity,
            supplier_name: supplierNameFromDB,
            added: false,
            errorMessage: "Неверные значения атрибутов"
          });
          continue;
        }

        await this.transactionService.create({
          user_id: user.user_id,
          part_id: existingPart.part_id,
          transaction_type: user.role === 'admin' ? 'deliveryByAdmin' : 'delivery',
          quantity: <number>product['Кол-во']
        } as TransactionDto);

        addedPartsInfo.push({
          name: existingPart.name,
          part_number: number,
          part_type: type,
          quantity,
          supplier_name: supplierNameFromDB,
          added: true,
          errorMessage: priceWasUpdated ? "Цена обновлена, количество добавлено" : "Количество добавлено (цена не изменилась)"
        });

        continue;
      }

      let partCreateDto: PartCreateDto = {
        part_type_id: partType,
        part_number: <string>product['Артикул'],
        name: <string>product['Наименование товара'],
        description: '',
        price: incomingPrice,
        supplier_name: supplierNameFromDB,
        quantity: <number>product['Кол-во']
      }

      const { quantity: qty, ...partData } = partCreateDto;

      let newPart = await this.partsRepository.create<Part>(partData as Part)

      for (const attributeString of attributesArray) {
        const [name, value] = attributeString.split(':');
        let atrId: number = 0;

        let possibleAttributes = await this.attributesService.getAttributesByName(name.trim())

        for (const patr of possibleAttributes) {
          const check = await this.partTypeAttributesService.getAttributeByPartTypeIdAndName(
            newPart.part_type_id,
            patr.attribute_id
          );
          if (check) {
            atrId = check.dataValues.attribute_id;
            break;
          }
        }

        let partAttributeValue = {
          part_id: newPart.part_id,
          attribute_id: atrId,
          value: value.trim()
        };

        await this.partAttributesValuesService.create(partAttributeValue as PartAttributeValue);

      }

      await this.transactionService.create({
        user_id: user.user_id,
        part_id: newPart.part_id,
        transaction_type: user.role === 'admin' ? 'deliveryByAdmin' : 'delivery',
        quantity: partCreateDto.quantity
      } as TransactionDto);

      addedPartsInfo.push({
        name: newPart.name,
        part_number: number,
        part_type: type,
        quantity,
        supplier_name: supplierNameFromDB,
        added: true,
        errorMessage: "Нет"
      });

    }

    return addedPartsInfo
  }

  async delete(part: PartDeleteDto){

    const checkPart = await this.findExistingPartOrThrow(part.part_type_name, part.part_number, part.supplier_name);

    const partDeletion = await this.partsRepository.destroy<Part>({
      where: {
        part_number: checkPart.part_number,
        part_type_id: checkPart.part_type_id,
        supplier_name: checkPart.supplier_name
      }
    })

    await this.transactionService.delete(checkPart.part_id)

    return partDeletion
  }

  async findByPartNumber(part_number : string) : Promise<Part | null>{
    return await this.partsRepository.findOne<Part>({ where : {part_number} });
  }

  private async findExistingPartOrThrow(part_type_name: string, part_number: string, supplier_name: string) {
    const partTypeId = await this.partTypeService.getIdByName(part_type_name);

    if (!partTypeId) {
      throw new ConflictException('There is no part type with this name');
    }

    const checkPart = await this.partsRepository.findOne({
      where: {
        part_number,
        part_type_id: partTypeId,
        supplier_name: supplier_name
      }
    });

    if (!checkPart) {
      throw new ConflictException('There is no part with this combination of type and part_number');
    }

    return checkPart;
  }

  private async ensurePartDoesNotExist(part_type_name: string, part_number: string, supplier: string): Promise<boolean> {
    const partTypeId = await this.partTypeService.getIdByName(part_type_name);
    const existingPart = await this.partsRepository.findOne({
      where: {
        part_number: part_number,
        part_type_id: partTypeId,
        supplier_name: supplier
      }
    });

    return !!existingPart;

  }

}
