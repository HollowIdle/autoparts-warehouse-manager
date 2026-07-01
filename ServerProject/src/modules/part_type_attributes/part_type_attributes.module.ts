import { Module } from '@nestjs/common';
import { PartTypeAttributesService } from './part_type_attributes.service';
import { PartTypeAttributesController } from './part_type_attributes.controller';
import { partTypeAttributesProviders } from './part.types.attributes.providers';

@Module({
  providers: [PartTypeAttributesService, ...partTypeAttributesProviders],
  exports:[PartTypeAttributesService],
  controllers: [PartTypeAttributesController]
})
export class PartTypeAttributesModule {}
