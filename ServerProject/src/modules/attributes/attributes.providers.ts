import { Attribute } from './attribute.entity';
import { ATTRIBUTE_REPOSITORY } from '../../core/constants';

export const attributesProviders = [{
  provide: ATTRIBUTE_REPOSITORY,
  useValue: Attribute,
}];