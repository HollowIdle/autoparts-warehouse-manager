import { Inject, Injectable } from '@nestjs/common';
import { Attribute } from './attribute.entity';
import { ATTRIBUTE_REPOSITORY, PART_TYPE_REPOSITORY } from '../../core/constants';
import { PartType } from '../part_types/part.type.entity';
import { PartTypeAttribute } from '../part_type_attributes/part.type.attribute.entity';

@Injectable()
export class AttributesService {

  constructor(@Inject(ATTRIBUTE_REPOSITORY) private readonly attributeRepository: typeof Attribute) {  }

  async findAll(){
    return await this.attributeRepository.findAll({
      include: [
        {
          model: PartType,
          through: { attributes: [] },
          required: false,
        },
      ],
    })
  }

  async delete(attribute_id: number){
    return await this.attributeRepository.destroy({ where: { attribute_id: attribute_id } })
  }

  async create(attribute: Attribute):Promise<Attribute>{
    return await this.attributeRepository.create(attribute)
  }

  async getAttributesByName(attributeName: string){
    return await this.attributeRepository.findAll({where:{name: attributeName}})
  }

}
