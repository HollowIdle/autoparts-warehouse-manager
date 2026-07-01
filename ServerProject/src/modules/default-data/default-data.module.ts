import { Global, Module } from '@nestjs/common';
import { DefaultDataService } from './default-data.service';
import { UsersService } from '../users/users.service';
import { usersProviders } from '../users/users.providers';
import { SuppliersService } from '../suppliers/suppliers.service';
import { suppliersProviders } from '../suppliers/suppliers.providers';

@Global()
@Module({
  providers: [DefaultDataService, UsersService,
    ...usersProviders, SuppliersService, ...suppliersProviders],
  exports: [DefaultDataService],
})
export class DefaultDataModule {}
