import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import type { AppConfig } from './config/app.config.js';

export function configureApp(app: INestApplication): AppConfig {
  const configService = app.get(ConfigService);
  const appCfg = configService.getOrThrow<AppConfig>('app');

  app.use(
    helmet({
      contentSecurityPolicy: appCfg.swaggerEnabled ? false : undefined,
    }),
  );

  app.enableCors({
    origin: appCfg.corsOrigin,
    credentials: appCfg.corsOrigin !== '*',
  });

  app.setGlobalPrefix(appCfg.apiPrefix);
  app.enableShutdownHooks();

  return appCfg;
}

export function setupSwagger(app: INestApplication): void {
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Nilami API')
    .setDescription('Nilami Spec-Driven Backend REST API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('api/docs', app, documentFactory, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
