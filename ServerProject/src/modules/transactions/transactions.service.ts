import { Inject, Injectable } from '@nestjs/common';
import { TRANSACTION_REPOSITORY } from '../../core/constants'
import { Transaction } from './transaction.entity';
import { TransactionDto } from './dto/transaction.dto';

@Injectable()
export class TransactionsService {

  constructor(
    @Inject(TRANSACTION_REPOSITORY) private readonly transactionsRepository: typeof Transaction,
  ) {  }

  async findAll() : Promise<Transaction[]>{
    return await this.transactionsRepository.findAll()
  }

  async findAllById(partId: number): Promise<Transaction[]>{
    return await this.transactionsRepository.findAll({
      where:{
        part_id: partId
      }
    })
  }

  async delete(partId: number){
    return await this.transactionsRepository.destroy({where:{part_id: partId}})
  }

  async create(transaction:TransactionDto) : Promise<Transaction>{
    return await this.transactionsRepository.create(transaction as Transaction)
  }

  async findAllDeliveries(): Promise<Transaction[]>{
    return await this.transactionsRepository.findAll({where: { transaction_type: 'delivery' }})
  }

  async findAllSales(): Promise<Transaction[]>{
    return await this.transactionsRepository.findAll({where: { transaction_type: 'sale' }})
  }

  async getAmountOnStorageByPartId(partId: number) : Promise<number>{
    let allTransactions = await this.findAllById(partId)
    let fullAmount = 0
    allTransactions.forEach((transaction) =>{
      if(transaction.transaction_type === 'delivery' || transaction.transaction_type === 'deliveryByAdmin'){
        fullAmount += transaction.quantity
      }
      else {
        fullAmount -= transaction.quantity
      }
    })

    return fullAmount
  }

}
