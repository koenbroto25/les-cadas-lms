import { cp, mkdir, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const temp = await import('node:fs/promises').then(fs => fs.mkdtemp(path.join(os.tmpdir(), 'les-cadas-h5p-')));
const python = process.env.PYTHON_BIN || 'python3';
const generated = spawnSync(python, [
  path.join(root, 'backend/scripts/build_h5p_test_fixtures.py'),
  '--output', temp,
  '--extract-to', path.join(root, 'frontend/public/h5p-fixtures'),
], { cwd: root, stdio: 'inherit' });
if (generated.status !== 0) throw new Error('Could not generate and extract H5P fixtures.');
const source = path.join(root, 'node_modules', 'h5p-standalone', 'dist');
const destination = path.join(root, 'frontend', 'public', 'h5p-player');
await mkdir(path.dirname(destination), { recursive: true });
await rm(destination, { recursive: true, force: true });
await cp(source, destination, { recursive: true });
console.log('Prepared H5P fixtures and pinned standalone player assets.');
