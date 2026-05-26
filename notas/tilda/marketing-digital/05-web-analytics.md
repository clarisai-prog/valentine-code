# Lição 5 — Web Analytics
> Fonte: `tilda.education/en/courses/marketing/web-analytics/`

## Definição

Web Analytics = processo de rastreamento e compreensão de dados da presença online baseado em framework lógico.

**Princípio central:** Focar apenas nas métricas com impacto direto nos resultados desejados — não medir por medir.

## Terminologia Essencial

| Termo | Definição |
|-------|-----------|
| **Usuários/Visitantes** | Indivíduos únicos identificados por dispositivo. GA4 unifica sessões multiplataforma |
| **Sessões** | Interações do usuário durante um período. Expiram após 30min de inatividade, clique em ad ou mudança de data |
| **Pageviews** | Total de páginas visualizadas por visitante |
| **Bounce Rate** | % de sessões com apenas uma visualização e sem conversão |
| **Engaged Sessions** | Sessões de >10s, com 2+ pageviews ou evento de conversão |
| **Conversion Rate** | % de visitantes que completam a ação-alvo. Cálculo: 70/1000 = 7% |

## Fontes de Tráfego

| Fonte | Descrição |
|-------|-----------|
| Organic Search | Buscas não pagas |
| Paid Search | Anúncios PPC |
| Display | Google Display Network |
| Social Media | Redes sociais |
| Referral | Afiliados e parceiros |
| Email | Campanhas de email |
| Direct | URL digitada diretamente |

## Google Analytics 4 — Recursos

| Recurso | Função |
|---------|--------|
| Gerenciamento de acesso | Controle de permissões por usuário |
| Relatórios de funil | Visualizar onde usuários abandonam |
| Segment Builder | Criar públicos customizados |
| Rastreamento de conversão | Automático por padrão |
| Debug Mode | Corrigir tags antes de publicar |
| A/B Testing integrado | Testar variações diretamente |
| User ID | Identificar usuário multiplataforma |
| Integração Google Ads | Dados de anúncios no GA4 |
| Análise Preditiva | Prever comportamento futuro |
| Exportação BigQuery | Análise de dados brutos em escala |

## Abordagem Prática

Para eventos que não são conversões (ex: engajamento em artigos sem CTA), inserir scripts customizados:

**Exemplo:** Rastrear usuários que ficam 15+ segundos em páginas de alto bounce rate — prova que leram o conteúdo mesmo sem clicar.

```javascript
// Lógica: marcar como "engaged" após 15s na página
setTimeout(() => {
  gtag('event', 'engaged_read', {
    'event_category': 'content',
    'event_label': document.title
  })
}, 15000)
```

---
← [SEO](04-seo.md) | Próxima → [Social Media](06-social-media.md)
