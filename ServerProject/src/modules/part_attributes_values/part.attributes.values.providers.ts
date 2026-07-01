import { PartAttributeValue } from './part.attribute.value.entity';
import { PART_ATTRIBUTE_VALUE_REPOSITORY } from '../../core/constants';

export const partAttributesValuesProviders = [{
  provide: PART_ATTRIBUTE_VALUE_REPOSITORY,
  useValue: PartAttributeValue,
}];