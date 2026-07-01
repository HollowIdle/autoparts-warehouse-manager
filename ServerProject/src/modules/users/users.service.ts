import { Injectable, Inject } from '@nestjs/common';
import { User } from './user.entity';
import { UserDto } from './dto/user.dto';
import { USER_REPOSITORY } from '../../core/constants';

@Injectable()
export class UsersService {

  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: typeof User) { }

  async findOneByRole(role: string) : Promise<User | null>{
    return await this.userRepository.findOne({where:{role: role}})
  }

  async findAll() : Promise<User[]>{
    return await this.userRepository.findAll<User>({})
  }

  async delete(login:string){
    return await this.userRepository.destroy({where:{login:login}})
  }

  async create(user: UserDto): Promise<User> {
    return await this.userRepository.create<User>(user as User);
  }

  async findOneByUsername(login: string): Promise<User | null> {
    return await this.userRepository.findOne<User>({ where: { login } });
  }

  async findOneByEmploymentContract(numberOfEmploymentContract: string) : Promise<User| null>{
    return await this.userRepository.findOne<User>({where:{numberOfEmploymentContract: numberOfEmploymentContract}})
  }

  async findOneById(user_id: number): Promise<User | null> {
    return await this.userRepository.findOne<User>({ where: { user_id } });
  }
}