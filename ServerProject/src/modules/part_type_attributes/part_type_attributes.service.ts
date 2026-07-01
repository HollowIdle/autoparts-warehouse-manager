import { Inject, Injectable } from '@nestjs/common';
import { ATTRIBUTE_REPOSITORY, PART_TYPE_ATTRIBUTES_REPOSITORY } from '../../core/constants';
import { Attribute } from '../attributes/attribute.entity';
import { PartTypeAttribute } from './part.type.attribute.entity';

@Injectable()
export class PartTypeAttributesService {

  constructor(@Inject(PART_TYPE_ATTRIBUTES_REPOSITORY) private readonly partTypeAttributesRepository: typeof PartTypeAttribute) {  }

  async create(partTypeAttribute: PartTypeAttribute):Promise<PartTypeAttribute>{
    return await this.partTypeAttributesRepository.create(partTypeAttribute)
  }

  async delete(id: number){
    await this.partTypeAttributesRepository.destroy({
      where: { part_type_id: id },
    });
  }

  async getAttributeByPartTypeIdAndName(partTypeId: number, attributeId: number){
    return await this.partTypeAttributesRepository.findOne(
      {
        where:
          { part_type_id: partTypeId,
            attribute_id: attributeId
          }
      })
  }

  async getAttributesByPartTypeId(partTypeId:number):Promise<PartTypeAttribute[]> {
    return await this.partTypeAttributesRepository.findAll(
      {
        where: { part_type_id: partTypeId },
        include: [
          {
            model: Attribute,
            attributes: ['attribute_id', 'name']
          }
        ]
      })
  }
}
