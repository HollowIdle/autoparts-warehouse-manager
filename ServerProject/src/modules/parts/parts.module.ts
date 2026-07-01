import { Module } from '@nestjs/common';
import { PartsService } from './parts.service';
import { partsProviders } from './parts.providers';
import { PartsController } from './parts.controller';
import { TransactionsModule } from '../transactions/transactions.module';
import { PartTypesModule } from '../part_types/part_types.module';
import { SuppliersModule } from '../suppliers/suppliers.module';
import { AttributesModule } from '../attributes/attributes.module';
import { PartAttributesValuesModule } from '../part_attributes_values/part_attributes_values.module';
import { PartTypeAttributesModule } from '../part_type_attributes/part_type_attributes.module';
import { UsersModule } from '../users/users.module';

@Module({
  providers: [PartsService, ...partsProviders],
  exports: [PartsService],
  controllers: [PartsController],
  imports:[
    TransactionsModule,
    PartTypesModule,
    SuppliersModule,
    AttributesModule,
    PartAttributesValuesModule,
    PartTypeAttributesModule,
    UsersModule
  ]
})
export class PartsModule {}
