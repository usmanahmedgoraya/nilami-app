import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = import.meta.dirname ? join(import.meta.dirname, '..') : process.cwd();
const SRC_DIR = join(ROOT, 'src');
const SPECS_FEATURES_DIR = join(ROOT, 'specs', 'features');

const ALLOWED_SRC_DIRS = new Set([
  'common',
  'config',
  'database',
  'generated',
  'modules',
]);

const ALLOWED_SRC_FILES = new Set(['main.ts', 'app.module.ts', 'app.setup.ts']);

const ALLOWED_COMMON_DIRS = new Set([
  'decorators',
  'dto',
  'filters',
  'guards',
  'interceptors',
  'pipes',
  'types',
  'utils',
]);

const ALLOWED_FEATURE_SUBDIRS = new Set([
  'dto',
  'mappers',
  'policies',
  'types',
  'events',
  'gateways',
  'workers',
]);

const KEBAB_CASE = /^[a-z][a-z0-9-]*$/;
const errors = [];

function fail(message) {
  errors.push(message);
}

// 1. Validate top-level src/ layout
for (const entry of readdirSync(SRC_DIR, { withFileTypes: true })) {
  if (entry.isDirectory()) {
    if (!ALLOWED_SRC_DIRS.has(entry.name)) {
      fail(
        `[Folder Structure] Disallowed top-level directory "src/${entry.name}/". Allowed: ${[...ALLOWED_SRC_DIRS].join(', ')}`,
      );
    }
  } else if (entry.isFile()) {
    if (!ALLOWED_SRC_FILES.has(entry.name)) {
      fail(
        `[Folder Structure] Disallowed root file "src/${entry.name}". Allowed: ${[...ALLOWED_SRC_FILES].join(', ')}`,
      );
    }
  }
}

// 2. Validate src/common/ layout
const commonDir = join(SRC_DIR, 'common');
if (existsSync(commonDir)) {
  for (const entry of readdirSync(commonDir, { withFileTypes: true })) {
    if (entry.isDirectory() && !ALLOWED_COMMON_DIRS.has(entry.name)) {
      fail(
        `[Folder Structure] Disallowed directory "src/common/${entry.name}/". Allowed: ${[...ALLOWED_COMMON_DIRS].join(', ')}`,
      );
    }
    if (entry.isFile()) {
      fail(
        `[Folder Structure] Loose file "src/common/${entry.name}" is forbidden. Place it inside an appropriate subfolder (${[...ALLOWED_COMMON_DIRS].join(', ')}).`,
      );
    }
  }
}

// 3. Validate Spec-Driven feature modules in src/modules/
const modulesDir = join(SRC_DIR, 'modules');
if (existsSync(modulesDir)) {
  for (const entry of readdirSync(modulesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      fail(
        `[Folder Structure] Loose file "src/modules/${entry.name}" is forbidden. Each feature must reside in its own folder "src/modules/<feature>/".`,
      );
      continue;
    }

    const feature = entry.name;
    if (!KEBAB_CASE.test(feature)) {
      fail(
        `[Naming] Feature folder "src/modules/${feature}" must use lowercase kebab-case.`,
      );
    }

    const specPath = join(SPECS_FEATURES_DIR, `${feature}.spec.md`);
    if (!existsSync(specPath)) {
      fail(
        `[Spec-Driven Gate] Missing specification "specs/features/${feature}.spec.md" for module "src/modules/${feature}/". Write the spec first!`,
      );
    } else if (statSync(specPath).size < 100) {
      fail(
        `[Spec-Driven Gate] Specification "specs/features/${feature}.spec.md" is empty or incomplete.`,
      );
    }

    const featureDir = join(modulesDir, feature);
    const requiredModuleFile = join(featureDir, `${feature}.module.ts`);
    const requiredServiceFile = join(featureDir, `${feature}.service.ts`);
    const requiredServiceSpec = join(featureDir, `${feature}.service.spec.ts`);
    const controllerFile = join(featureDir, `${feature}.controller.ts`);
    const controllerSpec = join(featureDir, `${feature}.controller.spec.ts`);
    const repositoryFile = join(featureDir, `${feature}.repository.ts`);
    const repositorySpec = join(featureDir, `${feature}.repository.spec.ts`);
    const e2eSpecFile = join(ROOT, 'test', `${feature}.e2e-spec.ts`);

    if (!existsSync(requiredModuleFile)) {
      fail(
        `[Feature Structure] Missing "${feature}.module.ts" in "src/modules/${feature}/".`,
      );
    }
    if (!existsSync(requiredServiceFile)) {
      fail(
        `[Feature Structure] Missing "${feature}.service.ts" in "src/modules/${feature}/".`,
      );
    }
    if (!existsSync(requiredServiceSpec)) {
      fail(
        `[Test Gate] Missing unit test "${feature}.service.spec.ts" in "src/modules/${feature}/". Every feature service MUST have unit tests.`,
      );
    }
    if (existsSync(controllerFile) && !existsSync(controllerSpec)) {
      fail(
        `[Test Gate] Missing unit test "${feature}.controller.spec.ts" in "src/modules/${feature}/". Every feature controller MUST have unit tests.`,
      );
    }
    if (existsSync(repositoryFile) && !existsSync(repositorySpec)) {
      fail(
        `[Test Gate] Missing unit test "${feature}.repository.spec.ts" in "src/modules/${feature}/". Every feature repository MUST have unit tests.`,
      );
    }
    if (existsSync(controllerFile) && !existsSync(e2eSpecFile)) {
      fail(
        `[Test Gate] Missing E2E contract test "test/${feature}.e2e-spec.ts" for feature "${feature}". Every HTTP feature MUST have an E2E test suite.`,
      );
    }

    for (const sub of readdirSync(featureDir, { withFileTypes: true })) {
      if (sub.isDirectory() && !ALLOWED_FEATURE_SUBDIRS.has(sub.name)) {
        fail(
          `[Feature Structure] Disallowed subdirectory "src/modules/${feature}/${sub.name}/". Allowed: ${[...ALLOWED_FEATURE_SUBDIRS].join(', ')}`,
        );
      }
    }
  }
}

// 4. Walk all TypeScript files in src/ (excluding src/generated/) for code & layer rules
function walkTsFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (fullPath === join(SRC_DIR, 'generated')) {
        continue;
      }
      walkTsFiles(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      checkTsFile(fullPath, entry.name);
    }
  }
}

const RELATIVE_IMPORT_RE =
  /\b(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"](\.\.?\/[^'"]+)['"]/g;

function checkTsFile(filePath, fileName) {
  const relPath = relative(ROOT, filePath).replaceAll('\\', '/');

  // Rule: No barrel index.ts files
  if (fileName === 'index.ts') {
    fail(
      `[No Barrel Files] "${relPath}" is forbidden. Import directly from concrete module files to prevent circular DI dependencies.`,
    );
  }

  const content = readFileSync(filePath, 'utf8');

  // Rule: ESM relative imports must end in .js
  for (const match of content.matchAll(RELATIVE_IMPORT_RE)) {
    const specifier = match[1];
    if (specifier && !specifier.endsWith('.js') && !specifier.endsWith('.json')) {
      fail(
        `[ESM Import] "${relPath}" imports "${specifier}" without a ".js" extension.`,
      );
    }
  }

  // Rule: Controllers must never touch Prisma or Repositories directly
  if (fileName.endsWith('.controller.ts')) {
    if (
      content.includes('PrismaService') ||
      content.includes('generated/prisma') ||
      /\.repository\.js['"]/.test(content)
    ) {
      fail(
        `[Layer Violation] Controller "${relPath}" imports Prisma or a Repository directly. Controllers must delegate only to Services.`,
      );
    }
  }

  // Rule: Feature Services must remain HTTP-agnostic and avoid raw process.env
  if (
    relPath.startsWith('src/modules/') &&
    fileName.endsWith('.service.ts')
  ) {
    if (
      /from\s+['"]express['"]/.test(content) ||
      content.includes('@nestjs/platform-express')
    ) {
      fail(
        `[Layer Violation] Service "${relPath}" imports Express HTTP types. Keep services HTTP-agnostic.`,
      );
    }
    if (/\bprocess\.env\b/.test(content)) {
      fail(
        `[Config Rule] Service "${relPath}" reads "process.env" directly. Inject ConfigService instead.`,
      );
    }
  }
}

walkTsFiles(SRC_DIR);

if (errors.length > 0) {
  process.stderr.write(
    `\n❌ Backend Architecture & Strict Rules Check Failed (${errors.length} violation(s)):\n\n` +
      errors.map((e) => `  • ${e}`).join('\n') +
      '\n\n',
  );
  process.exit(1);
}

process.stdout.write(
  '✔ Backend strict folder structure, Spec-Driven gate, ESM imports, and layer boundaries verified.\n',
);
