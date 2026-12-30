import { INestApplication, type ModuleMetadata } from '@nestjs/common';
import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module.js';
import { configureApp, setupSwagger } from '../../src/app.setup.js';

export interface CreateTestAppOptions {
  swagger?: boolean;
  extraMetadata?: Pick<ModuleMetadata, 'controllers' | 'providers' | 'imports'>;
  customize?: (builder: TestingModuleBuilder) => TestingModuleBuilder;
}

export async function createTestApp(
  customizeOrOptions?:
    | ((builder: TestingModuleBuilder) => TestingModuleBuilder)
    | CreateTestAppOptions,
): Promise<INestApplication<App>> {
  const options: CreateTestAppOptions =
    typeof customizeOrOptions === 'function'
      ? { customize: customizeOrOptions }
      : (customizeOrOptions ?? {});

  let builder = Test.createTestingModule({
    imports: [AppModule, ...(options.extraMetadata?.imports ?? [])],
    controllers: options.extraMetadata?.controllers ?? [],
    providers: options.extraMetadata?.providers ?? [],
  });

  if (options.customize) {
    builder = options.customize(builder);
  }

  const moduleFixture = await builder.compile();
  const app = moduleFixture.createNestApplication<INestApplication<App>>();
  configureApp(app);

  if (options.swagger) {
    setupSwagger(app);
  }

  await app.init();
  return app;
}
