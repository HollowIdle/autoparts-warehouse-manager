import { Sequelize } from 'sequelize-typescript';
import { SEQUELIZE, DEVELOPMENT, TEST, PRODUCTION } from '../constants';
import { databaseConfig } from './database.config';
import { User } from '../../modules/users/user.entity';
import { Part } from '../../modules/parts/part.entity';
import { Supplier } from '../../modules/suppliers/supplier.entity';
import { PartType } from '../../modules/part_types/part.type.entity';
import { Transaction } from '../../modules/transactions/transaction.entity';
import { Attribute } from '../../modules/attributes/attribute.entity';
import { PartTypeAttribute } from '../../modules/part_type_attributes/part.type.attribute.entity';
import { PartAttributeValue } from '../../modules/part_attributes_values/part.attribute.value.entity';
import { Token } from '../../modules/tokens/token.entity';

export const databaseProviders = [
  {
    provide: SEQUELIZE,
    useFactory: async () => {
      let config;
      switch (process.env.NODE_ENV) {
        case DEVELOPMENT:
          config = databaseConfig.development;
          break;
        case TEST:
          config = databaseConfig.test;
          break;
        case PRODUCTION:
          config = databaseConfig.production;
          break;
        default:
          config = databaseConfig.development;
      }
      const sequelize = new Sequelize(config);
      sequelize.addModels([User, Part, Supplier, PartType, Transaction, Attribute, PartTypeAttribute, PartAttributeValue, Token]);
      await sequelize.sync();
      return sequelize;
    },
  },
];
