import { PART_TYPE_REPOSITORY } from '../../core/constants';
import { PartType } from './part.type.entity';

export const partTypesProviders = [{
  provide: PART_TYPE_REPOSITORY,
  useValue: PartType,
}];