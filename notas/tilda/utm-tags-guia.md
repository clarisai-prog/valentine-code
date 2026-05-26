# UTM Tags — Guia Completo
> Fonte: `tilda.education/en/articles-utm-tags`  
> Como usar tags UTM para rastrear campanhas de marketing com precisão.

---

## O que são UTM Tags

"Snippets de código anexados a URLs que coletam informações detalhadas sobre cada fonte de tráfego."

**Origem histórica:** Criado pela Urchin Software, adquirida pelo Google em 2005. UTM = Urchin Tracking Module.

---

## Ferramentas para Criar Links UTM

| Ferramenta | URL |
|-----------|-----|
| Tilda Campaign URL Builder | `tilda.cc/utm/` |
| Google Campaign URL Builder | `ga-dev-tools.appspot.com/campaign-url-builder/` |
| Extensão Chrome Google Analytics | Chrome Web Store |

**Processo:** URL → Fonte → Parâmetros obrigatórios → Parâmetros opcionais → Copiar link gerado.

---

## Parâmetros Obrigatórios

### `utm_source`
Identifica a origem do tráfego.

| Valor | Origem |
|-------|--------|
| `google` | Pesquisa Google |
| `facebook` | Facebook Ads |
| `instagram` | Instagram |
| `newsletter` | Newsletter própria |
| `twitter` | Twitter/X |

---

### `utm_medium`
Especifica o canal de entrega.

| Valor | Canal |
|-------|-------|
| `cpc` | Pesquisa paga (custo por clique) |
| `display` | Display / banners |
| `social_cpc` | Anúncios em redes sociais |
| `email` | Email marketing |
| `organic` | Busca orgânica |
| `referral` | Referência / afiliado |

---

### `utm_campaign`
Identifica a campanha específica. Valores livres — escolher nomes consistentes.

**Exemplos:** `black-friday-2025`, `lancamento-amori`, `retargeting-abandono`

---

## Parâmetros Opcionais

### `utm_term`
Captura palavras-chave de campanhas pagas.

**Uso:** Identificar quais queries geram conversões vs. apenas cliques.

---

### `utm_content`
Diferencia variantes de anúncios — útil em A/B testing de criativos.

**Exemplos:**
- `zero_block240×60` — banner horizontal
- `zero_block_text` — anúncio em texto
- `cta-azul` vs. `cta-verde` — teste de botão

---

## Boas Práticas

1. **Preencher sempre** os 3 parâmetros obrigatórios
2. **Case-sensitive** — definir padrão (recomendado: tudo lowercase)
3. **Underscores em vez de espaços:** `black_friday` não `black friday`
4. **UTF-8:** Verificar encoding do site para evitar caracteres quebrados
5. **Consistência:** Usar mesmos valores para a mesma fonte/canal em todas as campanhas

---

## Como Analisar no Google Analytics 4

**Caminho:** Reports → Acquisition → Traffic Acquisition / User Acquisition

**Dimensões secundárias a adicionar:**
- `utm_campaign`
- `utm_source`
- `utm_medium`

**Para `utm_term` e `utm_content`:**  
Admin → Custom Definitions → criar dimensão personalizada

---

## Variáveis Dinâmicas (Google Ads)

Elementos que mudam automaticamente — não precisam ser preenchidos manualmente.

| Parâmetro | Substituído por |
|-----------|----------------|
| `{keyword}` | Palavra-chave que acionou o anúncio |
| `{creative}` | ID do criativo/anúncio |
| `{network}` | Origem (g=Google / s=Search partner / d=Display) |
| `{matchtype}` | Tipo de correspondência (e=exato / p=frase / b=amplo) |
| `{adposition}` | Posição na página (ex: `1t2` = página 1, topo, posição 2) |
| `{device}` | Dispositivo (m=mobile / t=tablet / c=computador) |

**Uso típico:** Inserir em `utm_content` para identificar qual anúncio específico gerou o clique.

---

## Conceito: Assisted Conversion

Conta conversões que passaram por múltiplos pontos de contato antes da ação final. Revela a eficiência de canais que "parecem" não converter mas contribuem na jornada.

**Exemplo:**
```
Usuário clica em anúncio (utm_source=facebook) → navega → sai
→ 3 dias depois busca orgânica → converte

O Facebook recebe crédito de "assisted conversion"
mesmo sem ser o último clique.
```

---

## Quando Usar UTM Tags

| Situação | Usar? |
|----------|-------|
| Campanhas Google Ads | ✅ Sempre |
| Anúncios em redes sociais | ✅ Sempre |
| Email marketing / newsletters | ✅ Sempre |
| Links em bio de Instagram | ✅ Sim |
| Links orgânicos (posts comuns) | ⚠️ Opcional |
| Links internos do site | ❌ Não — polui os dados |

---

*Fonte: tilda.education/en/articles-utm-tags — mapeado em 23/05/2026*
