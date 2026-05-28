import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Termos de Serviço',
  description: 'Termos e condições de uso da plataforma Espaço AmOri.',
}

const LAST_UPDATED = '20 de maio de 2026'
const CONTACT_EMAIL = 'privacidade@espacoamori.com.br'

export default function TermsPage() {
  return (
    <main className="min-h-screen pb-24 px-4 pt-12 max-w-2xl mx-auto">
      <div className="glass rounded-2xl p-8">
        <p className="text-pink-400 text-xs uppercase tracking-widest mb-2">Legal</p>
        <h1 className="text-3xl font-bold text-white mb-2">Termos de Serviço</h1>
        <p className="text-white/40 text-sm mb-10">Última atualização: {LAST_UPDATED}</p>

        <div className="flex flex-col gap-8 text-white/80 text-sm leading-relaxed">

          <section>
            <h2 className="text-white font-semibold text-base mb-3">1. Aceitação dos Termos</h2>
            <p>
              Ao criar uma conta ou utilizar o Espaço AmOri, você concorda com estes Termos de Serviço
              e com nossa{' '}
              <Link href="/privacy" className="text-pink-300 hover:underline">Política de Privacidade</Link>.
              Se não concordar, não utilize o serviço.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">2. O Serviço</h2>
            <p>
              O Espaço AmOri é uma plataforma SaaS que permite criar presentes digitais personalizados
              guiados pelo Ori — cartas, galerias de fotos, playlists, linha do tempo, jogo temático e
              muito mais — para compartilhar com quem você ama.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">3. Elegibilidade</h2>
            <ul className="list-disc list-inside flex flex-col gap-1">
              <li>Você deve ter pelo menos 18 anos para criar uma conta</li>
              <li>Você deve fornecer informações verídicas no cadastro</li>
              <li>Uma conta por pessoa (contas duplicadas podem ser removidas)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">4. Conteúdo do Usuário</h2>
            <p className="mb-2">
              Você é responsável por todo o conteúdo que enviar (fotos, textos, músicas). Ao enviar,
              você declara que:
            </p>
            <ul className="list-disc list-inside flex flex-col gap-1">
              <li>Possui os direitos necessários sobre o conteúdo</li>
              <li>O conteúdo não viola direitos de terceiros</li>
              <li>O conteúdo não é ilegal, ofensivo ou prejudicial</li>
            </ul>
            <p className="mt-3">
              Nos reservamos o direito de remover conteúdo que viole estes termos, sem aviso prévio.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">5. Planos e Pagamentos</h2>
            <ul className="list-disc list-inside flex flex-col gap-1">
              <li>O plano gratuito permite criar até 1 experiência</li>
              <li>Planos pagos são cobrados conforme descrito na página de preços</li>
              <li>Pagamentos são processados pelo Mercado Pago e não são reembolsáveis, salvo obrigação legal</li>
              <li>Em caso de cancelamento, o acesso é mantido até o fim do período contratado</li>
            </ul>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">6. Limitação de Responsabilidade</h2>
            <p>
              O serviço é fornecido &quot;como está&quot;. Não garantimos disponibilidade ininterrupta.
              Nossa responsabilidade máxima é limitada ao valor pago nos últimos 3 meses.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">7. Rescisão</h2>
            <p>
              Você pode encerrar sua conta a qualquer momento pelo dashboard. Podemos suspender ou
              encerrar contas que violem estes termos.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">8. Legislação Aplicável</h2>
            <p>
              Estes termos são regidos pelas leis brasileiras. Fica eleito o foro da comarca de São
              Paulo/SP para dirimir quaisquer controvérsias.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">9. Contato</h2>
            <p>
              Dúvidas sobre estes termos:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-pink-300 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex gap-4 text-sm">
          <Link href="/privacy" className="text-pink-300 hover:underline">Política de Privacidade</Link>
          <Link href="/" className="text-white/40 hover:text-white/70">Voltar ao início</Link>
        </div>
      </div>
    </main>
  )
}
