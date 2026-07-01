import { forwardRef, Module } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionsController } from './transactions.controller';
import { transactionsProviders } from './transactions.providers';
import { PartsModule } from '../parts/parts.module';
import { Transaction } from 'sequelize';
import { Part } from '../parts/part.entity';

@Module({
  providers: [TransactionsService, ...transactionsProviders],
  exports: [TransactionsService],
  controllers: [TransactionsController],
  imports: [
    forwardRef(() => PartsModule),
  ]
})
export class TransactionsModule {}
