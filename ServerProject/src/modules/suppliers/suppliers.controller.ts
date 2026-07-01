import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { SupplierDto } from './dto/supplier.dto';
import { Supplier as SupplierEntity } from '../suppliers/supplier.entity';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../core/guards/roles.guard';
import { Roles } from '../../core/decorators/roles.decorator';

@Controller('suppliers')
export class SuppliersController {

  constructor(private readonly suppliersService : SuppliersService) {  }

  @Get()
  async findAll(){
    return await this.suppliersService.findAll()
  }

  @Get(':supplier_name')
  async findOneByName(@Param('supplier_name') supplier_name: string){
    return await this.suppliersService.findOneByName(supplier_name)
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @Post()
  async create(@Body() supplier: SupplierDto): Promise<SupplierEntity>{
    return await this.suppliersService.create(supplier)
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @Delete(':company_name')
  async delete(@Param('company_name') company_name: string) : Promise<number> {
    return await this.suppliersService.delete(company_name);
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async update(@Param('id') id: number, @Body() body: Partial<SupplierDto>): Promise<SupplierEntity> {
    return this.suppliersService.update(id, body);
  }


}
