'use client'

import { useState } from 'react'
import SectionTitle from '@/components/ui/SectionTitle'

const FAQS = [
  {
    q: 'Preciso saber escrever bem para criar uma carta?',
    a: 'Não. Ori te ajuda. Você responde algumas perguntas simples — o que ama nessa pessoa, um momento especial, como ela mudou sua vida — e Ori transforma suas palavras em uma carta bonita e editável. O resultado final sempre tem a sua voz.',
  },
  {
    q: 'A pessoa que vai receber precisa instalar algum app?',
    a: 'Não. A experiência abre direto no navegador do celular. Basta clicar no link e inserir o código. Funciona em qualquer celular.',
  },
  {
    q: 'Como funciona o QR Code?',
    a: 'Após a criação, você recebe um QR Code pronto para imprimir ou enviar. Você pode colocar em um envelope, esconder em um presente físico ou mandar pelo WhatsApp. Quando ela escanear, vai direto para a experiência.',
  },
  {
    q: 'A pessoa amada pode acessar quantas vezes quiser?',
    a: 'Sim. Ela pode abrir e rever a experiência quantas vezes quiser, durante o período de validade do plano escolhido (3 meses, 6 meses ou 1 ano).',
  },
  {
    q: 'Posso editar o presente depois de criar?',
    a: 'Sim, desde que o destinatário ainda não tenha acessado. Depois do primeiro acesso, o presente fica bloqueado para edição.',
  },
  {
    q: 'O que é o código de proteção?',
    a: 'É um código alfanumérico gerado automaticamente após o pagamento. O destinatário precisa do link e do código para acessar. Isso garante que ninguém acessa por acidente — só quem você quiser.',
  },
  {
    q: 'E se eu quiser para um pedido de namoro?',
    a: 'Funciona perfeitamente. O produto tem opção específica para "pedido de namoro". Você conta a história de vocês até agora, e a experiência culmina na Proposta Sim/Não (plano Amor Eterno).',
  },
  {
    q: 'Quanto tempo leva para criar?',
    a: 'Em média 10 a 15 minutos. Você responde as perguntas no seu ritmo. O rascunho fica salvo automaticamente — você pode pausar e voltar depois.',
  },
  {
    q: 'O pagamento é seguro?',
    a: 'Sim. Usamos o PagBank, com Pix (aprovação imediata) e Cartão de crédito. Após o pagamento, seu link e código ficam disponíveis em menos de 1 minuto.',
  },
  {
    q: 'E se eu não gostar do resultado?',
    a: 'Entre em contato pelo WhatsApp dentro de 7 dias e a gente resolve. Satisfação garantida.',
  },
]

export default function FAQSection() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section className="py-section px-6 md:px-12" id="faq">
      <div className="max-w-3xl mx-auto">
        <SectionTitle
          title="Perguntas frequentes"
          subtitle="Tudo que você precisa saber antes de criar."
          decorator="stars"
          className="mb-16"
        />

        <div className="space-y-2">
          {FAQS.map((faq, i) => (
            <div
              key={i}
              className="rounded-xl overflow-hidden border border-white/8 bg-glass-low"
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left text-white/90 hover:text-white transition-colors"
                aria-expanded={open === i}
              >
                <span className="font-body text-sm md:text-base font-medium pr-4">{faq.q}</span>
                <span
                  className="shrink-0 text-primary text-lg transition-transform duration-300"
                  style={{ transform: open === i ? 'rotate(45deg)' : 'none' }}
                >
                  +
                </span>
              </button>
              {open === i && (
                <div className="px-6 pb-5">
                  <p className="font-body text-white/60 text-sm leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl p-8 text-center border border-white/8 bg-glass-low"
        >
          <p className="text-white/80 font-body font-medium mb-2">Ainda tem dúvidas?</p>
          <p className="text-white/50 font-body text-sm mb-5">Fala com a gente pelo WhatsApp. Respondemos rápido.</p>
          <a
            href="https://wa.me/5577998155772"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-body font-semibold text-white transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #25D366, #128C7E)' }}
          >
            <span>💬</span> Falar no WhatsApp →
          </a>
        </div>
      </div>
    </section>
  )
}
