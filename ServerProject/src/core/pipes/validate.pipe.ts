import { Injectable, ArgumentMetadata, BadRequestException, ValidationPipe, UnprocessableEntityException } from '@nestjs/common';

@Injectable()
export class ValidateInputPipe extends ValidationPipe {
  public async transform(value, metadata: ArgumentMetadata) {
    try {
      return await super.transform(value, metadata);
    } catch (e) {
      if (e instanceof BadRequestException) {
        const response = e.getResponse();
        const messages = response && typeof response === 'object' && 'message' in response ? response.message : 'Validation failed';

        throw new UnprocessableEntityException(this.handleError(messages));
      }
    }
  }

  private handleError(errors: any) {
    if (!Array.isArray(errors)) {
      return [typeof errors === 'string' ? errors : 'Validation error'];
    }

    return errors.flatMap(error => {
      if (typeof error === 'object' && error.constraints) {
        return Object.values(error.constraints);
      }
      return typeof error === 'string' ? error : 'Validation error';
    });
  }
}
