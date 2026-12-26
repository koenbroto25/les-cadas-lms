export type AppRole = 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';

export const roleNavigation: Record<AppRole, string[]> = {
  owner: ['Ringkasan', 'Governance', 'Keuangan', 'Audit', 'Keamanan akun'],
  admin: ['Ringkasan', 'Pengguna', 'Kelas', 'Mata pelajaran', 'Materi', 'Keuangan', 'Keamanan akun'],
  teacher: ['Ringkasan', 'Kelas saya', 'Daftar siswa', 'Materi', 'Hasil belajar', 'Keamanan akun'],
  student: ['Beranda', 'Kelas saya', 'Materi belajar', 'Progres', 'Tagihan', 'Keamanan akun'],
  guardian: ['Ringkasan', 'Anak saya', 'Tagihan', 'Keamanan akun'],
};

const routeSlugs: Record<string, string> = {
  'Ringkasan': 'overview', 'Beranda': 'home', 'Governance': 'governance',
  'Keuangan': 'finance', 'Audit': 'audit', 'Keamanan akun': 'account-security',
  'Pengguna': 'users', 'Kelas': 'classes', 'Mata pelajaran': 'subjects',
  'Materi': 'materials', 'Kelas saya': 'my-classes', 'Daftar siswa': 'students',
  'Hasil belajar': 'learning-results', 'Materi belajar': 'learning-materials',
  'Progres': 'progress', 'Tagihan': 'billing', 'Anak saya': 'my-children',
};
const slugSections = Object.fromEntries(Object.entries(routeSlugs).map(([label, slug]) => [slug, label])) as Record<string, string>;

export function roleSectionPath(role: AppRole, section: string): string {
  const allowed = roleNavigation[role];
  if (!allowed.includes(section)) return roleSectionPath(role, allowed[0]);
  return section === allowed[0] ? `/workspace/${role}` : `/workspace/${role}/${routeSlugs[section]}`;
}

export function resolveRoleSection(role: AppRole, pathname: string, search = ''): string {
  const fallback = roleNavigation[role][0];
  const match = pathname.match(/^\/workspace\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (match) {
    if (match[1] !== role) return fallback;
    const section = match[2] ? slugSections[match[2]] : fallback;
    return section && roleNavigation[role].includes(section) ? section : fallback;
  }
  const legacy = new URLSearchParams(search).get('section');
  return legacy && roleNavigation[role].includes(legacy) ? legacy : fallback;
}
