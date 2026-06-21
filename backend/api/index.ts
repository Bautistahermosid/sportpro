import 'reflect-metadata';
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

  // Configurar CORS dinámico en NestJS para soportar previews de Vercel
  appInstance.enableCors({
    origin: (origin: string, callback: any) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (
        origin === 'https://sportpro-iota.vercel.app' ||
        origin.startsWith('http://localhost:') ||
        /^https:\/\/sportpro-.*\.vercel\.app$/.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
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
  const origin = req.headers.origin;
  let allowedOrigin = 'https://sportpro-iota.vercel.app';
  
  if (origin) {
    if (
      origin === 'https://sportpro-iota.vercel.app' ||
      origin.startsWith('http://localhost:') ||
      /^https:\/\/sportpro-.*\.vercel\.app$/.test(origin)
    ) {
      allowedOrigin = origin;
    }
  }

  // Establecer cabeceras CORS de forma garantizada para todas las respuestas (incluyendo errores)
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  // Responder de inmediato a solicitudes preflight OPTIONS sin inicializar la app para evitar demoras
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    await initializeApp();
    server(req, res);
  } catch (error: any) {
    console.error('CRASH DURANTE LA INICIALIZACION:', error);
    res.setHeader('Content-Type', 'application/json');
    res.status(500).json({
      message: 'Fallo al inicializar NestJS en Vercel',
      error: error.message,
      stack: error.stack,
      dbUrlExists: !!process.env.DATABASE_URL,
      envKeys: Object.keys(process.env).filter(k => !k.includes('SECRET') && !k.includes('PASSWORD') && !k.includes('KEY')),
    });
  }
};
