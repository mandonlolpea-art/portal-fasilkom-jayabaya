// # Route handler terpadu seluruh endpoint /api/admin/* dengan otorisasi peran ketat (dashboard/admin/master)
import {
  deleteAdminRecordById,
  deleteAlumniRecord,
  deleteAnnouncementRecord,
  deleteArticleRecord,
  deleteCalendarEventRecord,
  deleteGalleryItemRecord,
  deleteLecturerRecord,
  deleteMeetingRecord,
  deleteResearchItemRecord,
  deleteScholarshipRecord,
  deleteWorkProgramRecord,
  getAdminDashboardData,
  getMasterCredentialState,
  pruneExpiredLogsRecord,
  saveFacultySettingsRecord,
  updateAdminPasswordById,
  updateAdminRoleById,
  updateMasterCredentialAuthenticated,
  upsertAlumniRecord,
  upsertAnnouncementRecord,
  upsertArticleRecord,
  upsertAuthorizedAdmin,
  upsertCalendarEventRecord,
  upsertGalleryItemRecord,
  upsertLecturerRecord,
  upsertMeetingRecord,
  upsertResearchItemRecord,
  upsertScholarshipRecord,
  upsertWorkProgramRecord,
} from '@/db/portalRepo.ts';
import {
  authorizeRequest,
  handleNextApiError,
  isMasterCaller,
  jsonNoStore,
  readJsonBodyWithLimit,
} from '@/lib/nextApiAuth.ts';
import {
  computePasswordVersion,
  hashPasswordScrypt,
  parseMasterCredentialInput,
  signMasterSessionToken,
} from '@/utils/masterAuth.ts';
import {
  parseAdminInvitePayload,
  parseAdminPasswordResetPayload,
  parseAlumniPayload,
  parseAnnouncementPayload,
  parseArticlePayload,
  parseCalendarEventPayload,
  parseFacultySettingsPayload,
  parseGalleryPayload,
  parseLecturerPayload,
  parseMeetingAgendaPayload,
  parseResearchPayload,
  parseScholarshipPayload,
  parseWorkProgramPayload,
} from '@/utils/serverValidation.ts';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ segments?: string[] }> };

async function getSegments(context: RouteContext): Promise<string[]> {
  const resolved = await context.params;
  return resolved.segments ?? [];
}

export async function GET(req: Request, context: RouteContext) {
  const seg = await getSegments(context);

  if (seg.length === 1 && seg[0] === 'master-info') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    try {
      const state = await getMasterCredentialState();
      return jsonNoStore({
        configured: state.configured,
        source: state.source,
        email: state.email,
        canManagePassword: state.source !== 'env',
      });
    } catch (error) {
      return handleNextApiError(error, 'Gagal memuat informasi Akun Master.');
    }
  }

  if (seg.length === 1 && seg[0] === 'dashboard') {
    const auth = await authorizeRequest(req, 'dashboard');
    if (!auth.ok) return auth.response;
    try {
      const isMasterAccount = await isMasterCaller(auth.ctx);
      const data = await getAdminDashboardData(auth.ctx.adminUser, { isMasterAccount });
      return jsonNoStore(data);
    } catch (error) {
      return handleNextApiError(error, 'Gagal memuat dasbor admin.');
    }
  }

  return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
}

export async function POST(req: Request, context: RouteContext) {
  const seg = await getSegments(context);
  const pathKey = seg.join('/');

  if (pathKey === 'logs/prune') {
    const auth = await authorizeRequest(req, 'admin');
    if (!auth.ok) return auth.response;
    try {
      const result = await pruneExpiredLogsRecord(auth.ctx.adminUser);
      return jsonNoStore(result);
    } catch (error) {
      return handleNextApiError(error, 'Gagal membersihkan catatan aktivitas lama.');
    }
  }

  if (pathKey === 'admins') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    const bodyResult = await readJsonBodyWithLimit(req);
    if (!bodyResult.ok) return bodyResult.response;
    const parsed = parseAdminInvitePayload(bodyResult.data);
    if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
    try {
      const passwordHash = parsed.data.password
        ? hashPasswordScrypt(parsed.data.password)
        : undefined;
      const admin = await upsertAuthorizedAdmin(auth.ctx.adminUser, {
        email: parsed.data.email,
        displayName: parsed.data.displayName,
        role: parsed.data.role,
        passwordHash,
      });
      return jsonNoStore({ admin }, { status: 201 });
    } catch (error) {
      return handleNextApiError(error, 'Gagal menambahkan akun admin.');
    }
  }

  // Seluruh endpoint tambah konten membutuhkan hak admin
  const auth = await authorizeRequest(req, 'admin');
  if (!auth.ok) return auth.response;
  const bodyResult = await readJsonBodyWithLimit(req);
  if (!bodyResult.ok) return bodyResult.response;
  const body = bodyResult.data;

  try {
    switch (pathKey) {
      case 'articles': {
        const parsed = parseArticlePayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const article = await upsertArticleRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ article }, { status: 201 });
      }
      case 'announcements': {
        const parsed = parseAnnouncementPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const announcement = await upsertAnnouncementRecord(auth.ctx.adminUser, {
          ...parsed.data,
          targetSlug: parsed.data.targetSlug ?? undefined,
          targetView: parsed.data.targetView ?? undefined,
        });
        return jsonNoStore({ announcement }, { status: 201 });
      }
      case 'calendar/events': {
        const parsed = parseCalendarEventPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const event = await upsertCalendarEventRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ event }, { status: 201 });
      }
      case 'work-programs': {
        const parsed = parseWorkProgramPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const workProgram = await upsertWorkProgramRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ workProgram }, { status: 201 });
      }
      case 'meetings': {
        const parsed = parseMeetingAgendaPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const meeting = await upsertMeetingRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ meeting }, { status: 201 });
      }
      case 'lecturers': {
        const parsed = parseLecturerPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const lecturer = await upsertLecturerRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ lecturer }, { status: 201 });
      }
      case 'alumni': {
        const parsed = parseAlumniPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const alumni = await upsertAlumniRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ alumni }, { status: 201 });
      }
      case 'scholarships': {
        const parsed = parseScholarshipPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const scholarship = await upsertScholarshipRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ scholarship }, { status: 201 });
      }
      case 'gallery': {
        const parsed = parseGalleryPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const item = await upsertGalleryItemRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ item }, { status: 201 });
      }
      case 'research': {
        const parsed = parseResearchPayload(body);
        if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
        const item = await upsertResearchItemRecord(auth.ctx.adminUser, parsed.data);
        return jsonNoStore({ item }, { status: 201 });
      }
      default:
        return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
    }
  } catch (error) {
    return handleNextApiError(error, 'Gagal menyimpan data baru.');
  }
}

export async function PUT(req: Request, context: RouteContext) {
  const seg = await getSegments(context);
  const pathKey = seg.join('/');

  if (pathKey === 'master-credential') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    const bodyResult = await readJsonBodyWithLimit(req);
    if (!bodyResult.ok) return bodyResult.response;
    const parsed = parseMasterCredentialInput(bodyResult.data, { requireConfirm: true });
    if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
    try {
      const passwordHash = hashPasswordScrypt(parsed.data.password);
      const updated = await updateMasterCredentialAuthenticated(auth.ctx.adminUser, {
        email: parsed.data.email,
        passwordHash,
      });
      const signed = signMasterSessionToken({
        email: updated.email,
        displayName: 'Master Administrator FIK',
        pwdVer: computePasswordVersion(passwordHash),
      });
      return jsonNoStore({
        email: updated.email,
        token: auth.ctx.masterSession ? signed.token : undefined,
      });
    } catch (error) {
      return handleNextApiError(error, 'Gagal memperbarui kredensial Akun Master.');
    }
  }

  const auth = await authorizeRequest(req, 'admin');
  if (!auth.ok) return auth.response;
  const bodyResult = await readJsonBodyWithLimit(req);
  if (!bodyResult.ok) return bodyResult.response;
  const body = bodyResult.data;

  try {
    if (pathKey === 'settings') {
      const parsed = parseFacultySettingsPayload(body);
      if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
      const settings = await saveFacultySettingsRecord(auth.ctx.adminUser, parsed.data);
      return jsonNoStore({ settings });
    }

    if (seg.length === 3 && seg[0] === 'calendar' && seg[1] === 'events') {
      const parsed = parseCalendarEventPayload(body);
      if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
      const event = await upsertCalendarEventRecord(auth.ctx.adminUser, parsed.data, seg[2]);
      return jsonNoStore({ event });
    }

    if (seg.length === 2) {
      const [resource, id] = seg;
      switch (resource) {
        case 'articles': {
          const parsed = parseArticlePayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const article = await upsertArticleRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ article });
        }
        case 'announcements': {
          const parsed = parseAnnouncementPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const announcement = await upsertAnnouncementRecord(
            auth.ctx.adminUser,
            {
              ...parsed.data,
              targetSlug: parsed.data.targetSlug ?? undefined,
              targetView: parsed.data.targetView ?? undefined,
            },
            id,
          );
          return jsonNoStore({ announcement });
        }
        case 'work-programs': {
          const parsed = parseWorkProgramPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const workProgram = await upsertWorkProgramRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ workProgram });
        }
        case 'meetings': {
          const parsed = parseMeetingAgendaPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const meeting = await upsertMeetingRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ meeting });
        }
        case 'lecturers': {
          const parsed = parseLecturerPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const lecturer = await upsertLecturerRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ lecturer });
        }
        case 'alumni': {
          const parsed = parseAlumniPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const alumni = await upsertAlumniRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ alumni });
        }
        case 'scholarships': {
          const parsed = parseScholarshipPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const scholarship = await upsertScholarshipRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ scholarship });
        }
        case 'gallery': {
          const parsed = parseGalleryPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const item = await upsertGalleryItemRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ item });
        }
        case 'research': {
          const parsed = parseResearchPayload(body);
          if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
          const item = await upsertResearchItemRecord(auth.ctx.adminUser, parsed.data, id);
          return jsonNoStore({ item });
        }
      }
    }

    return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
  } catch (error) {
    return handleNextApiError(error, 'Gagal memperbarui data.');
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  const seg = await getSegments(context);

  // PATCH /api/admin/admins/:id/password
  if (seg.length === 3 && seg[0] === 'admins' && seg[2] === 'password') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    const targetId = Number(seg[1]);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return jsonNoStore({ error: 'ID akun admin tidak valid.' }, { status: 400 });
    }
    const bodyResult = await readJsonBodyWithLimit(req);
    if (!bodyResult.ok) return bodyResult.response;
    const parsed = parseAdminPasswordResetPayload(bodyResult.data);
    if (!parsed.ok) return jsonNoStore({ error: parsed.error }, { status: 400 });
    try {
      const passwordHash = hashPasswordScrypt(parsed.data.password);
      const admin = await updateAdminPasswordById(auth.ctx.adminUser, targetId, passwordHash);
      if (!admin) {
        return jsonNoStore({ error: 'Akun pengguna tidak ditemukan.' }, { status: 404 });
      }
      return jsonNoStore({ admin });
    } catch (error) {
      return handleNextApiError(error, 'Gagal memperbarui kata sandi admin.');
    }
  }

  // PATCH /api/admin/admins/:id
  if (seg.length === 2 && seg[0] === 'admins') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    const targetId = Number(seg[1]);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return jsonNoStore({ error: 'ID akun admin tidak valid.' }, { status: 400 });
    }
    const bodyResult = await readJsonBodyWithLimit(req);
    if (!bodyResult.ok) return bodyResult.response;
    const rawRole = (bodyResult.data as { role?: unknown })?.role;
    if (rawRole !== 'admin' && rawRole !== 'viewer') {
      return jsonNoStore(
        { error: 'Peran akses harus berupa "admin" atau "viewer".' },
        { status: 400 },
      );
    }
    try {
      const admin = await updateAdminRoleById(auth.ctx.adminUser, targetId, rawRole);
      if (!admin) {
        return jsonNoStore({ error: 'Akun pengguna tidak ditemukan.' }, { status: 404 });
      }
      return jsonNoStore({ admin });
    } catch (error) {
      return handleNextApiError(error, 'Gagal mengubah peran admin.');
    }
  }

  return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
}

export async function DELETE(req: Request, context: RouteContext) {
  const seg = await getSegments(context);

  // DELETE /api/admin/admins/:id
  if (seg.length === 2 && seg[0] === 'admins') {
    const auth = await authorizeRequest(req, 'master');
    if (!auth.ok) return auth.response;
    const targetId = Number(seg[1]);
    if (!Number.isInteger(targetId) || targetId <= 0) {
      return jsonNoStore({ error: 'ID akun admin tidak valid.' }, { status: 400 });
    }
    try {
      const deleted = await deleteAdminRecordById(auth.ctx.adminUser, targetId);
      if (!deleted) {
        return jsonNoStore({ error: 'Akun pengguna tidak ditemukan.' }, { status: 404 });
      }
      return jsonNoStore({ success: true });
    } catch (error) {
      return handleNextApiError(error, 'Gagal menghapus akses akun.');
    }
  }

  const auth = await authorizeRequest(req, 'admin');
  if (!auth.ok) return auth.response;

  try {
    if (seg.length === 3 && seg[0] === 'calendar' && seg[1] === 'events') {
      const deleted = await deleteCalendarEventRecord(auth.ctx.adminUser, seg[2] || '');
      if (!deleted) {
        return jsonNoStore({ error: 'Jadwal kalender tidak ditemukan.' }, { status: 404 });
      }
      return jsonNoStore({ success: true });
    }

    if (seg.length === 2) {
      const [resource, id] = seg;
      let deleted = false;
      switch (resource) {
        case 'articles':
          deleted = await deleteArticleRecord(auth.ctx.adminUser, id || '');
          break;
        case 'announcements':
          deleted = await deleteAnnouncementRecord(auth.ctx.adminUser, id || '');
          break;
        case 'work-programs':
          deleted = await deleteWorkProgramRecord(auth.ctx.adminUser, id || '');
          break;
        case 'meetings':
          deleted = await deleteMeetingRecord(auth.ctx.adminUser, id || '');
          break;
        case 'lecturers':
          deleted = await deleteLecturerRecord(auth.ctx.adminUser, id || '');
          break;
        case 'alumni':
          deleted = await deleteAlumniRecord(auth.ctx.adminUser, id || '');
          break;
        case 'scholarships':
          deleted = await deleteScholarshipRecord(auth.ctx.adminUser, id || '');
          break;
        case 'gallery':
          deleted = await deleteGalleryItemRecord(auth.ctx.adminUser, id || '');
          break;
        case 'research':
          deleted = await deleteResearchItemRecord(auth.ctx.adminUser, id || '');
          break;
        default:
          return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
      }
      if (!deleted) {
        return jsonNoStore({ error: 'Data tidak ditemukan.' }, { status: 404 });
      }
      return jsonNoStore({ success: true });
    }

    return jsonNoStore({ error: 'Endpoint API tidak ditemukan.' }, { status: 404 });
  } catch (error) {
    return handleNextApiError(error, 'Gagal menghapus data.');
  }
}
