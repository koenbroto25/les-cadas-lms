export type AppRole = 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';

export const roleNavigation: Record<AppRole, string[]> = {
  owner: ['Ringkasan', 'Governance', 'Manajemen Admin', 'Keuangan', 'Audit', 'Keamanan akun'],
  admin: ['Ringkasan', 'Pengguna', 'Kelas', 'Mata pelajaran', 'Materi', 'Keuangan', 'Keamanan akun'],
  teacher: ['Ringkasan', 'Kelas saya', 'Daftar siswa', 'Materi', 'Hasil belajar', 'Keamanan akun'],
  student: ['Beranda', 'Kelas saya', 'Materi belajar', 'Progres', 'Tagihan', 'Keamanan akun'],
  guardian: ['Ringkasan', 'Anak saya', 'Tagihan', 'Keamanan akun'],
};

export type RoleRouteMetadata = {
  role: AppRole;
  section: string;
  path: string;
  label: string;
  layout: 'workspace';
  access: 'authenticated';
  capability: string;
};

const routeSlugs: Record<string, string> = {
  'Ringkasan': 'overview', 'Beranda': 'home', 'Governance': 'governance',
  'Keuangan': 'finance', 'Manajemen Admin': 'admin-management', 'Audit': 'audit', 'Keamanan akun': 'account-security',
  'Pengguna': 'users', 'Kelas': 'classes', 'Mata pelajaran': 'subjects',
  'Materi': 'materials', 'Kelas saya': 'my-classes', 'Daftar siswa': 'students',
  'Hasil belajar': 'learning-results', 'Materi belajar': 'learning-materials',
  'Progres': 'progress', 'Tagihan': 'billing', 'Anak saya': 'my-children',
};
const routeCapabilities: Record<string, string> = {
  'Ringkasan': 'dashboard.read', 'Beranda': 'learning.read', 'Governance': 'governance.read',
  'Keuangan': 'finance.read', 'Manajemen Admin': 'owner.admins.manage', 'Audit': 'audit.read', 'Keamanan akun': 'account.security.manage',
  'Pengguna': 'users.manage', 'Kelas': 'classes.manage', 'Mata pelajaran': 'subjects.manage',
  'Materi': 'materials.manage', 'Kelas saya': 'classes.assigned.read', 'Daftar siswa': 'roster.assigned.read',
  'Hasil belajar': 'results.assigned.read', 'Materi belajar': 'materials.published.read',
  'Progres': 'progress.own.read', 'Tagihan': 'billing.scoped.read', 'Anak saya': 'children.linked.read',
};
export const roleRouteMetadata: RoleRouteMetadata[] = (Object.keys(roleNavigation) as AppRole[])
  .flatMap(role => roleNavigation[role].map(section => ({
    role, section, path: section === roleNavigation[role][0] ? `/workspace/${role}` : `/workspace/${role}/${routeSlugs[section]}`,
    label: section, layout: 'workspace' as const, access: 'authenticated' as const,
    capability: routeCapabilities[section],
  })));

export function isRoleRouteAllowed(role: AppRole, pathname: string): boolean {
  const route = roleRouteMetadata.find(item => item.path === pathname);
  return Boolean(route && route.role === role);
}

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
