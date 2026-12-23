-- LES CADAS LMS migration 002: persistent sessions and row-level access controls.
-- Additive only. Apply only to the single Neon production main branch.

CREATE TABLE IF NOT EXISTS app_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token_hash text NOT NULL UNIQUE CHECK (session_token_hash ~ '^[a-f0-9]{64}$'),
  user_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz
);
CREATE INDEX IF NOT EXISTS app_sessions_user_expiry_idx ON app_sessions (user_id, expires_at);
CREATE INDEX IF NOT EXISTS app_sessions_expiry_idx ON app_sessions (expires_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON app_sessions TO les_cadas_runtime;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO les_cadas_runtime;

CREATE OR REPLACE FUNCTION app_current_user_id()
RETURNS uuid LANGUAGE sql STABLE
AS 'SELECT NULLIF(current_setting(''app.user_id'', true), '''')::uuid';

CREATE OR REPLACE FUNCTION app_current_user_role()
RETURNS text LANGUAGE sql STABLE
AS 'SELECT NULLIF(current_setting(''app.user_role'', true), '''')';

-- Narrow SECURITY DEFINER lookup used only before a login session exists.
CREATE OR REPLACE FUNCTION app_auth_lookup_user(p_email text)
RETURNS TABLE (id uuid, email text, full_name text, password_hash text, role text)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS 'SELECT u.id, u.email, u.full_name, u.password_hash, u.role
    FROM public.app_users u
    WHERE lower(u.email) = lower(p_email) AND u.is_active = true
    LIMIT 1';
REVOKE ALL ON FUNCTION app_auth_lookup_user(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_auth_lookup_user(text) TO les_cadas_runtime;

ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE h5p_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY app_users_select ON app_users FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR id = app_current_user_id()
  OR (
    app_current_user_role() = 'teacher'
    AND EXISTS (
      SELECT 1 FROM class_teachers ct
      JOIN class_enrollments ce ON ce.class_id = ct.class_id
      WHERE ct.teacher_id = app_current_user_id()
        AND ce.student_id = app_users.id
        AND ce.status = 'active'
    )
  )
);
CREATE POLICY app_users_admin_insert ON app_users FOR INSERT
WITH CHECK (app_current_user_role() = 'admin');
CREATE POLICY app_users_admin_update ON app_users FOR UPDATE
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY subjects_authenticated_read ON subjects FOR SELECT
USING (app_current_user_id() IS NOT NULL AND is_active = true);
CREATE POLICY subjects_admin_manage ON subjects FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY classes_select_member ON classes FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR EXISTS (SELECT 1 FROM class_teachers ct WHERE ct.class_id = classes.id AND ct.teacher_id = app_current_user_id())
  OR EXISTS (SELECT 1 FROM class_enrollments ce WHERE ce.class_id = classes.id AND ce.student_id = app_current_user_id() AND ce.status = 'active')
);
CREATE POLICY classes_admin_manage ON classes FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY class_teachers_select ON class_teachers FOR SELECT
USING (app_current_user_role() = 'admin' OR teacher_id = app_current_user_id());
CREATE POLICY class_teachers_admin_manage ON class_teachers FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY class_enrollments_select ON class_enrollments FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR student_id = app_current_user_id()
  OR EXISTS (SELECT 1 FROM class_teachers ct WHERE ct.class_id = class_enrollments.class_id AND ct.teacher_id = app_current_user_id())
);
CREATE POLICY class_enrollments_admin_manage ON class_enrollments FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY class_subjects_select ON class_subjects FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR EXISTS (SELECT 1 FROM class_teachers ct WHERE ct.class_id = class_subjects.class_id AND ct.teacher_id = app_current_user_id())
  OR EXISTS (SELECT 1 FROM class_enrollments ce WHERE ce.class_id = class_subjects.class_id AND ce.student_id = app_current_user_id() AND ce.status = 'active')
);
CREATE POLICY class_subjects_admin_manage ON class_subjects FOR ALL
USING (app_current_user_role() = 'admin')
WITH CHECK (app_current_user_role() = 'admin');

CREATE POLICY learning_materials_select ON learning_materials FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR (
    publication_status = 'published'
    AND EXISTS (
      SELECT 1 FROM class_subjects cs
      JOIN class_enrollments ce ON ce.class_id = cs.class_id
      WHERE cs.id = learning_materials.class_subject_id
        AND ce.student_id = app_current_user_id() AND ce.status = 'active'
    )
  )
  OR EXISTS (
    SELECT 1 FROM class_subjects cs
    JOIN class_teachers ct ON ct.class_id = cs.class_id
    WHERE cs.id = learning_materials.class_subject_id AND ct.teacher_id = app_current_user_id()
  )
);
CREATE POLICY learning_materials_admin_insert ON learning_materials FOR INSERT
WITH CHECK (app_current_user_role() = 'admin' OR (
  created_by = app_current_user_id() AND EXISTS (
    SELECT 1 FROM class_subjects cs JOIN class_teachers ct ON ct.class_id = cs.class_id
    WHERE cs.id = learning_materials.class_subject_id AND ct.teacher_id = app_current_user_id()
  )
));
CREATE POLICY learning_materials_admin_teacher_update ON learning_materials FOR UPDATE
USING (app_current_user_role() = 'admin' OR EXISTS (
  SELECT 1 FROM class_subjects cs JOIN class_teachers ct ON ct.class_id = cs.class_id
  WHERE cs.id = learning_materials.class_subject_id AND ct.teacher_id = app_current_user_id()
))
WITH CHECK (app_current_user_role() = 'admin' OR EXISTS (
  SELECT 1 FROM class_subjects cs JOIN class_teachers ct ON ct.class_id = cs.class_id
  WHERE cs.id = learning_materials.class_subject_id AND ct.teacher_id = app_current_user_id()
));

CREATE POLICY h5p_packages_select ON h5p_packages FOR SELECT
USING (EXISTS (SELECT 1 FROM learning_materials lm WHERE lm.id = h5p_packages.material_id));
CREATE POLICY h5p_packages_admin_teacher_insert ON h5p_packages FOR INSERT
WITH CHECK (
  app_current_user_role() = 'admin'
  OR (uploaded_by = app_current_user_id() AND EXISTS (
    SELECT 1 FROM learning_materials lm
    JOIN class_subjects cs ON cs.id = lm.class_subject_id
    JOIN class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = h5p_packages.material_id AND ct.teacher_id = app_current_user_id()
  ))
);

CREATE POLICY activity_attempts_select ON activity_attempts FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR student_id = app_current_user_id()
  OR EXISTS (
    SELECT 1 FROM learning_materials lm
    JOIN class_subjects cs ON cs.id = lm.class_subject_id
    JOIN class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = activity_attempts.material_id AND ct.teacher_id = app_current_user_id()
  )
);
CREATE POLICY activity_attempts_student_insert ON activity_attempts FOR INSERT
WITH CHECK (
  app_current_user_role() = 'system'
  AND student_id = app_current_user_id()
  AND EXISTS (
    SELECT 1 FROM learning_materials lm
    JOIN class_subjects cs ON cs.id = lm.class_subject_id
    JOIN class_enrollments ce ON ce.class_id = cs.class_id
    WHERE lm.id = activity_attempts.material_id
      AND lm.publication_status = 'published'
      AND ce.student_id = app_current_user_id() AND ce.status = 'active'
  )
);

CREATE POLICY student_progress_select ON student_progress FOR SELECT
USING (
  app_current_user_role() = 'admin'
  OR student_id = app_current_user_id()
  OR EXISTS (
    SELECT 1 FROM learning_materials lm
    JOIN class_subjects cs ON cs.id = lm.class_subject_id
    JOIN class_teachers ct ON ct.class_id = cs.class_id
    WHERE lm.id = student_progress.material_id AND ct.teacher_id = app_current_user_id()
  )
);
CREATE POLICY student_progress_student_write ON student_progress FOR ALL
USING (app_current_user_role() IN ('admin', 'system'))
WITH CHECK (app_current_user_role() IN ('admin', 'system'));

CREATE POLICY audit_events_admin_read ON audit_events FOR SELECT
USING (app_current_user_role() = 'admin');
CREATE POLICY audit_events_actor_insert ON audit_events FOR INSERT
WITH CHECK (actor_user_id = app_current_user_id());

INSERT INTO schema_migrations (version, description)
VALUES ('002_auth_sessions_rls', 'Persistent hashed sessions and role/class scoped row-level security')
ON CONFLICT (version) DO NOTHING;
