const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
test('Production backup script validates archive metadata without destructive restore commands', () => {
 const script = fs.readFileSync(path.join(root, 'scripts/backup-neon.ps1'), 'utf8');
 assert.match(script, /DATABASE_URL/);
 assert.match(script, /PGPASSWORD/);
 assert.doesNotMatch(script, /--dbname \$env:DATABASE_URL/);
 assert.match(script, /--no-owner --no-acl --format=custom/);
 assert.match(script, /pgRestore\.Source --list/);
 assert.match(script, /Get-FileHash .*SHA256/);
 assert.match(script, /restoreTest="archive-list-only/);
 assert.doesNotMatch(script, /--clean|--if-exists|DROP DATABASE|DROP SCHEMA/i);
});
test('Backup runbook records snapshot quota and blocks restore against Production', () => {
 const doc = fs.readFileSync(path.join(root, 'docs/PRODUCTION_BACKUP_RECOVERY_RUNBOOK.md'), 'utf8');
 assert.match(doc, /snapshots limit exceeded/);
 assert.match(doc, /Full restore drill is BLOCKED/);
 assert.match(doc, /Do not run pg_restore against Production as a test/);
});