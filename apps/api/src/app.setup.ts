import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import express from 'express';
import helmet from 'helmet';
import { configureOpenApi } from './openapi.js';

export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  const frontendUrl = config.getOrThrow<string>('FRONTEND_URL');

  // Security HTTP Headers & Hardening (OWASP Compliance)
  app.use(
    helmet({
      contentSecurityPolicy: false, // keep false so Swagger UI and local dev assets render
      crossOriginEmbedderPolicy: false,
    }),
  );

  const expressApp = app.getHttpAdapter().getInstance();
  if (typeof expressApp?.disable === 'function') {
    expressApp.disable('x-powered-by');
  }

  // Payload limits: high limit (25MB) strictly for reports upload, safe 2MB for general endpoints to prevent DoS
  app.use('/api/reports/save', express.json({ limit: '25mb' }));
  app.use('/api/reports/save', express.urlencoded({ limit: '25mb', extended: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ limit: '2mb', extended: true }));

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  configureOpenApi(app);
}
