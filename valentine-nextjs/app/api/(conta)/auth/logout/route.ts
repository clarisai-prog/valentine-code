import { withApi, jsonOk } from '@/lib/apiHandler'
import { supabaseServer } from '@/lib/supabase/server'

export const runtime = 'nodejs'

export const POST = withApi('auth.logout', async (_req, { log }) => {
  const supabase = await supabaseServer()
  // signOut() limpa os cookies httpOnly do Supabase via cookies.setAll do servidor.
  await supabase.auth.signOut()
  log.info('logout_ok')
  return jsonOk()
})
