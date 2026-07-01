import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Post,
  Req,
  Request,
  UseGuards,
} from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { TransactionDto } from './dto/transaction.dto';
import{ Transaction as TransactionEntity } from './transaction.entity'
import { PartsService } from '../parts/parts.service';
import { CreateTransactionDto } from './dto/create.transaction.dto';
import { User } from '../users/user.entity';
import { AuthGuard } from '@nestjs/passport';

@Controller('transactions')
export class TransactionsController {

  constructor(
    private readonly transactionsService: TransactionsService,
    private readonly partsService: PartsService
  ) {  }

  @Get()
  async findAll(){
    return await this.transactionsService.findAll()
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async createTransaction(
    @Body() transactionData: CreateTransactionDto,
    @Request() req
  ) {
    let user = req.user as User;
    const part = await this.partsService.findOne(transactionData.part_id);
    if (!part) {
      throw new BadRequestException('Запчасть не найдена');
    }

    const amount= await this.transactionsService.getAmountOnStorageByPartId(part.part_id);

    if(amount < transactionData.quantity){
      throw new BadRequestException('Значение поля количества не может превышать количество автозапчасти' +
        ' хранящейся на складе ')
    }

    if(transactionData.operation_type === 'removal' && user.role !== 'admin'){
      throw new BadRequestException('Операцию списания может производить только администратор')
    }

    await this.transactionsService.create({
      user_id: transactionData.user_id,
      part_id: part.part_id,
      transaction_type: transactionData.operation_type,
      quantity: transactionData.quantity
    } as TransactionDto);

    return { success: true };
  }

  @Get('allDeliveries')
  async findAllDeliveries(){
    return await this.transactionsService.findAllDeliveries()
  }

  @Get('allSales')
  async findAllSales(){
    return await this.transactionsService.findAllSales()
  }

  /*@Post()
  async create(@Body() transaction: TransactionDto, @Request() req): Promise<TransactionEntity>{
    return await this.transactionsService.create(transaction)
  }*/

}
