import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidateInputPipe } from './core/pipes/validate.pipe';
import * as cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  app.useGlobalPipes(new ValidateInputPipe());

  app.enableCors({
    origin: 'http://localhost',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
