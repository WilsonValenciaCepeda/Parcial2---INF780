import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Habilitar validaciones globales
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));
  
  // Prefijo global /api/v1 (como pide el examen)
  app.setGlobalPrefix('api/v1');
  
  await app.listen(3000);
  console.log('🚀 API corriendo en http://localhost:3000/api/v1');
}
bootstrap();