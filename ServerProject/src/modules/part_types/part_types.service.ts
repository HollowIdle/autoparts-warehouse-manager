import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { PART_TYPE_REPOSITORY } from '../../core/constants';
import { PartTypeDto } from './dto/part.type.dto';
import { PartType } from './part.type.entity';
import { AttributesService } from '../attributes/attributes.service';
import { PartTypeAttributesService } from '../part_type_attributes/part_type_attributes.service';
import { Attribute } from '../attributes/attribute.entity';
import { PartTypeAttribute } from '../part_type_attributes/part.type.attribute.entity';
import { PartTypeErrorDto } from './dto/PartTypeErrorDto';
import { PartTypeCreateDto } from './dto/partType.create.dto';

@Injectable()
export class PartTypesService {

  constructor(
    @Inject(PART_TYPE_REPOSITORY) private readonly partTypesRepository: typeof PartType,
    private readonly attributesService: AttributesService,
    private readonly partTypeAttributesService:PartTypeAttributesService
  ) {  }

  async findAll(){
    return await this.partTypesRepository.findAll({
      include:[
        {
          model: Attribute,
          as: 'attributes',
          through: { attributes: [] }
        },
      ]
    })
  }

  async delete(id: number) {
    await this.partTypesRepository.destroy({
      where: { part_type_id: id }
    });

    await this.partTypeAttributesService.delete(id);

    const unusedAttributes = await this.attributesService.findAll();

    const orphaned = unusedAttributes.filter(attr => !attr.dataValues.partTypes || attr.dataValues.partTypes.length === 0);

    for (const attr of orphaned) {
      await this.attributesService.delete(attr.attribute_id);
    }

    return { message: `Тип запчасти с id: ${id} успешно удалён` };
  }

  async getIdByName(name:string) : Promise<number | undefined>{
    let partType = await this.partTypesRepository.findOne(
      {
        where :{ name: name }
      })

    return partType?.part_type_id
  }

  async getAttributesByName(part_type_name: string): Promise<PartTypeAttribute[] | null>{
    let partTypeId = await this.getIdByName(part_type_name)
    if(!partTypeId){
      return null
    }

    let partTypeAttributes = await this.partTypeAttributesService.getAttributesByPartTypeId(partTypeId);
    if(!partTypeAttributes){
      return null
    }

    return partTypeAttributes
  }

  async create(partTypes: PartTypeDto[]): Promise<(PartTypeCreateDto| PartTypeErrorDto)[]> {

    let newPartTypes: (PartTypeCreateDto | PartTypeErrorDto)[] = []
    for (const partType of partTypes) {
      const upCaseInputName = partType.name.toUpperCase();

      const allPartTypes = await this.partTypesRepository.findAll();

      const isDuplicate = allPartTypes.some(
        pt => pt.name.trim().toUpperCase() === upCaseInputName
      );

      if (isDuplicate) {
        newPartTypes.push({
          message: `Part type with name [${partType.name}] already exists`,
          error: 'Bad Request',
          statusCode: 400,
        });
        continue;
      }

      const newPartType = await this.partTypesRepository.create({
        name: partType.name,
      } as PartType);

      newPartType.attributes = [];

      for (const attrName of partType.attributes) {
        const newAttribute = await this.attributesService.create({
          name: attrName,
        } as Attribute);

        newPartType.attributes.push(newAttribute);

        await this.partTypeAttributesService.create({
          part_type_id: newPartType.part_type_id,
          attribute_id: newAttribute.attribute_id,
        } as PartTypeAttribute);
      }

      let attributesStringArray: string[] =
        newPartType.attributes.map( atr => atr.dataValues.name)

      newPartTypes.push({
        name: newPartType.name,
        attributes: attributesStringArray
      })
    }

    return newPartTypes;
  }

  async checkTypeForTable(part_type_name: string){
    return await this.getIdByName(part_type_name)
  }

  async ensurePartTypeExists(part_type_name: string){
    let partTypeId = await this.getIdByName(part_type_name);
    if(!partTypeId){
      throw new BadRequestException('Part type does not exist');
    }
    return partTypeId
  }

}
