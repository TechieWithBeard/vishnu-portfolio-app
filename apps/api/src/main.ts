import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { json, NextFunction, Request, Response, urlencoded } from 'express';
import { AppModule } from './app/app.module';

function getAllowedCorsOrigins(): Set<string> {
  const origins = new Set<string>([
    'https://www.techiewithbeard.com',
    'https://techiewithbeard.com',
    'https://vishnu-portfolio.onrender.com',
    'https://vishnu-portfolio-admin.onrender.com',
    'https://vishnu-portfolio.vercel.app',
  ]);

  const extra = process.env['ALLOWED_ORIGINS'] || '';
  for (const raw of extra.split(',')) {
    const trimmed = raw.trim();
    if (trimmed) {
      origins.add(trimmed);
    }
  }

  const isProd = Boolean(process.env['RENDER']) || process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    origins.add('http://localhost:4200');
    origins.add('http://localhost:4201');
    origins.add('http://localhost:3000');
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:4200');
    origins.add('http://127.0.0.1:3000');
  }

  return origins;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.disable('x-powered-by');
  expressApp.set('trust proxy', 1);

  app.use(json({ limit: '150kb' }));
  app.use(urlencoded({ extended: true, limit: '150kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  const allowedOrigins = getAllowedCorsOrigins();
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not permitted by CORS`));
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-admin-token',
      'x-openai-key',
      'x-hf-token',
      'x-visitor-id',
      'x-session-id',
    ],
    credentials: false,
  });

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix, {
    exclude: ['mcp/sse', 'mcp/messages', '.well-known/mcp.json', 'mcp.json'],
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  Logger.log(
    `🚀 Vishnu Portfolio API is running on: http://localhost:${port}/${globalPrefix}`
  );
  Logger.log(
    `📚 Available Endpoints: http://localhost:${port}/${globalPrefix}/{profile, experience, projects, writing, demos, skills, health, seed}`
  );
}

bootstrap();
