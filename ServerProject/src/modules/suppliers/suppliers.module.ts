import { Module } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { SuppliersController } from './suppliers.controller';
import { suppliersProviders } from './suppliers.providers';

@Module({
  providers: [SuppliersService, ...suppliersProviders],
  exports: [SuppliersService],
  controllers: [SuppliersController]
})
export class SuppliersModule {}
