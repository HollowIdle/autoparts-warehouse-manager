import { Inject, Injectable } from '@nestjs/common';
import { TOKENS_REPOSITORY } from '../../core/constants';
import { Token } from './token.entity';

@Injectable()
export class TokensService {

  constructor(@Inject(TOKENS_REPOSITORY) private readonly tokensRepository: typeof Token) {  }

  async create(token: Token){
    return this.tokensRepository.create(token);
  }

}
