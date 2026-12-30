import { existsSync } from 'node:fs';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { configureApp, setupSwagger } from './app.setup.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const appCfg = configureApp(app);

  if (appCfg.swaggerEnabled) {
    setupSwagger(app);
  }

  await app.listen(appCfg.port);
  logger.log(
    `Server running on http://localhost:${appCfg.port}/${appCfg.apiPrefix} (${appCfg.nodeEnv})`,
  );
  if (appCfg.swaggerEnabled) {
    logger.log(
      `Swagger API docs available at http://localhost:${appCfg.port}/api/docs`,
    );
  }
}

await bootstrap();
