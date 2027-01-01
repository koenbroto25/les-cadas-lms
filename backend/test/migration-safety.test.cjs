const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = path.join(__dirname, '../../database/migrations');

test('initial schema migration contains core LMS tables and no destructive statements', () => {
  const sql = fs.readFileSync(path.join(base, '001_initial_lms_schema.sql'), 'utf8');
  for (const table of ['app_users','subjects','classes','class_teachers','class_enrollments','class_subjects','learning_materials','h5p_packages','activity_attempts','student_progress','audit_events']) {
    assert.match(sql, new RegExp('CREATE TABLE IF NOT EXISTS ' + table + '\\b', 'i'));
  }
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('security migration enables RLS on every user-owned table', () => {
  const sql = fs.readFileSync(path.join(base, '002_auth_sessions_rls.sql'), 'utf8');
  for (const table of ['app_users','subjects','classes','class_teachers','class_enrollments','class_subjects','learning_materials','h5p_packages','activity_attempts','student_progress','audit_events']) {
    assert.match(sql, new RegExp('ALTER TABLE ' + table + ' ENABLE ROW LEVEL SECURITY', 'i'));
  }
  assert.match(sql, /CREATE TABLE IF NOT EXISTS app_sessions/i);
  assert.match(sql, /app_current_user_id/i);
  assert.match(sql, /app_current_user_role/i);
  assert.match(sql, /app_auth_lookup_user/i);
  assert.match(sql, /SECURITY DEFINER/i);
  assert.match(sql, /SET search_path = pg_catalog, public/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION app_auth_lookup_user\(text\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION app_auth_lookup_user\(text\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('session identity lookup is narrow, RLS-safe, and not executable by PUBLIC', () => {
  const sql = fs.readFileSync(path.join(base, '003_auth_session_lookup.sql'), 'utf8');
  assert.match(sql, /CREATE OR REPLACE FUNCTION app_auth_lookup_session\(p_token_hash text\)/i);
  assert.match(sql, /SECURITY DEFINER/i);
  assert.match(sql, /SET search_path = pg_catalog, public/i);
  assert.match(sql, /s\.session_token_hash = p_token_hash/i);
  assert.match(sql, /s\.expires_at > now\(\)/i);
  assert.match(sql, /u\.is_active = true/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION app_auth_lookup_session\(text\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION app_auth_lookup_session\(text\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('students see published enrolled materials; teachers see assigned class results', () => {
  const sql = fs.readFileSync(path.join(base, '002_auth_sessions_rls.sql'), 'utf8');
  assert.match(sql, /publication_status = 'published'/i);
  assert.match(sql, /ce\.student_id = app_current_user_id\(\)/i);
  assert.match(sql, /ct\.teacher_id = app_current_user_id\(\)/i);
});

test('only trusted system context can ingest activity scores and update progress', () => {
  const sql = fs.readFileSync(path.join(base, '002_auth_sessions_rls.sql'), 'utf8');
  assert.match(sql, /app_current_user_role\(\) = 'system'/i);
  assert.match(sql, /app_current_user_role\(\) IN \('admin', 'system'\)/i);
});


test('self-service password migration is identity-bound, audited and not executable by PUBLIC', () => {
  const sql = fs.readFileSync(path.join(base, '004_self_service_password_change.sql'), 'utf8');
  assert.match(sql, /CREATE OR REPLACE FUNCTION app_auth_change_password\(\s*p_user_id uuid,\s*p_password_hash text,\s*p_current_token_hash text\s*\)/i);
  assert.match(sql, /SECURITY DEFINER/i);
  assert.match(sql, /app_current_user_id\(\) IS DISTINCT FROM p_user_id/i);
  assert.match(sql, /session_token_hash = p_current_token_hash/i);
  assert.match(sql, /user\.password_changed/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION app_auth_change_password\(uuid, text, text\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION app_auth_change_password\(uuid, text, text\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('H5P package version migration creates RLS-protected version history and update policy', () => {
  const sql = fs.readFileSync(path.join(base, '005_h5p_package_versions.sql'), 'utf8');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS (public\.)?h5p_package_versions/i);
  assert.match(sql, /ALTER TABLE (public\.)?h5p_package_versions ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /CREATE POLICY h5p_package_versions_select/i);
  assert.match(sql, /CREATE POLICY h5p_package_versions_insert/i);
  assert.match(sql, /CREATE POLICY h5p_packages_teacher_admin_update/i);
  assert.match(sql, /REVOKE ALL ON TABLE (public\.)?h5p_package_versions FROM PUBLIC/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('H5P package and version SELECT policies enforce role and workspace visibility', () => {
  const sql = fs.readFileSync(path.join(base, '005_h5p_package_versions.sql'), 'utf8');
  assert.match(sql, /DROP POLICY IF EXISTS h5p_packages_select/i);
  assert.match(sql, /app_current_user_role\(\) = 'admin'/i);
  assert.match(sql, /ct\.teacher_id = app_current_user_id\(\)/i);
  assert.match(sql, /ce\.student_id = app_current_user_id\(\)/i);
  assert.match(sql, /lm\.publication_status = 'published'/i);
  assert.doesNotMatch(sql, /FOR SELECT USING \(EXISTS \(\s*SELECT 1 FROM public\.learning_materials lm WHERE lm\.id = h5p_package_versions\.material_id\s*\)\)/i);
});

test('Neon durable H5P storage schema is append-only and RLS protected', () => {
  const sql = fs.readFileSync(path.join(base, '006_h5p_neon_durable_storage.sql'), 'utf8');
  assert.match(sql, /package_archive bytea NOT NULL/i);
  assert.match(sql, /asset_bytes bytea NOT NULL/i);
  assert.match(sql, /ALTER TABLE public\.h5p_package_blobs ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.h5p_package_assets ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /GRANT SELECT, INSERT ON public\.h5p_package_blobs TO les_cadas_runtime/i);
  assert.match(sql, /GRANT SELECT, INSERT ON public\.h5p_package_assets TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('session isolation migration enables RLS and removes direct runtime table access', () => {
  const sql = fs.readFileSync(path.join(base, '007_auth_session_table_isolation.sql'), 'utf8');
  assert.match(sql, /ALTER TABLE public\.app_sessions ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /REVOKE ALL ON TABLE public\.app_sessions FROM les_cadas_runtime/i);
  assert.match(sql, /REVOKE ALL ON TABLE public\.schema_migrations FROM les_cadas_runtime/i);
  assert.match(sql, /app_auth_create_session/i);
  assert.match(sql, /app_auth_delete_session/i);
  assert.match(sql, /app_auth_revoke_user_sessions/i);
  assert.match(sql, /app_current_user_role\(\) IS DISTINCT FROM 'admin'/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.app_auth_create_session[\s\S]*FROM PUBLIC/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});

test('password change revokes sessions and application code does not access app_sessions directly', () => {
  const sql = fs.readFileSync(path.join(base, '004_self_service_password_change.sql'), 'utf8');
  const auth = fs.readFileSync(path.join(__dirname, '../src/auth.ts'), 'utf8');
  const admin = fs.readFileSync(path.join(__dirname, '../src/admin.ts'), 'utf8');
  assert.match(sql, /DELETE FROM public\.app_sessions[\s\S]*session_token_hash <> p_current_token_hash/i);
  assert.match(auth, /app_auth_create_session/);
  assert.match(auth, /app_auth_delete_session/);
  assert.doesNotMatch(auth, /(?:INSERT INTO|DELETE FROM) app_sessions/i);
  assert.match(admin, /app_auth_revoke_user_sessions/);
  assert.doesNotMatch(admin, /DELETE FROM app_sessions/i);
});


test('H5P learner-state migration is additive, student-scoped and RLS protected', () => {
  const sql = fs.readFileSync(path.join(base, '009_h5p_content_user_data.sql'), 'utf8');
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.h5p_content_user_data/i);
  assert.match(sql, /PRIMARY KEY \(student_id, material_id, data_type, sub_content_id\)/i);
  assert.match(sql, /previous_state text NOT NULL/i);
  assert.match(sql, /octet_length\(previous_state\) BETWEEN 1 AND 49152/i);
  assert.match(sql, /ALTER TABLE public\.h5p_content_user_data ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.h5p_content_user_data FORCE ROW LEVEL SECURITY/i);
  assert.match(sql, /student_id = app_current_user_id\(\)/i);
  assert.match(sql, /app_current_user_role\(\) = 'student'/i);
  assert.match(sql, /lm\.publication_status = 'published'/i);
  assert.match(sql, /ce\.status = 'active'/i);
  assert.match(sql, /REVOKE ALL ON public\.h5p_content_user_data FROM PUBLIC/i);
  assert.match(sql, /GRANT SELECT, INSERT, UPDATE, DELETE ON public\.h5p_content_user_data TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('guardian migration is additive, consent-audited, read-only scoped, and RLS protected', () => {
  const sql = fs.readFileSync(path.join(base, '010_guardian_student_links.sql'), 'utf8');
  assert.doesNotMatch(sql, /^\s*rdian'\s*\);\s*$/m, 'guardian migration must not contain orphaned SQL fragments');
  assert.match(sql, /CHECK \(role IN \('admin', 'teacher', 'student', 'guardian'\)\)/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.parent_student_links/i);
  assert.match(sql, /UNIQUE \(guardian_id, student_id\)/i);
  assert.match(sql, /consent_verified_by uuid NOT NULL/i);
  assert.match(sql, /consent_verified_at timestamptz NOT NULL/i);
  assert.ok(sql.includes('invitation_token_hash text CHECK'));
  assert.ok(sql.includes('^[a-f0-9]{64}$'));
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links FORCE ROW LEVEL SECURITY/i);
  assert.match(sql, /guardian_id = (?:public\.)?app_current_user_id\(\)/i);
  assert.match(sql, /student_progress_guardian_linked_student_read/i);
  assert.match(sql, /learning_materials_guardian_linked_student_read/i);

  const materialPolicy = sql.slice(
    sql.indexOf('CREATE POLICY learning_materials_guardian_linked_student_read'),
    sql.indexOf('CREATE POLICY student_progress_guardian_linked_student_read'),
  );
  assert.match(materialPolicy, /publication_status = 'published'/i);
  assert.match(materialPolicy, /ce\.status = 'active'/i);
  assert.match(materialPolicy, /psl\.guardian_id = (?:public\.)?app_current_user_id\(\)/i);
  assert.match(materialPolicy, /psl\.status = 'active'/i);
  assert.match(sql, /class_enrollments_guardian_linked_student_read/i);

  const guardianLifecyclePolicy = sql.slice(
    sql.indexOf('CREATE POLICY parent_student_links_guardian_lifecycle_update'),
    sql.indexOf('CREATE POLICY app_users_guardian_linked_student_read'),
  );
  assert.match(guardianLifecyclePolicy, /FOR UPDATE/i);
  assert.match(guardianLifecyclePolicy, /guardian_id = public\.app_current_user_id\(\)/i);
  assert.match(guardianLifecyclePolicy, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(guardianLifecyclePolicy, /status IN \('active', 'revoked'\)/i);
  assert.match(guardianLifecyclePolicy, /invitation_token_hash IS NULL/i);
  assert.match(guardianLifecyclePolicy, /invitation_expires_at IS NULL/i);
  assert.match(sql, /REVOKE ALL ON TABLE public\.parent_student_links FROM les_cadas_runtime/i,
    'runtime must not directly mutate guardian relationships; only scoped definer functions may do so');

  const selectGrant = sql.slice(
    sql.indexOf('GRANT SELECT ('),
    sql.indexOf('ON TABLE public.parent_student_links TO les_cadas_runtime'),
  );
  assert.match(selectGrant, /id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at/i);
  assert.doesNotMatch(selectGrant, /invitation_token_hash|invitation_expires_at|invited_by|consent_verified_by|consent_verified_at/i);
  assert.doesNotMatch(sql, /GRANT INSERT[\s\S]*?ON TABLE public\.parent_student_links TO les_cadas_runtime/i,
    'creation must use the scoped Admin function, not direct runtime INSERT');
  assert.doesNotMatch(sql, /GRANT UPDATE[\s\S]*?ON (?:TABLE )?public\.parent_student_links TO les_cadas_runtime/i,
    'lifecycle changes must use scoped functions, not direct runtime UPDATE');

  const acceptFunction = sql.slice(
    sql.indexOf('CREATE OR REPLACE FUNCTION public.accept_guardian_invitation'),
    sql.indexOf('REVOKE ALL ON FUNCTION public.accept_guardian_invitation'),
  );
  assert.match(acceptFunction, /SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(acceptFunction, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(acceptFunction, /public\.app_current_user_id\(\)/i);
  assert.match(acceptFunction, /p_token_hash ~ '\^\[a-f0-9\]\{64\}\$'/i);
  assert.match(acceptFunction, /link\.invitation_token_hash = p_token_hash/i);
  assert.match(acceptFunction, /link\.invitation_expires_at > pg_catalog\.now\(\)/i);

  const revokeFunction = sql.slice(
    sql.indexOf('CREATE OR REPLACE FUNCTION public.revoke_guardian_student_link'),
    sql.indexOf('REVOKE ALL ON FUNCTION public.revoke_guardian_student_link'),
  );
  assert.match(revokeFunction, /SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(revokeFunction, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(revokeFunction, /public\.app_current_user_id\(\)/i);

  const createFunction = sql.slice(
    sql.indexOf('CREATE OR REPLACE FUNCTION public.create_guardian_invitation'),
    sql.indexOf('REVOKE ALL ON FUNCTION public.create_guardian_invitation'),
  );
  assert.match(createFunction, /SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(createFunction, /public\.app_current_user_role\(\) IS DISTINCT FROM 'admin'/i);
  assert.match(createFunction, /public\.app_current_user_id\(\)/i);
  assert.match(createFunction, /invited_by, consent_verified_by, consent_verified_at/i);
  assert.match(createFunction, /ON CONFLICT \(guardian_id, student_id\) DO NOTHING/i);
  assert.match(createFunction, /reissue_guardian_invitation/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.create_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.create_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);

  const reissueFunction = sql.slice(
    sql.indexOf('CREATE OR REPLACE FUNCTION public.reissue_guardian_invitation'),
    sql.indexOf('REVOKE ALL ON FUNCTION public.reissue_guardian_invitation'),
  );
  assert.match(reissueFunction, /SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(reissueFunction, /public\.app_current_user_role\(\) = 'admin'/i);
  assert.match(reissueFunction, /link\.status = 'revoked'/i);
  assert.match(reissueFunction, /link\.status = 'pending' AND link\.invitation_expires_at <= pg_catalog\.now\(\)/i);
  assert.match(reissueFunction, /p_expires_at > pg_catalog\.now\(\)/i);
  assert.match(reissueFunction, /consent_verified_by = public\.app_current_user_id\(\)/i);

  assert.match(sql, /REVOKE ALL ON FUNCTION public\.accept_guardian_invitation\(text\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.revoke_guardian_student_link\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.accept_guardian_invitation\(text\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.revoke_guardian_student_link\(uuid\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('request transactions always assume the non-BYPASSRLS runtime role before setting RLS identity', () => {
  const db = fs.readFileSync(path.join(__dirname, '../src/db.ts'), 'utf8');
  const roleSwitch = db.indexOf("SET LOCAL ROLE les_cadas_runtime");
  const identityContext = db.indexOf("set_config('app.user_id'");
  assert.ok(roleSwitch >= 0, 'request transaction must switch away from the privileged DATABASE_URL login');
  assert.ok(identityContext > roleSwitch, 'RLS identity must be set only after switching to les_cadas_runtime');
});


test('Owner migration bootstrap SQL is complete and the migration registry is inserted exactly once', () => {
  const sql = fs.readFileSync(path.join(base, '011_owner_role_rls.sql'), 'utf8');
  const hashCheck = String.raw`OR p_password_hash !~ '^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$' THEN`;
  assert.ok(sql.includes(hashCheck), 'scrypt hash validation must be a complete IF condition');
  assert.equal((sql.match(/INSERT INTO public\.schema_migrations \(version, description\)/g) ?? []).length, 1,
    'the migration registry insert must appear once and outside the bootstrap function');
  assert.match(sql, /END;\s*\$function\$;[\s\S]*?INSERT INTO public\.schema_migrations/i);
  assert.doesNotMatch(sql, /ON CONFLICT \(version\) DO NOTHING;\s*THEN/i,
    'migration registry SQL must not be spliced into the bootstrap function body');
});

test('Owner migration keeps learner data private and exposes aggregate governance through a guarded function', () => {
  const sql = fs.readFileSync(path.join(base, '011_owner_role_rls.sql'), 'utf8');
  assert.match(sql, /CHECK \(role IN \('owner', 'admin', 'teacher', 'student', 'guardian'\)\)/i);
  assert.match(sql, /CREATE POLICY app_users_owner_visibility_guard[\s\S]*?AS RESTRICTIVE FOR SELECT[\s\S]*?role <> 'owner'/i);
  assert.match(sql, /CREATE POLICY app_users_owner_update_guard[\s\S]*?AS RESTRICTIVE FOR UPDATE[\s\S]*?role <> 'owner'/i);
  assert.match(sql, /CREATE POLICY app_users_owner_insert_guard[\s\S]*?AS RESTRICTIVE FOR INSERT[\s\S]*?role <> 'owner'/i);
  assert.doesNotMatch(sql, /CREATE POLICY app_users_owner_read|CREATE POLICY .* ON public\.(class_enrollments|activity_attempts|student_progress|parent_student_links|audit_events)/i,
    'Owner must not receive direct access to learner identities, enrollments, attempts, progress or Guardian/audit rows');
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.app_owner_governance_overview\(\)[\s\S]*?SECURITY DEFINER[\s\S]*?app_current_user_role\(\) IS DISTINCT FROM 'owner'/i);
  assert.match(sql, /'active_students'[\s\S]*?'recentAudit'/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.app_owner_governance_overview\(\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.app_owner_governance_overview\(\) TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.app_auth_bootstrap_first_owner/i);
  assert.match(sql, /pg_advisory_xact_lock/i);
  assert.match(sql, /IF EXISTS \(SELECT 1 FROM public\.app_users WHERE role = 'owner'\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.app_auth_bootstrap_first_owner\(text, text, text\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.app_auth_bootstrap_first_owner\(text, text, text\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /GRANT .*password_hash|ALTER TABLE .* FORCE ROW LEVEL SECURITY|\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('repository CI never provisions or applies migrations to a disposable PostgreSQL database', () => {
  const workflow = fs.readFileSync(path.join(__dirname, '../../.github/workflows/ci.yml'), 'utf8');
  assert.doesNotMatch(workflow, /services:\s*\n\s+postgres:/i);
  assert.doesNotMatch(workflow, /test-postgres-migrations\.sh|guardian-postgres\.integration\.sql|DATABASE_URL/i);
  assert.equal(
    fs.existsSync(path.join(__dirname, '../scripts/test-postgres-migrations.sh')),
    false,
    'legacy disposable-PostgreSQL migration harness must not be present in this single-Production-database project',
  );
  assert.equal(
    fs.existsSync(path.join(__dirname, '../scripts/guardian-postgres.integration.sql')),
    false,
    'legacy disposable-PostgreSQL integration fixture must not be present',
  );
});


test('Owner audit read model is additive, bounded, role-checked, and metadata-minimized', () => {
  const sql = fs.readFileSync(path.join(base, '015_owner_audit_read_model.sql'), 'utf8');
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.app_owner_audit_page/i);
  assert.match(sql, /SECURITY DEFINER/i);
  assert.match(sql, /SET search_path = pg_catalog, public/i);
  assert.match(sql, /app_current_user_role\(\) IS DISTINCT FROM 'owner'/i);
  assert.match(sql, /p_page_size NOT BETWEEN 1 AND 100/i);
  assert.match(sql, /ORDER BY created_at DESC, id DESC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.app_owner_audit_page[\s\S]*FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.app_owner_audit_page[\s\S]*TO les_cadas_runtime/i);
  assert.match(sql, /'actor_name'/i);
  assert.doesNotMatch(sql, /'metadata'\s*,/i, 'audit metadata must not be exposed in the Owner projection');
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('Owner Admin lifecycle migration is role-scoped, least-privilege, audited and preserves deletion history', () => {
  const sql = fs.readFileSync(path.join(base, '016_owner_admin_account_lifecycle.sql'), 'utf8');
  assert.match(sql, /CREATE POLICY app_users_owner_admin_manage[\s\S]*FOR ALL[\s\S]*app_current_user_role\(\) = 'owner'[\s\S]*role = 'admin'/i);
  assert.match(sql, /GRANT INSERT \(email, full_name, password_hash, role, is_active\) ON public\.app_users TO les_cadas_runtime/i);
  assert.match(sql, /GRANT UPDATE \(email, full_name, password_hash, is_active, updated_at\) ON public\.app_users TO les_cadas_runtime/i);
  assert.match(sql, /GRANT INSERT ON public\.audit_events TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /GRANT SELECT\s*\([^)]*password_hash/i);
  assert.doesNotMatch(sql, /GRANT DELETE ON public\.app_users TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.app_owner_delete_admin\(p_admin_id uuid\)[\s\S]*SECURITY DEFINER[\s\S]*SET search_path = pg_catalog, public/i);
  assert.match(sql, /app_current_user_role\(\) IS DISTINCT FROM 'owner'/i);
  assert.match(sql, /WHERE id = p_admin_id AND role = 'admin'/i);
  assert.match(sql, /FROM public\.audit_events[\s\S]*actor_user_id = p_admin_id/i);
  assert.match(sql, /FROM public\.finance_audit_events[\s\S]*actor_user_id = p_admin_id/i);
  assert.match(sql, /'owner\.admin_deleted'/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.app_owner_delete_admin\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.app_owner_delete_admin\(uuid\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});


test('migration filenames have unique numeric sequence prefixes and H5P cutover keeps its historical ledger key', () => {
  const files = fs.readdirSync(base).filter(name => /^\\d{3}_.*\\.sql$/.test(name));
  const prefixes = files.map(name => name.slice(0, 3));
  assert.equal(new Set(prefixes).size, prefixes.length, 'migration sequence prefixes must be unique');
  assert.ok(files.includes('016_owner_admin_account_lifecycle.sql'));
  assert.ok(files.includes('017_h5p_metadata_blob_cutover.sql'));
  const h5p = fs.readFileSync(path.join(base, '017_h5p_metadata_blob_cutover.sql'), 'utf8');
  assert.match(h5p, /VALUES \\(\s*'016_h5p_metadata_blob_cutover'/i,
    'preserve the historical schema_migrations key so already-recorded H5P cutovers are not replayed');
});
