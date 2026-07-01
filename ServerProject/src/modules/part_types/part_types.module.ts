import { Module } from '@nestjs/common';
import { PartTypesService } from './part_types.service';
import { PartTypesController } from './part_types.controller';
import { partTypesProviders } from './part.type.providers';
import { PartTypeAttributesModule } from '../part_type_attributes/part_type_attributes.module';
import { AttributesModule } from '../attributes/attributes.module';

@Module({
  providers: [PartTypesService, ...partTypesProviders],
  exports: [PartTypesService],
  controllers: [PartTypesController],
  imports: [PartTypeAttributesModule, AttributesModule]
})
export class PartTypesModule {}
