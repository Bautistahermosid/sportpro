import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import express from 'express';
import { AppModule } from '../src/app.module';

const server = express();
let isAppInitialized = false;
let appInstance: any = null;

const initializeApp = async () => {
  if (isAppInitialized) return;

  appInstance = await NestFactory.create(
    AppModule,
    new ExpressAdapter(server),
  );

  // Configurar CORS
  appInstance.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Configurar validación global
  appInstance.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Configurar Swagger
  const config = new DocumentBuilder()
    .setTitle('Sports Analysis API')
    .setDescription('API para sistema de análisis deportivo')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(appInstance, config);
  SwaggerModule.setup('api', appInstance, document);

  await appInstance.init();
  isAppInitialized = true;
};

export default async (req: any, res: any) => {
  await initializeApp();
  server(req, res);
};
