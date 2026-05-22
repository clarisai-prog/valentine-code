import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como o Espaço AmOri coleta, usa e protege seus dados pessoais, em conformidade com a LGPD.',
}

const LAST_UPDATED = '20 de maio de 2026'
const CONTACT_EMAIL = 'privacidade@espacoamori.com.br'
const COMPANY = 'Espaço AmOri'

export default function PrivacyPage() {
  return (
    <main className="min-h-screen pb-24 px-4 pt-12 max-w-2xl mx-auto">
      <div className="glass rounded-2xl p-8">
        <p className="text-pink-400 text-xs uppercase tracking-widest mb-2">Legal</p>
        <h1 className="text-3xl font-bold text-white mb-2">Política de Privacidade</h1>
        <p className="text-white/40 text-sm mb-10">Última atualização: {LAST_UPDATED}</p>

        <div className="flex flex-col gap-8 text-white/80 text-sm leading-relaxed">

          <section>
            <h2 className="text-white font-semibold text-base mb-3">1. Quem somos</h2>
            <p>
              O <strong className="text-white">{COMPANY}</strong> é uma plataforma que permite criar
              experiências românticas digitais personalizadas. Somos o controlador dos seus dados
              pessoais conforme definido pela Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </p>
            <p className="mt-2">
              Contato de privacidade:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-pink-300 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">2. Dados que coletamos</h2>
            <div className="flex flex-col gap-3">
              {[
                {
                  categoria: 'Dados de conta',
                  dados: 'Endereço de e-mail, senha (armazenada com hash seguro)',
                  finalidade: 'Criação e autenticação de conta',
                  base: 'Execução de contrato (Art. 7º, V, LGPD)',
                },
                {
                  categoria: 'Dados da experiência',
                  dados: 'Nomes do casal, data e cidade do relacionamento, fotos, músicas, textos de cartas',
                  finalidade: 'Gerar a experiência personalizada para o destinatário',
                  base: 'Consentimento explícito (Art. 7º, I, LGPD)',
                },
                {
                  categoria: 'Dados de uso',
                  dados: 'Endereço IP (para limite de requisições), evento de abertura da página, tempo de uso',
                  finalidade: 'Segurança, prevenção a abusos e métricas agregadas',
                  base: 'Legítimo interesse (Art. 7º, IX, LGPD)',
                },
                {
                  categoria: 'Dados de pagamento',
                  dados: 'CPF (para emissão de cobrança via PagBank), identificador de assinatura',
                  finalidade: 'Processar pagamentos e emitir recibos',
                  base: 'Execução de contrato (Art. 7º, V, LGPD)',
                },
              ].map((row) => (
                <div key={row.categoria} className="bg-white/5 rounded-xl p-4">
                  <p className="text-white font-medium mb-1">{row.categoria}</p>
                  <p><span className="text-white/40">Dados: </span>{row.dados}</p>
                  <p><span className="text-white/40">Finalidade: </span>{row.finalidade}</p>
                  <p><span className="text-white/40">Base legal: </span>{row.base}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">3. Como usamos seus dados</h2>
            <ul className="list-disc list-inside flex flex-col gap-1">
              <li>Criar e exibir sua experiência personalizada para o destinatário</li>
              <li>Enviar e-mails transacionais (confirmação de conta, recibos)</li>
              <li>Proteger o serviço contra abusos e fraudes</li>
              <li>Gerar estatísticas agregadas e anônimas sobre o uso da plataforma</li>
            </ul>
            <p className="mt-3">
              <strong className="text-white">Não vendemos, alugamos ou compartilhamos</strong> seus dados
              pessoais com terceiros para fins de marketing.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">4. Com quem compartilhamos</h2>
            <div className="flex flex-col gap-2">
              {[
                { empresa: 'Supabase Inc.', papel: 'Armazenamento de banco de dados e autenticação', pais: 'EUA' },
                { empresa: 'Vercel Inc.', papel: 'Hospedagem e entrega do aplicativo', pais: 'EUA' },
                { empresa: 'PagBank (PagSeguro)', papel: 'Processamento de pagamentos', pais: 'Brasil' },
                { empresa: 'Sentry Inc.', papel: 'Monitoramento de erros (sem dados pessoais)', pais: 'EUA' },
              ].map((p) => (
                <div key={p.empresa} className="flex items-start gap-3 text-sm">
                  <span className="text-pink-400 mt-0.5">▸</span>
                  <span>
                    <strong className="text-white">{p.empresa}</strong> — {p.papel}{' '}
                    <span className="text-white/30">({p.pais})</span>
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-white/50 text-xs">
              Transferências internacionais seguem as salvaguardas exigidas pela LGPD (Art. 33).
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">5. Por quanto tempo guardamos</h2>
            <div className="flex flex-col gap-2">
              {[
                { item: 'Conta e projetos', prazo: 'Enquanto a conta existir + 30 dias após exclusão' },
                { item: 'Eventos de analytics', prazo: '90 dias' },
                { item: 'Logs de sistema (IP, erros)', prazo: '30 dias' },
                { item: 'Dados de pagamento', prazo: '5 anos (obrigação fiscal)' },
              ].map((r) => (
                <div key={r.item} className="flex justify-between gap-4 py-2 border-b border-white/5">
                  <span>{r.item}</span>
                  <span className="text-white/40 text-right">{r.prazo}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">6. Seus direitos (LGPD)</h2>
            <p className="mb-3">
              Você tem os seguintes direitos em relação aos seus dados pessoais:
            </p>
            <ul className="list-disc list-inside flex flex-col gap-1">
              <li><strong className="text-white">Acesso</strong> — saber quais dados temos sobre você</li>
              <li><strong className="text-white">Correção</strong> — corrigir dados incompletos ou desatualizados</li>
              <li><strong className="text-white">Exclusão</strong> — deletar sua conta e todos os dados</li>
              <li><strong className="text-white">Portabilidade</strong> — exportar seus dados em formato JSON</li>
              <li><strong className="text-white">Revogação do consentimento</strong> — a qualquer momento</li>
              <li><strong className="text-white">Oposição</strong> — ao tratamento baseado em legítimo interesse</li>
            </ul>
            <p className="mt-3">
              Para exercer qualquer direito, acesse{' '}
              <strong className="text-white">Configurações da conta</strong> no dashboard ou envie
              e-mail para{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-pink-300 hover:underline">
                {CONTACT_EMAIL}
              </a>
              . Respondemos em até <strong className="text-white">15 dias úteis</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">7. Cookies e rastreamento</h2>
            <p>Utilizamos apenas cookies estritamente necessários para autenticação (sessão segura via httpOnly). Não utilizamos cookies de rastreamento publicitário ou de terceiros sem seu consentimento.</p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">8. Segurança</h2>
            <p>
              Adotamos medidas técnicas e administrativas para proteger seus dados, incluindo:
              criptografia em trânsito (TLS), autenticação via cookies httpOnly, controle de acesso
              por linha (RLS) no banco de dados e monitoramento de erros sem exposição de dados pessoais.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">9. Incidentes de segurança</h2>
            <p>
              Em caso de vazamento de dados que possa gerar risco aos titulares, notificaremos a
              Autoridade Nacional de Proteção de Dados (ANPD) e os usuários afetados dentro do prazo
              legal (72 horas a partir da ciência do incidente).
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">10. Alterações nesta política</h2>
            <p>
              Podemos atualizar esta política. Quando o fizermos, atualizaremos a data no topo e,
              se as mudanças forem relevantes, notificaremos por e-mail ou aviso no dashboard.
            </p>
          </section>

          <section>
            <h2 className="text-white font-semibold text-base mb-3">11. Contato e Encarregado (DPO)</h2>
            <p>
              Nosso canal de privacidade é{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-pink-300 hover:underline">
                {CONTACT_EMAIL}
              </a>
              . Também é possível registrar reclamações junto à{' '}
              <a
                href="https://www.gov.br/anpd"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pink-300 hover:underline"
              >
                ANPD (www.gov.br/anpd)
              </a>
              .
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex gap-4 text-sm">
          <Link href="/terms" className="text-pink-300 hover:underline">Termos de Serviço</Link>
          <Link href="/" className="text-white/40 hover:text-white/70">Voltar ao início</Link>
        </div>
      </div>
    </main>
  )
}
