import { PartTypeAttribute } from './part.type.attribute.entity';
import { PART_TYPE_ATTRIBUTES_REPOSITORY } from '../../core/constants';

export const partTypeAttributesProviders = [{
  provide: PART_TYPE_ATTRIBUTES_REPOSITORY,
  useValue: PartTypeAttribute,
}];