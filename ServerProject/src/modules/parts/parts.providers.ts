import { Part } from './part.entity';
import { PART_REPOSITORY } from '../../core/constants';

export const partsProviders = [{
  provide: PART_REPOSITORY,
  useValue: Part,
}];