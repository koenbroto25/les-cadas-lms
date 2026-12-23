-- LES CADAS LMS initial schema. Additive-only migration; no production data is deleted.
CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  description text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS app_users_email_lower_uq ON app_users (lower(email));
CREATE INDEX IF NOT EXISTS app_users_role_active_idx ON app_users (role, is_active);

CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  school_level text NOT NULL CHECK (school_level IN ('SD', 'SMP', 'TKA')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  school_level text NOT NULL CHECK (school_level IN ('SD', 'SMP')),
  grade smallint NOT NULL,
  academic_year text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT classes_grade_level_ck CHECK ((school_level = 'SD' AND grade BETWEEN 1 AND 6) OR (school_level = 'SMP' AND grade BETWEEN 7 AND 9)),
  CONSTRAINT classes_name_year_uq UNIQUE (name, academic_year)
);

CREATE TABLE IF NOT EXISTS class_teachers (
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, teacher_id)
);
CREATE INDEX IF NOT EXISTS class_teachers_teacher_idx ON class_teachers (teacher_id);

CREATE TABLE IF NOT EXISTS class_enrollments (
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'completed')),
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, student_id)
);
CREATE INDEX IF NOT EXISTS class_enrollments_student_status_idx ON class_enrollments (student_id, status);

CREATE TABLE IF NOT EXISTS class_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  lead_teacher_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, subject_id)
);

CREATE TABLE IF NOT EXISTS learning_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_subject_id uuid NOT NULL REFERENCES class_subjects(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  title text NOT NULL,
  description text,
  content_kind text NOT NULL CHECK (content_kind IN ('h5p', 'text', 'link', 'video', 'file')),
  content_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS learning_materials_class_status_idx ON learning_materials (class_subject_id, publication_status, sort_order);

CREATE TABLE IF NOT EXISTS h5p_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL UNIQUE REFERENCES learning_materials(id) ON DELETE CASCADE,
  package_name text NOT NULL,
  package_version text,
  content_type text NOT NULL,
  storage_key text NOT NULL,
  package_sha256 text NOT NULL CHECK (package_sha256 ~ '^[a-f0-9]{64}$'),
  library_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  uploaded_by uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES learning_materials(id) ON DELETE RESTRICT,
  student_id uuid NOT NULL REFERENCES app_users(id) ON DELETE RESTRICT,
  attempt_number integer NOT NULL CHECK (attempt_number > 0),
  score_raw numeric(10,3),
  score_max numeric(10,3),
  completion_status text NOT NULL DEFAULT 'incomplete' CHECK (completion_status IN ('incomplete', 'completed', 'unknown')),
  success boolean,
  event_id text UNIQUE,
  event_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (material_id, student_id, attempt_number),
  CONSTRAINT activity_attempts_score_ck CHECK (score_raw IS NULL OR score_max IS NULL OR (score_raw >= 0 AND score_max >= score_raw))
);
CREATE INDEX IF NOT EXISTS activity_attempts_student_material_idx ON activity_attempts (student_id, material_id, created_at DESC);

CREATE TABLE IF NOT EXISTS student_progress (
  student_id uuid NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES learning_materials(id) ON DELETE CASCADE,
  completion_status text NOT NULL DEFAULT 'not_started' CHECK (completion_status IN ('not_started', 'in_progress', 'completed')),
  best_score numeric(10,3),
  attempts_count integer NOT NULL DEFAULT 0 CHECK (attempts_count >= 0),
  last_accessed_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, material_id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id uuid REFERENCES app_users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_events_actor_created_idx ON audit_events (actor_user_id, created_at DESC);

INSERT INTO schema_migrations (version, description)
VALUES ('001_initial_lms_schema', 'Initial LES CADAS LMS identity, classes, materials, H5P and progress schema')
ON CONFLICT (version) DO NOTHING;
