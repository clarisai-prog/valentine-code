import { supabaseAdmin } from '@/lib/supabase/admin'

export async function logAdminAction(
  adminId: string,
  action: string,
  targetTable: string | null,
  targetId: string | null,
  details?: Record<string, unknown>
) {
  const db = supabaseAdmin()
  await db.from('admin_action_logs').insert({
    admin_id: adminId,
    action,
    target_table: targetTable,
    target_id: targetId,
    details: details ?? {},
  })
}
