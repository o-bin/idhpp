import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.resolve(__dirname, '../src');

const MAX_LINES = 150;
let hasViolation = false;

function scanDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath);
    } else if (file.endsWith('.js') || file.endsWith('.css') || file.endsWith('.html')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lineCount = content.split('\n').length;
      const relPath = path.relative(srcDir, fullPath);
      if (lineCount > MAX_LINES) {
        console.error(`❌ VIOLATION: ${relPath} has ${lineCount} lines (limit is ${MAX_LINES})`);
        hasViolation = true;
      } else {
        console.log(`✓ ${relPath}: ${lineCount} lines`);
      }
    }
  }
}

console.log('--- Checking file line counts in src/ ---');
scanDir(srcDir);
if (hasViolation) {
  console.error('\n❌ Line count check failed! Some files exceed 150 lines.');
  process.exit(1);
} else {
  console.log('\n✅ All files in src/ are strictly <= 150 lines of code!');
}
