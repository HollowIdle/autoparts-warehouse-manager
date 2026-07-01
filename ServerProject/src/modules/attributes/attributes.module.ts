import { Module } from '@nestjs/common';
import { AttributesService } from './attributes.service';
import { AttributesController } from './attributes.controller';
import { attributesProviders } from './attributes.providers';

@Module({
  providers: [AttributesService, ...attributesProviders],
  controllers: [AttributesController],
  exports: [AttributesService]
})
export class AttributesModule {}
