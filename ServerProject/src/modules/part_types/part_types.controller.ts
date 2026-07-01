import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { PartTypesService } from './part_types.service';
import { PartTypeDto } from './dto/part.type.dto';
import { PartTypeErrorDto } from './dto/PartTypeErrorDto';
import { PartTypeCreateDto } from './dto/partType.create.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../../core/decorators/roles.decorator';
import { RolesGuard } from '../../core/guards/roles.guard';

@Controller('part-types')
export class PartTypesController {

  constructor(private readonly partTypesService : PartTypesService) {  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  async findAll(){
    return await this.partTypesService.findAll()
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Post()
  @Roles('admin')
  async create(@Body() partType: PartTypeDto[], @Request() req ) : Promise<(PartTypeCreateDto | PartTypeErrorDto )[]>{
    return await this.partTypesService.create(partType)
  }

  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Delete(':id')
  @Roles('admin')
  async delete(@Param('id') id: number) {
    return await this.partTypesService.delete(id);
  }

}
