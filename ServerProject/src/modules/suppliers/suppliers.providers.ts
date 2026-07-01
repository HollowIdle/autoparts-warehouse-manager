import { Supplier } from './supplier.entity';
import { SUPPLIER_REPOSITORY } from '../../core/constants';

export const suppliersProviders = [{
  provide: SUPPLIER_REPOSITORY,
  useValue: Supplier,
}];