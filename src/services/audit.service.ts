import { execute } from '@/lib/db';

export const AuditService = {
  async log(userId: number, action: string, entityType: string, entityId: number, metadata: string | null = null) {
    const sql = `
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
      VALUES (?, ?, ?, ?, ?)
    `;
    return await execute(sql, [userId, action, entityType, entityId, metadata]);
  }
};
