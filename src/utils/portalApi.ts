import { authFetch } from '../lib/firebase';
import type {
  AcademicCalendarRow,
  AdminDashboardData,
  AdminUserRecord,
  AlumniStory,
  AnnouncementItem,
  Article,
  ArticleFormInput,
  FacultySettingsPayload,
  GalleryItem,
  Lecturer,
  MeetingAgenda,
  PublicPortalData,
  ResearchItem,
  ScholarshipItem,
  UserRole,
  WorkProgram,
} from '../types/faculty';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  if (!res.ok) {
    const errMsg =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Permintaan gagal (${res.status}).`;
    const err = new Error(errMsg) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return payload as T;
}

export async function fetchPublicPortalData(): Promise<PublicPortalData> {
  const res = await fetch('/api/portal-data');
  return parseJsonResponse<PublicPortalData>(res);
}

export interface MasterAuthStatusResponse {
  configured: boolean;
  mode: 'needs-setup' | 'env' | 'db';
  defaultEmail?: string;
}

export interface MasterAuthSessionResponse {
  token: string;
  expiresAt: number;
  user: {
    email: string;
    displayName: string;
  };
}

export interface AdminMasterInfoResponse {
  configured: boolean;
  source: 'env' | 'db' | 'none';
  email: string;
  canManagePassword: boolean;
}

export interface AdminCaptchaResponse {
  captchaToken: string;
  code: string;
  expiresAt?: number;
  ttlSeconds?: number;
}

export async function fetchAdminCaptcha(): Promise<AdminCaptchaResponse> {
  const res = await fetch('/api/auth/captcha');
  return parseJsonResponse<AdminCaptchaResponse>(res);
}

export async function fetchMasterAuthStatus(): Promise<MasterAuthStatusResponse> {
  const res = await fetch('/api/auth/master-status');
  return parseJsonResponse<MasterAuthStatusResponse>(res);
}

export async function setupMasterAccount(input: {
  email: string;
  password: string;
  confirmPassword: string;
  hpTrap?: string;
}): Promise<MasterAuthSessionResponse> {
  const res = await fetch('/api/auth/master-setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJsonResponse<MasterAuthSessionResponse>(res);
}

export async function loginMasterAccount(input: {
  email: string;
  password: string;
  captchaToken: string;
  captchaAnswer: string;
  hpTrap?: string;
}): Promise<MasterAuthSessionResponse> {
  const res = await fetch('/api/auth/master-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJsonResponse<MasterAuthSessionResponse>(res);
}

export async function fetchAdminMasterInfo(): Promise<AdminMasterInfoResponse> {
  const res = await authFetch('/api/admin/master-info');
  return parseJsonResponse<AdminMasterInfoResponse>(res);
}

export async function updateAdminMasterCredential(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<{ email: string; token?: string }> {
  const res = await authFetch('/api/admin/master-credential', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return parseJsonResponse<{ email: string; token?: string }>(res);
}

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  const res = await authFetch('/api/admin/dashboard');
  return parseJsonResponse<AdminDashboardData>(res);
}

export async function uploadAdminImage(dataUrl: string): Promise<string> {
  const res = await authFetch('/api/admin/upload-image', {
    method: 'POST',
    body: JSON.stringify({ dataUrl }),
  });
  const data = await parseJsonResponse<{ url: string }>(res);
  return data.url;
}

export async function saveAdminArticle(
  input: ArticleFormInput,
  editingId?: string,
): Promise<Article> {
  const url = editingId
    ? `/api/admin/articles/${encodeURIComponent(editingId)}`
    : '/api/admin/articles';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ article: Article }>(res);
  return data.article;
}

export async function deleteAdminArticle(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminAnnouncement(
  input: Omit<AnnouncementItem, 'id'>,
  editingId?: string,
): Promise<AnnouncementItem> {
  const url = editingId
    ? `/api/admin/announcements/${encodeURIComponent(editingId)}`
    : '/api/admin/announcements';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ announcement: AnnouncementItem }>(res);
  return data.announcement;
}

export async function deleteAdminAnnouncement(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminCalendarEvent(
  input: Omit<AcademicCalendarRow, 'id'>,
  editingId?: string,
): Promise<AcademicCalendarRow> {
  const url = editingId
    ? `/api/admin/calendar/events/${encodeURIComponent(editingId)}`
    : '/api/admin/calendar/events';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ event: AcademicCalendarRow }>(res);
  return data.event;
}

export async function deleteAdminCalendarEvent(id: string): Promise<void> {
  const res = await authFetch(
    `/api/admin/calendar/events/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminWorkProgram(
  input: Omit<WorkProgram, 'id'>,
  editingId?: string,
): Promise<WorkProgram> {
  const url = editingId
    ? `/api/admin/work-programs/${encodeURIComponent(editingId)}`
    : '/api/admin/work-programs';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ workProgram: WorkProgram }>(res);
  return data.workProgram;
}

export async function deleteAdminWorkProgram(id: string): Promise<void> {
  const res = await authFetch(
    `/api/admin/work-programs/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminMeeting(
  input: Omit<MeetingAgenda, 'id'>,
  editingId?: string,
): Promise<MeetingAgenda> {
  const url = editingId
    ? `/api/admin/meetings/${encodeURIComponent(editingId)}`
    : '/api/admin/meetings';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ meeting: MeetingAgenda }>(res);
  return data.meeting;
}

export async function deleteAdminMeeting(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/meetings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminLecturer(
  input: Omit<Lecturer, 'id'>,
  editingId?: string,
): Promise<Lecturer> {
  const url = editingId
    ? `/api/admin/lecturers/${encodeURIComponent(editingId)}`
    : '/api/admin/lecturers';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ lecturer: Lecturer }>(res);
  return data.lecturer;
}

export async function deleteAdminLecturer(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/lecturers/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminAlumni(
  input: Omit<AlumniStory, 'id'>,
  editingId?: string,
): Promise<AlumniStory> {
  const url = editingId
    ? `/api/admin/alumni/${encodeURIComponent(editingId)}`
    : '/api/admin/alumni';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ alumni: AlumniStory }>(res);
  return data.alumni;
}

export async function deleteAdminAlumni(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/alumni/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminScholarship(
  input: Omit<ScholarshipItem, 'id'>,
  editingId?: string,
): Promise<ScholarshipItem> {
  const url = editingId
    ? `/api/admin/scholarships/${encodeURIComponent(editingId)}`
    : '/api/admin/scholarships';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ scholarship: ScholarshipItem }>(res);
  return data.scholarship;
}

export async function deleteAdminScholarship(id: string): Promise<void> {
  const res = await authFetch(
    `/api/admin/scholarships/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function saveAdminSettings(
  payload: FacultySettingsPayload,
): Promise<FacultySettingsPayload> {
  const res = await authFetch('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  const data = await parseJsonResponse<{ settings: FacultySettingsPayload }>(res);
  return data.settings;
}

export async function addAuthorizedAdmin(input: {
  email: string;
  displayName: string;
  role: UserRole;
  password?: string;
}): Promise<AdminUserRecord> {
  const res = await authFetch('/api/admin/admins', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ admin: AdminUserRecord }>(res);
  return data.admin;
}

export async function updateAuthorizedAdminRole(
  id: number,
  role: UserRole,
): Promise<AdminUserRecord> {
  const res = await authFetch(`/api/admin/admins/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
  const data = await parseJsonResponse<{ admin: AdminUserRecord }>(res);
  return data.admin;
}

export async function updateAuthorizedAdminPassword(
  id: number,
  password: string,
  confirmPassword: string,
): Promise<AdminUserRecord> {
  const res = await authFetch(`/api/admin/admins/${id}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ password, confirmPassword }),
  });
  const data = await parseJsonResponse<{ admin: AdminUserRecord }>(res);
  return data.admin;
}

export async function deleteAuthorizedAdmin(id: number): Promise<void> {
  const res = await authFetch(`/api/admin/admins/${id}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

export async function pruneAdminLogs(): Promise<{ deletedCount: number; retentionDays: number }> {
  const res = await authFetch('/api/admin/logs/prune', {
    method: 'POST',
  });
  return parseJsonResponse<{ deletedCount: number; retentionDays: number }>(res);
}

// # Catat 1 unduhan baru PDF Kalender Akademik ke database
export async function recordCalendarPdfDownload(): Promise<{ count: number }> {
  const res = await fetch('/api/calendar/download', { method: 'POST' });
  return parseJsonResponse<{ count: number }>(res);
}

// # Minta terjemahan otomatis (dengan cache PostgreSQL di server)
export async function requestAutoTranslate(
  texts: string[],
  targetLang: 'en' = 'en',
): Promise<Record<string, string>> {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, targetLang }),
  });
  const data = await parseJsonResponse<{ translations: Record<string, string> }>(res);
  return data.translations ?? {};
}

// # CRUD Galeri Kampus (Admin)
export async function saveAdminGalleryItem(
  input: Omit<GalleryItem, 'id'>,
  editingId?: string,
): Promise<GalleryItem> {
  const url = editingId
    ? `/api/admin/gallery/${encodeURIComponent(editingId)}`
    : '/api/admin/gallery';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ item: GalleryItem }>(res);
  return data.item;
}

export async function deleteAdminGalleryItem(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}

// # CRUD Penelitian & Publikasi Ilmiah (Admin)
export async function saveAdminResearchItem(
  input: Omit<ResearchItem, 'id'>,
  editingId?: string,
): Promise<ResearchItem> {
  const url = editingId
    ? `/api/admin/research/${encodeURIComponent(editingId)}`
    : '/api/admin/research';
  const res = await authFetch(url, {
    method: editingId ? 'PUT' : 'POST',
    body: JSON.stringify(input),
  });
  const data = await parseJsonResponse<{ item: ResearchItem }>(res);
  return data.item;
}

export async function deleteAdminResearchItem(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/research/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await parseJsonResponse<{ success: boolean }>(res);
}
