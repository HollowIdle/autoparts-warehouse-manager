import { Inject, Injectable } from '@nestjs/common';
import { PART_ATTRIBUTE_VALUE_REPOSITORY } from '../../core/constants';
import { Attribute } from '../attributes/attribute.entity';
import { PartAttributeValue } from './part.attribute.value.entity';

@Injectable()
export class PartAttributesValuesService {

  constructor(@Inject(PART_ATTRIBUTE_VALUE_REPOSITORY) private readonly partAttributesValuesRepository: typeof PartAttributeValue) {  }


  async create(partAttributeValue: PartAttributeValue){
    return this.partAttributesValuesRepository.create(partAttributeValue)
  }

  async getValuesByPartId(part_id: number){
    return this.partAttributesValuesRepository.findAll(
      {
      where:{ part_id: part_id},
        include: [
        {
          model: Attribute,
          attributes: ['attribute_id', 'name']
        }
      ]})
  }

}
