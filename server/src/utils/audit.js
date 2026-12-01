import { AuditLog } from '../models/AuditLog.js';
import { getClientIpHash } from './security.js';

export async function recordAudit({
  adminId = null,
  adminEmail = 'system',
  action,
  resource,
  resourceId = '',
  metadata = {},
  req = null,
}) {
  try {
    await AuditLog.create({
      adminId,
      adminEmail,
      action,
      resource,
      resourceId: String(resourceId || ''),
      metadata,
      ipHash: req ? getClientIpHash(req) : '',
      timestamp: new Date(),
    });
  } catch (err) {
    console.error('[MatitanNova Audit] Failed recording log:', err.message);
  }
}
