import { registerAs } from '@nestjs/config';

export interface AppConfig {
  nodeEnv: string;
  port: number;
  apiPrefix: string;
  corsOrigin: string | string[];
  swaggerEnabled: boolean;
}

export const appConfig = registerAs('app', (): AppConfig => {
  const rawOrigin = process.env.CORS_ORIGIN ?? '*';
  const corsOrigin =
    rawOrigin === '*'
      ? '*'
      : rawOrigin
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean);

  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3000),
    apiPrefix: process.env.API_PREFIX ?? 'api/v1',
    corsOrigin,
    swaggerEnabled: (process.env.SWAGGER_ENABLED ?? 'true') === 'true',
  };
});
