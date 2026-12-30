import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = import.meta.dirname ? join(import.meta.dirname, '..') : process.cwd();
const SRC_DIR = join(ROOT, 'src');
const SPECS_DIR = join(ROOT, 'specs');

const ALLOWED_SRC_DIRS = new Set([
  'app',
  'components',
  'config',
  'constants',
  'features',
  'hooks',
  'providers',
  'services',
  'store',
  'types',
  'utils',
]);

const ALLOWED_SRC_FILES = new Set(['global.css']);
const errors = [];

function fail(message) {
  errors.push(message);
}

// 0. Validate Mobile Spec-Driven Architecture artifacts in mobile/specs/
const REQUIRED_SPEC_PATHS = [
  'README.md',
  'mobile-architecture.spec.md',
  'design/COLOR_SCHEME.md',
  'design/design-system.md',
  'design/tokens.json',
  'stages/NILAMI_STAGES.md',
  'stages/stages.json',
];

for (const relSpec of REQUIRED_SPEC_PATHS) {
  if (!existsSync(join(SPECS_DIR, relSpec))) {
    fail(`[Mobile Spec Gate] Missing required specification "specs/${relSpec}".`);
  }
}

const masterStageFiles = existsSync(join(SPECS_DIR, 'stages'))
  ? readdirSync(join(SPECS_DIR, 'stages')).filter((f) =>
      /^stage-\d{2}-.+\.md$/.test(f),
    )
  : [];
if (masterStageFiles.length < 14) {
  fail(
    `[Mobile Spec Gate] Expected 14 master stage specs (stage-00..stage-13) in "specs/stages/", found ${masterStageFiles.length}.`,
  );
}

const mobileStageFiles = existsSync(join(SPECS_DIR, 'mobile-stages'))
  ? readdirSync(join(SPECS_DIR, 'mobile-stages')).filter((f) =>
      /^M-\d{2}-.+\.spec\.md$/.test(f),
    )
  : [];
if (mobileStageFiles.length < 11) {
  fail(
    `[Mobile Spec Gate] Expected 11 mobile build stage specs (M-01..M-11) in "specs/mobile-stages/", found ${mobileStageFiles.length}.`,
  );
}

// 1. Validate top-level mobile/src/ directories and files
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

// 2. Walk TypeScript/TSX files in mobile/src/
function walkSourceFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(fullPath);
    } else if (
      entry.isFile() &&
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))
    ) {
      checkSourceFile(fullPath, entry.name);
    }
  }
}

function checkSourceFile(filePath, fileName) {
  const relPath = relative(ROOT, filePath).replaceAll('\\', '/');
  const isRouteFile = relPath.startsWith('src/app/');

  // Rule: No barrel index.ts / index.tsx files outside src/app/
  if (!isRouteFile && (fileName === 'index.ts' || fileName === 'index.tsx')) {
    fail(
      `[No Barrel Files] "${relPath}" is forbidden outside "src/app/". Import concrete modules via "@/*" to avoid Metro circular dependency bugs.`,
    );
  }

  const content = readFileSync(filePath, 'utf8');

  // Rule: Route files in src/app/ must stay thin — no direct storage or raw HTTP clients
  if (isRouteFile) {
    if (
      content.includes('axios.create') ||
      /\bfetch\s*\(/.test(content) ||
      content.includes('expo-secure-store') ||
      content.includes('@react-native-async-storage/async-storage')
    ) {
      fail(
        `[Layer Violation] Route file "${relPath}" performs raw HTTP or storage calls directly. Delegate to hooks/features/services/store.`,
      );
    }
  }

  // Rule: No console.log left in source files
  if (/\bconsole\.log\s*\(/.test(content)) {
    fail(
      `[Strict Code Rule] "${relPath}" contains "console.log(...)". Remove debug logs before committing.`,
    );
  }
}

walkSourceFiles(SRC_DIR);

if (errors.length > 0) {
  process.stderr.write(
    `\n❌ Mobile Architecture & Strict Rules Check Failed (${errors.length} violation(s)):\n\n` +
      errors.map((e) => `  • ${e}`).join('\n') +
      '\n\n',
  );
  process.exit(1);
}

process.stdout.write(
  '✔ Mobile strict folder structure, route layer boundaries, and code rules verified.\n',
);
