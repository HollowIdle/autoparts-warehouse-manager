import { BadRequestException, ConflictException, Inject, Injectable } from '@nestjs/common';
import { SUPPLIER_REPOSITORY } from '../../core/constants';
import { SupplierDto } from './dto/supplier.dto';
import { Supplier } from './supplier.entity';

@Injectable()
export class SuppliersService {

  constructor(@Inject(SUPPLIER_REPOSITORY) private readonly suppliersRepository: typeof Supplier) {  }

  async findAll() : Promise<Supplier[]>{
    return await this.suppliersRepository.findAll<Supplier>()
}

  async findOneByName(supplier_name:string): Promise<Supplier | null>{
    return await this.suppliersRepository.findOne<Supplier>({where:{
      company_name: supplier_name
      }
    })
  }

  async create(supplier: SupplierDto) : Promise<Supplier>{
    let allSuppliers = await this.suppliersRepository.findAll()
    let upCaseSupplierName = supplier.company_name.toUpperCase()

    allSuppliers.forEach(supp =>{
      if(supp.company_name.toUpperCase() === upCaseSupplierName){
        throw new ConflictException(`Supplier with name [${supp.company_name}] already exists`);
      }
      if(supp.contact_phone === supplier.contact_phone){
        throw new ConflictException(`Supplier with phone number [${supplier.contact_phone}] already exists`);
      }
      if(supp.contact_email === supplier.contact_email){
        throw new ConflictException(`Supplier with email [${supplier.contact_email}] already exists`);
      }
    })

    return await this.suppliersRepository.create<Supplier>(supplier as Supplier)
  }

  async ensureSupplierExist(supplier_name: string): Promise<string> {
    const allSuppliers = await this.suppliersRepository.findAll();

    for (const supp of allSuppliers) {
      if (supplier_name.toUpperCase() === supp.company_name.toUpperCase()) {
        return supp.company_name;
      }
    }

    throw new BadRequestException(`Поставщик ${supplier_name} не существует`);
  }

  async delete(supplier_name: string){
    return this.suppliersRepository.destroy({where:{company_name: supplier_name}})
  }

  async update(id: number, data: Partial<SupplierDto>) {
    const supplier = await this.suppliersRepository.findByPk(id);
    if (!supplier) throw new BadRequestException('Поставщик не найден');
    await supplier.update(data);
    return supplier;
  }

}
