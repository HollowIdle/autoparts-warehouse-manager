import { Module } from '@nestjs/common';
import { PartAttributesValuesService } from './part_attributes_values.service';
import { PartAttributesValuesController } from './part_attributes_values.controller';
import { partAttributesValuesProviders } from './part.attributes.values.providers';

@Module({
  providers: [PartAttributesValuesService, ...partAttributesValuesProviders],
  controllers: [PartAttributesValuesController],
  exports:[PartAttributesValuesService]
})
export class PartAttributesValuesModule {}
