import { redirect } from 'next/navigation'

// Redireciona para a nova rota /criar
export default function CreateRedirectPage() {
  redirect('/criar')
}
