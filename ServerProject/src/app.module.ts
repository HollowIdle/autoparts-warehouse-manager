import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './core/database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { PartsModule } from './modules/parts/parts.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { PartTypesModule } from './modules/part_types/part_types.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { AttributesModule } from './modules/attributes/attributes.module';
import { PartAttributesValuesModule } from './modules/part_attributes_values/part_attributes_values.module';
import { PartTypeAttributesModule } from './modules/part_type_attributes/part_type_attributes.module';
import { DefaultDataModule } from './modules/default-data/default-data.module';
import { TokensModule } from './modules/tokens/tokens.module';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    AuthModule,
    PartsModule,
    SuppliersModule,
    PartTypesModule,
    TransactionsModule,
    AttributesModule,
    PartAttributesValuesModule,
    PartTypeAttributesModule,
    DefaultDataModule,
    TokensModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
