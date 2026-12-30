import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(private readonly configService: ConfigService) {
    const connectionString =
      configService.get<string>('database.url') ??
      'postgresql://postgres:postgres@localhost:5432/nilami?schema=public';

    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    const nodeEnv = this.configService.get<string>(
      'app.nodeEnv',
      'development',
    );
    try {
      await this.$connect();
      await this.$queryRaw`SELECT 1`;
      this.logger.log('Connected to PostgreSQL database');
    } catch (error) {
      if (nodeEnv === 'production') {
        throw error;
      }
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `PostgreSQL not reachable yet (${reason}). Server will continue in ${nodeEnv} mode — start PostgreSQL or update DATABASE_URL in .env when ready.`,
      );
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
