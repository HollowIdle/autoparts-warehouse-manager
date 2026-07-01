import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Put,
  Patch,
  Request,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors, Req, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { PartsService, Product } from './parts.service';
import { AuthGuard } from '@nestjs/passport';
import { Part as PartEntity } from './part.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { PartTypesService } from '../part_types/part_types.service';
import { PartTypeDto } from '../part_types/dto/part.type.dto';
import { Express } from 'express'
import { Roles } from '../../core/decorators/roles.decorator';
import { RolesGuard } from '../../core/guards/roles.guard';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Controller('parts')
export class PartsController {
  constructor(
    private readonly partsService : PartsService,
    private readonly partTypeService: PartTypesService,
    private readonly usersService: UsersService
  ) {  }

  @Get()
  async findAll(){
    return await this.partsService.findAll()
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('worker')
  @Patch(':id/description')
  async updateDescription(
    @Param('id') id: number,
    @Body('description') description: string
  ) {
    return this.partsService.updateDescription(id, description);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async create(@Request() req,
    @Body() body: {
      products: Product[],
      supplier: string,
      mode: 'onlyExisting' | 'createNewTypes' | 'cancel',
      adminPassword?: string
    }){
    if (body.mode === 'cancel') {
      return { message: 'Операция отменена пользователем' };
    }

    const isAdmin = req.user.role === 'admin';

    const unknownTypesMap = new Map<string, Set<string>>();
    const productsToImport: Product[] = [];

    for (const product of body.products) {
      if (!product.typeExists) {
        if (body.mode === 'onlyExisting') {
          console.warn(`Тип ${product['Тип товара']} не существует, пропускаем`);
          continue;
        }

        if (body.mode === 'createNewTypes') {

          if (!isAdmin) {
            if (!body.adminPassword) {
              throw new BadRequestException(
                'Для создания новых типов не администратором требуется пароль администратора.',
              );
            }

            const adminUser = await this.usersService.findOneByRole('admin');
            if (!adminUser) {
              throw new BadRequestException(
                'Не удалось найти учетную запись администратора для проверки пароля.',
              );
            }

            const isPasswordMatch = await bcrypt.compare(
              body.adminPassword,
              adminUser.password,
            );

            if (!isPasswordMatch) {
              throw new ForbiddenException('Неверный пароль администратора.');
            }
          }

          const attributesArray = (product['Атрибуты запчасти'] as string)
            .split(';')
            .filter(Boolean)
            .map((a) => a.split(':')[0]);

          const existing = unknownTypesMap.get(<string>product['Тип товара']) ?? new Set();
          attributesArray.forEach((attr) => existing.add(attr));
          unknownTypesMap.set(<string>product['Тип товара'], existing);
        }
      }

      productsToImport.push(product);
    }

    if (body.mode === 'createNewTypes' && unknownTypesMap.size > 0) {
      const partTypeDtos: PartTypeDto[] = [];

      for (const [name, attrSet] of unknownTypesMap.entries()) {
        partTypeDtos.push({
          name,
          attributes: Array.from(attrSet),
        } as PartTypeDto);
      }

      await this.partTypeService.create(partTypeDtos);
    }

    return await this.partsService.create(req.user,productsToImport,body.supplier);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('import/preview')
  @UseInterceptors(FileInterceptor('file'))
  async getPreview(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Файл не загружен');
    }

    const buffer = file.buffer;
    const { supplier, products } = await this.partsService.readProductsFromExcel(buffer);

    const checkedProducts: Product[] = [];

    const allPartTypes = await this.partTypeService.findAll();
    const existingTypeNamesLower = new Set<string>(
      allPartTypes.map(pt => pt.name.toLowerCase()));

    existingTypeNamesLower.forEach(pt => console.log(pt))

    for (const product of products) {
      const productTypeName = product['Тип товара'];
      let typeExists = false;

      if (productTypeName && typeof productTypeName === 'string') {
        const productTypeNameLower = productTypeName.toLowerCase();
        console.log(productTypeNameLower)
        typeExists = existingTypeNamesLower.has(productTypeNameLower);
      }

      checkedProducts.push({
        ...product,
        typeExists,
      });
    }

    return { supplier, products: checkedProducts };
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @Delete(':part_number/:part_type_name/:supplier_name')
  async deletePart(
    @Param('part_number') part_number: string,
    @Param('part_type_name') part_type_name: string,
    @Param('supplier_name') supplier_name: string,
  ) {
    return this.partsService.delete({
      part_number: part_number,
      part_type_name: part_type_name,
      supplier_name: supplier_name}
    );
  }

  @Get(':part_number')
  async findOne(@Param('part_number') part_number: string) : Promise<PartEntity>{
    const part = await this.partsService.findByPartNumber(part_number)

    if (!part) {
      throw new NotFoundException(`Part with part number [${part_number}] doesn't exist`);
    }

    return part
  }

}
