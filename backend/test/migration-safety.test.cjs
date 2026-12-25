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
  assert.match(sql, /CHECK \(role IN \('admin', 'teacher', 'student', 'guardian'\)\)/i);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS public\.parent_student_links/i);
  assert.match(sql, /UNIQUE \(guardian_id, student_id\)/i);
  assert.match(sql, /consent_verified_by uuid NOT NULL/i);
  assert.match(sql, /consent_verified_at timestamptz NOT NULL/i);
  assert.match(sql, /invitation_token_hash text CHECK \(invitation_token_hash IS NULL OR invitation_token_hash ~ '\^\[a-f0-9\]\{64\}\
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links FORCE ROW LEVEL SECURITY/i);
  assert.match(sql, /guardian_id = app_current_user_id\(\)/i);
  assert.match(sql, /student_progress_guardian_linked_student_read/i);
  assert.match(sql, /learning_materials_guardian_linked_student_read/i);
  const guardianMaterialPolicy = sql.slice(
    sql.indexOf('CREATE POLICY learning_materials_guardian_linked_student_read'),
    sql.indexOf('CREATE POLICY student_progress_guardian_linked_student_read'),
  );
  assert.match(guardianMaterialPolicy, /publication_status = 'published'/i);
  assert.match(guardianMaterialPolicy, /ce\.status = 'active'/i);
  assert.match(guardianMaterialPolicy, /psl\.guardian_id = app_current_user_id\(\)/i);
  assert.match(guardianMaterialPolicy, /psl\.status = 'active'/i);
  assert.match(sql, /class_enrollments_guardian_linked_student_read/i);
  const guardianUpdatePolicy = sql.slice(
    sql.indexOf('CREATE POLICY parent_student_links_guardian_accept'),
    sql.indexOf('CREATE POLICY app_users_guardian_linked_student_read'),
  );
  assert.match(guardianUpdatePolicy, /status IN \('pending', 'active'\)/i);
  assert.match(guardianUpdatePolicy, /status IN \('active', 'revoked'\)/i);
  assert.match(sql, /REVOKE ALL ON public\.parent_student_links FROM PUBLIC/i);
  assert.match(sql, /GRANT SELECT \(id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  const selectGrant = sql.slice(sql.indexOf('GRANT SELECT ('), sql.indexOf('ON public.parent_student_links TO les_cadas_runtime'));
  assert.doesNotMatch(selectGrant, /invitation_token_hash|invitation_expires_at|invited_by|consent_verified_by|consent_verified_at/i);
  assert.match(sql, /GRANT INSERT \(guardian_id, student_id, status, invitation_token_hash,[\s\S]*?consent_verified_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /GRANT UPDATE[\s\S]*?ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.accept_guardian_invitation\(p_token_hash text\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /p_token_hash ~ '\^\[a-f0-9\]\{64\}\
  assert.match(sql, /link\.invitation_expires_at > pg_catalog\.now\(\)/i);
  assert.match(sql, /link\.guardian_id = public\.app_current_user_id\(\)/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.revoke_guardian_student_link\(p_student_id uuid\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.accept_guardian_invitation\(text\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.revoke_guardian_student_link\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.accept_guardian_invitation\(text\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.revoke_guardian_student_link\(uuid\) TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.reissue_guardian_invitation\([\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'admin'/i);
  assert.match(sql, /SET status = 'pending'/i);
  assert.match(sql, /link\.status = 'revoked'/i);
  assert.match(sql, /link\.status = 'pending' AND link\.invitation_expires_at <= pg_catalog\.now\(\)/i);
  assert.match(sql, /p_expires_at > pg_catalog\.now\(\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});
\)/i);
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links FORCE ROW LEVEL SECURITY/i);
  assert.match(sql, /guardian_id = app_current_user_id\(\)/i);
  assert.match(sql, /student_progress_guardian_linked_student_read/i);
  assert.match(sql, /learning_materials_guardian_linked_student_read/i);
  const guardianMaterialPolicy = sql.slice(
    sql.indexOf('CREATE POLICY learning_materials_guardian_linked_student_read'),
    sql.indexOf('CREATE POLICY student_progress_guardian_linked_student_read'),
  );
  assert.match(guardianMaterialPolicy, /publication_status = 'published'/i);
  assert.match(guardianMaterialPolicy, /ce\.status = 'active'/i);
  assert.match(guardianMaterialPolicy, /psl\.guardian_id = app_current_user_id\(\)/i);
  assert.match(guardianMaterialPolicy, /psl\.status = 'active'/i);
  assert.match(sql, /class_enrollments_guardian_linked_student_read/i);
  const guardianUpdatePolicy = sql.slice(
    sql.indexOf('CREATE POLICY parent_student_links_guardian_accept'),
    sql.indexOf('CREATE POLICY app_users_guardian_linked_student_read'),
  );
  assert.match(guardianUpdatePolicy, /status IN \('pending', 'active'\)/i);
  assert.match(guardianUpdatePolicy, /status IN \('active', 'revoked'\)/i);
  assert.match(sql, /REVOKE ALL ON public\.parent_student_links FROM PUBLIC/i);
  assert.match(sql, /GRANT SELECT \(id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  const selectGrant = sql.slice(sql.indexOf('GRANT SELECT ('), sql.indexOf('ON public.parent_student_links TO les_cadas_runtime'));
  assert.doesNotMatch(selectGrant, /invitation_token_hash|invitation_expires_at|invited_by|consent_verified_by|consent_verified_at/i);
  assert.match(sql, /GRANT INSERT \(guardian_id, student_id, status, invitation_token_hash,[\s\S]*?consent_verified_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /GRANT UPDATE[\s\S]*?ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.accept_guardian_invitation\(p_token_hash text\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /link\.invitation_token_hash = p_token_hash/i);
  assert.match(sql, /link\.invitation_expires_at > pg_catalog\.now\(\)/i);
  assert.match(sql, /link\.guardian_id = public\.app_current_user_id\(\)/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.revoke_guardian_student_link\(p_student_id uuid\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.accept_guardian_invitation\(text\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.revoke_guardian_student_link\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.accept_guardian_invitation\(text\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.revoke_guardian_student_link\(uuid\) TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.reissue_guardian_invitation\([\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'admin'/i);
  assert.match(sql, /SET status = 'pending'/i);
  assert.match(sql, /link\.status = 'revoked'/i);
  assert.match(sql, /link\.status = 'pending' AND link\.invitation_expires_at <= pg_catalog\.now\(\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});
/i);
  assert.match(sql, /link\.invitation_token_hash = p_token_hash/i);
  assert.match(sql, /link\.invitation_expires_at > pg_catalog\.now\(\)/i);
  assert.match(sql, /link\.guardian_id = public\.app_current_user_id\(\)/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.revoke_guardian_student_link\(p_student_id uuid\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.accept_guardian_invitation\(text\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.revoke_guardian_student_link\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.accept_guardian_invitation\(text\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.revoke_guardian_student_link\(uuid\) TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.reissue_guardian_invitation\([\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'admin'/i);
  assert.match(sql, /SET status = 'pending'/i);
  assert.match(sql, /link\.status = 'revoked'/i);
  assert.match(sql, /link\.status = 'pending' AND link\.invitation_expires_at <= pg_catalog\.now\(\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});
\)/i);
  assert.match(sql, /CREATE UNIQUE INDEX IF NOT EXISTS parent_student_links_invitation_hash_uq/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links ENABLE ROW LEVEL SECURITY/i);
  assert.match(sql, /ALTER TABLE public\.parent_student_links FORCE ROW LEVEL SECURITY/i);
  assert.match(sql, /guardian_id = app_current_user_id\(\)/i);
  assert.match(sql, /student_progress_guardian_linked_student_read/i);
  assert.match(sql, /learning_materials_guardian_linked_student_read/i);
  const guardianMaterialPolicy = sql.slice(
    sql.indexOf('CREATE POLICY learning_materials_guardian_linked_student_read'),
    sql.indexOf('CREATE POLICY student_progress_guardian_linked_student_read'),
  );
  assert.match(guardianMaterialPolicy, /publication_status = 'published'/i);
  assert.match(guardianMaterialPolicy, /ce\.status = 'active'/i);
  assert.match(guardianMaterialPolicy, /psl\.guardian_id = app_current_user_id\(\)/i);
  assert.match(guardianMaterialPolicy, /psl\.status = 'active'/i);
  assert.match(sql, /class_enrollments_guardian_linked_student_read/i);
  const guardianUpdatePolicy = sql.slice(
    sql.indexOf('CREATE POLICY parent_student_links_guardian_accept'),
    sql.indexOf('CREATE POLICY app_users_guardian_linked_student_read'),
  );
  assert.match(guardianUpdatePolicy, /status IN \('pending', 'active'\)/i);
  assert.match(guardianUpdatePolicy, /status IN \('active', 'revoked'\)/i);
  assert.match(sql, /REVOKE ALL ON public\.parent_student_links FROM PUBLIC/i);
  assert.match(sql, /GRANT SELECT \(id, guardian_id, student_id, status, accepted_at, revoked_at, created_at, updated_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  const selectGrant = sql.slice(sql.indexOf('GRANT SELECT ('), sql.indexOf('ON public.parent_student_links TO les_cadas_runtime'));
  assert.doesNotMatch(selectGrant, /invitation_token_hash|invitation_expires_at|invited_by|consent_verified_by|consent_verified_at/i);
  assert.match(sql, /GRANT INSERT \(guardian_id, student_id, status, invitation_token_hash,[\s\S]*?consent_verified_at\)\s+ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /GRANT UPDATE[\s\S]*?ON public\.parent_student_links TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.accept_guardian_invitation\(p_token_hash text\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /link\.invitation_token_hash = p_token_hash/i);
  assert.match(sql, /link\.invitation_expires_at > pg_catalog\.now\(\)/i);
  assert.match(sql, /link\.guardian_id = public\.app_current_user_id\(\)/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'guardian'/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.revoke_guardian_student_link\(p_student_id uuid\)[\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.accept_guardian_invitation\(text\) FROM PUBLIC/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.revoke_guardian_student_link\(uuid\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.accept_guardian_invitation\(text\) TO les_cadas_runtime/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.revoke_guardian_student_link\(uuid\) TO les_cadas_runtime/i);
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.reissue_guardian_invitation\([\s\S]*?SECURITY DEFINER[\s\S]*?SET search_path = pg_catalog, public/i);
  assert.match(sql, /public\.app_current_user_role\(\) = 'admin'/i);
  assert.match(sql, /SET status = 'pending'/i);
  assert.match(sql, /link\.status = 'revoked'/i);
  assert.match(sql, /link\.status = 'pending' AND link\.invitation_expires_at <= pg_catalog\.now\(\)/i);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) FROM PUBLIC/i);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.reissue_guardian_invitation\(uuid, uuid, text, timestamptz\) TO les_cadas_runtime/i);
  assert.doesNotMatch(sql, /\b(DROP\s+TABLE|DROP\s+SCHEMA|TRUNCATE)\b/i);
});
