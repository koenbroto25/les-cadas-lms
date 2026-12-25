-- Executed only against a disposable CI PostgreSQL database after migrations 001-010.
\set ON_ERROR_STOP on

-- Synthetic fixtures are inserted by the database owner before entering the runtime role.
INSERT INTO public.app_users (id,email,full_name,password_hash,role,is_active) VALUES
('10000000-0000-4000-8000-000000000001','admin@fixture.invalid','Admin Fixture','not-a-real-password-hash','admin',true),
('20000000-0000-4000-8000-000000000002','guardian@fixture.invalid','Guardian Fixture','not-a-real-password-hash','guardian',true),
('30000000-0000-4000-8000-000000000003','linked-student@fixture.invalid','Linked Student','not-a-real-password-hash','student',true),
('40000000-0000-4000-8000-000000000004','other-student@fixture.invalid','Other Student','not-a-real-password-hash','student',true);

DO $$
BEGIN
  IF (SELECT rolbypassrls FROM pg_roles WHERE rolname='les_cadas_runtime') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'les_cadas_runtime must not have BYPASSRLS';
  END IF;
  IF NOT (SELECT relrowsecurity AND relforcerowsecurity FROM pg_class WHERE oid='public.parent_student_links'::regclass) THEN
    RAISE EXCEPTION 'parent_student_links must ENABLE and FORCE RLS';
  END IF;
  IF has_column_privilege('les_cadas_runtime','public.app_users','password_hash','SELECT') THEN
    RAISE EXCEPTION 'runtime must not SELECT app_users.password_hash';
  END IF;
  IF NOT has_column_privilege('les_cadas_runtime','public.app_users','full_name','SELECT') THEN
    RAISE EXCEPTION 'runtime must SELECT safe app_users columns';
  END IF;
  IF has_table_privilege('les_cadas_runtime','public.app_users','SELECT') THEN
    RAISE EXCEPTION 'runtime must not have table-wide SELECT on app_users';
  END IF;
  IF has_table_privilege('les_cadas_runtime','public.parent_student_links','UPDATE') THEN
    RAISE EXCEPTION 'runtime must not directly UPDATE guardian links';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname IN
      ('accept_guardian_invitation','revoke_guardian_student_link','reissue_guardian_invitation','create_guardian_invitation')
      AND (NOT p.prosecdef OR pg_get_userbyid(p.proowner) <> current_user)
  ) THEN
    RAISE EXCEPTION 'Guardian lifecycle functions must be SECURITY DEFINER owned by migration owner';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    CROSS JOIN LATERAL aclexplode(COALESCE(p.proacl, acldefault('f',p.proowner))) a
    WHERE n.nspname='public' AND p.proname='accept_guardian_invitation'
      AND a.grantee=0 AND a.privilege_type='EXECUTE'
  ) THEN
    RAISE EXCEPTION 'PUBLIC must not execute Guardian lifecycle functions';
  END IF;
END $$;

-- Admin creates a pending invitation using the narrow definer function.
BEGIN;
SET LOCAL ROLE les_cadas_runtime;
SELECT set_config('app.user_id','10000000-0000-4000-8000-000000000001',true);
SELECT set_config('app.user_role','admin',true);
SELECT * FROM public.create_guardian_invitation(
  '20000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000003',
  repeat('a',64), now() + interval '1 day'
);
COMMIT;

-- Guardian can see only the linked student, never password_hash or an unrelated student.
BEGIN;
SET LOCAL ROLE les_cadas_runtime;
SELECT set_config('app.user_id','20000000-0000-4000-8000-000000000002',true);
SELECT set_config('app.user_role','guardian',true);
DO $$
DECLARE visible_count integer;
BEGIN
  SELECT count(*) INTO visible_count FROM public.app_users
   WHERE id='30000000-0000-4000-8000-000000000003';
  IF visible_count <> 0 THEN
    RAISE EXCEPTION 'pending invitation must not expose linked student before acceptance';
  END IF;
  IF (SELECT count(*) FROM public.app_users WHERE id='40000000-0000-4000-8000-000000000004') <> 0 THEN
    RAISE EXCEPTION 'Guardian can see unrelated student';
  END IF;
  BEGIN
    EXECUTE 'SELECT password_hash FROM public.app_users LIMIT 1';
    RAISE EXCEPTION 'Guardian unexpectedly selected password_hash';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;
-- Accept, then deliberately roll back: the pending state must survive.
SELECT * FROM public.accept_guardian_invitation(repeat('a',64));
ROLLBACK;

DO $$
BEGIN
  IF (SELECT status FROM public.parent_student_links
      WHERE guardian_id='20000000-0000-4000-8000-000000000002'
        AND student_id='30000000-0000-4000-8000-000000000003') <> 'pending' THEN
    RAISE EXCEPTION 'acceptance rollback did not restore pending invitation';
  END IF;
END $$;

-- Accept and commit. Guardian can now see the linked student only.
BEGIN;
SET LOCAL ROLE les_cadas_runtime;
SELECT set_config('app.user_id','20000000-0000-4000-8000-000000000002',true);
SELECT set_config('app.user_role','guardian',true);
SELECT * FROM public.accept_guardian_invitation(repeat('a',64));
COMMIT;

BEGIN;
SET LOCAL ROLE les_cadas_runtime;
SELECT set_config('app.user_id','20000000-0000-4000-8000-000000000002',true);
SELECT set_config('app.user_role','guardian',true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.app_users WHERE id='30000000-0000-4000-8000-000000000003') <> 1 THEN
    RAISE EXCEPTION 'Guardian cannot see accepted linked student';
  END IF;
  IF (SELECT count(*) FROM public.app_users WHERE id='40000000-0000-4000-8000-000000000004') <> 0 THEN
    RAISE EXCEPTION 'Guardian can see unrelated student after acceptance';
  END IF;
  IF (SELECT count(*) FROM public.parent_student_links WHERE status='active') <> 1 THEN
    RAISE EXCEPTION 'Guardian cannot see own active link';
  END IF;
END $$;
ROLLBACK;

\echo 'Guardian PostgreSQL migration integration checks passed.'
