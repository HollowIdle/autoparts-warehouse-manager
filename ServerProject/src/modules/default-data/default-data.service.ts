import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { SUPPLIER_REPOSITORY, USER_REPOSITORY } from '../../core/constants';

import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { Supplier } from '../suppliers/supplier.entity';


@Injectable()
export class DefaultDataService implements OnApplicationBootstrap {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: typeof User,
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: typeof Supplier,
  ) {}

  private async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }

  async onApplicationBootstrap() {
    const adminCheck = await this.userRepository.findOne({where: {role: 'admin'}});

    if(!adminCheck) {

      const adminFile = path.join(__dirname, '..', '..', '..', 'src', 'seed', 'admins.json');

      const adminData = JSON.parse(fs.readFileSync(adminFile, 'utf-8'));

      for (const admin of adminData) {
        const pass = await this.hashPassword(admin.password);

        const a = {
          login: admin.login,
          password: pass,
          name: admin.name,
          surname: admin.surname,
          post: admin.post,
          numberOfEmploymentContract: admin.numberOfEmploymentContract,
          role: admin.role,
        }

        await this.userRepository.create(a as User);
      }
      console.log('admins')
    }

    if (await this.supplierRepository.count() < 1) {

      const suppliersFile = path.join(__dirname, '..', '..','..', 'src', 'seed', 'suppliers.json');

      const suppliersData = JSON.parse(fs.readFileSync(suppliersFile, 'utf-8'));

      for (const supplier of suppliersData) {
        const s = {
          company_name: supplier.company_name,
          contact_phone: supplier.contact_phone,
          contact_email: supplier.contact_email
        }

        await this.supplierRepository.create(s as Supplier);
      }


    } else {
    }
  }
}

