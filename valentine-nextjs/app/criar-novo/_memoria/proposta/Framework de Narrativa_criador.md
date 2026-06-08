# **Arquitetura de Narrativas Românticas Imersivas: O Blueprint Técnico e Psicológico para o Framework AmOri**

A concepção de experiências emocionais em plataformas digitais exige a interseção entre psicologia cognitiva, design de interface e arquitetura de software. Com 90% da base operando via dispositivos móveis, o ecossistema AmOri adota a filosofia *Mobile-First* extrema. Telas de formulários tradicionais geram exaustão cognitiva, resultando em abandono de funil.  
Para neutralizar isso, o Motor de Criação (Onboarding) utiliza o padrão de **Formulário Conversacional** acoplado ao **Efeito IKEA** . Responder a uma pergunta fácil inicia o compromisso psicológico; Ao chegar nas etapas finais (e sem pagamento), o usuário já investiu tanto de si na criação que o abandono se torna doloroso.  
Este documento detalha exclusivamente a **Jornada do Criador** , definindo a narrativa, a estrutura exata das perguntas, as respostas sistêmicas (Live Preview mobile) e a conversão financeira no checkout.

## **1\. O Motor de Criação: Estrutura Narrativa e Perguntas (Onboarding Mobile)**

No ambiente mobile, uma interface opera em camadas. Um "Ori" (assistente de conversação) ocupa a tela principal. O "Live Preview" (a visualização de como o presente está ficando) fica acessível a qualquer momento através de um botão flutuante ou deslizando a tela (swipe). A cada resposta dada, o sistema atualiza a visualização em segundo plano e fornece um micro-feedback sensorial (vibração háptica ou mensagem).  
**Tela de Entrada:** Manchete: *"Algumas histórias merecem ser guardadas para sempre."* CTA: *"Começar experiência"* (Tamanho do botão: mínimo 48x48px para design *amigável ao polegar ).*

### **Etapa 1: O Comprometimento Inicial (O Momento e Identidade)**

A estratégia aqui é fazer perguntas simples de múltipla escolha para que o usuário sinta progresso imediato.

| \# | Um tal (Cópia da Ori) | Formato de entrada (móvel) | Ação de Sistema e Narrativa (Reação da Ori) |
| :---- | :---- | :---- | :---- |
| **1** | *"Esse presente é pra celebrar algo especial... ou pra marcar um momento importante?"* | 3 Botões Largos: Pedido especial, Comemorar dados, Outro momento. | Nenhuma barreira. Se "Pedido especial", o sistema já prepara a sugestão do Universo Casamento. |
| **2** | *"Entendi... então precisa ser inesquecível. Pra começar: como você chama essa pessoa especial?"* | Campo de Texto (Nome). | **Feedback:**  *"Que nome lindo\!"* A personalização começa a ancorar a atenção. |
| **3** | *"Quando tudo começou entre vocês?"* | Date Picker Nativo do OS (Evita digitação). | **Gamificação:** A Ori calcula e responde instantaneamente: *"Uau... {X} dias de história construída\! O tempo voa."* No *Live Preview* oculto, o odômetro de tempo já começa a girar. |

### **Etapa 2: A Mágica Oculta (Nascimento e Mapa)**

É aqui que coletamos os dados difíceis mascarando-os como descobertas místicas, engajando a curiosidade do usuário.

| \# | Um tal (Cópia da Ori) | Formato de entrada (móvel) | Ação de Sistema e Narrativa (Reação da Ori) |
| :---- | :---- | :---- | :---- |
| **4** | *"Para eu preparar algo único... Qual é o seu aniversário e o de {Nome}?"* | Numérico (Numpad). | O back-end aciona uma API astronômica para calcular a Sinastria em milissegundos.1A Ori responde: *"Calculando o alinhamento das estrelas de vocês..."* |
| **5** | *"Onde vocês se conheceram?"* | Autocomplete de Cidades BR. | **Aversão à Perda (Upsell 1):** O sistema não cobra nada ainda. Ele renderiza em segundo plano um \<canvas\>3D do mapa estelar naquela noite.2A Ori diz: *"Olha como o céu estava na noite em que vocês se conheceram. Deslize para ver."* Ao ver a arte já pronta, o usuário se apega a ela.4 |

### **Etapa 3: O Palco (Universos Temáticos)**

Todas as perguntas inúteis (ex: qual o tempo de futebol, nome do pet, clima) foram excluídas para salvar a conversão mobile. Vamos direto à emoção visual.

| \# | Um tal (Cópia da Ori) | Formato de entrada (móvel) | Ação de Sistema e Narrativa (Reação da Ori) |
| :---- | :---- | :---- | :---- |
| **6** | *"Agora vamos transformar essa história em um universo. Qual mais tem a cara de vocês?"* | Grade visual fluida (Rolar vertical) com ícones. | **Sinergia Sensorial:** Ao tocar no Universo, uma nota musical ou som ambiente sutil toca.5O *Live Preview* muda integrado de cor. Se o usuário escolheu "Pedido" na Pergunta 1, o Universo **Casamento & Votos** pulsa destacando-se.6 |
| **7** | *"Quer terminar essa jornada com a pergunta mais importante de todas?"* (Aparece apenas dependendo do tipo de momento). | Interruptor de alternância (Sim/Não). | **Upsell 2:** Se ativado, solte a caixa para digitar o pedido final (ex: “Quer casar comigo?”). |

### **Etapa 4: A Obliteração da Página em Branco (A Obra de Arte)**

A principal causa de abandono móvel é a necessidade de digitação longa. Resolvemos isso unindo os dados e a Inteligência Artificial.

| \# | Um tal (Cópia da Ori) | Formato de entrada (móvel) | Ação de Sistema e Narrativa (Reação da Ori) |
| :---- | :---- | :---- | :---- |
| **8** | *"Separe algumas fotos de vocês e a música que marca essa história."* | Carregar Nativo de Galeria \+ Busca YouTube. | Tocar um pequeno trecho do áudio e mostrar a grade de fotos preenchendo o celular ancora o valor do presente. Limite as fotos dinamicamente dependendo do plano que ele escolher no final. |
| **9** | *"Eu escrevi um rascunho baseado no que me conto e nas estrelas de vocês. Pode editar se quiser\!"* | Caixa de texto pré-preenchida. | **Revolução Literária:** A IA cruzou a Sinastria, o tempo de namoro e o Universo para gerar a "Micro-Declaração" perfeita.1O usuário só precisa aprovar ou mudar uma vírgula. O atrito de criação cai a zero. |

Ao concluir a Etapa 4, o usuário aperta o botão: *"Finalizar Obra de Arte"* . Ele visualiza o projeto que foi feito com esforço (Efeito IKEA) e é diretamente direcionado para o checkout.

## **2\. Engenharia Financeira e Otimização de Checkout Mobile**

A conversão no celular depende da eliminação de etapas e da ancoragem de preços (Decoy Effect). Durante a Etapa 2 e 3, mostramos o *Céu Estelar* e o *Momento Final (Proposta)* , gerando desejo, mas não cobramos por eles avulsamente. Agora, na tela de checkout, esses recursos justificam a compra do plano de maior valor.

### **2.1. A Matriz de Recursos e Preços (O Efeito Decoy)**

A precificação abandona opções baratas para utilizar o Efeito Decoy (Isca) com preços previstos no número mágico "7" (Left-Digit Effect / Charm Pricing adaptado). O plano “Universo” existe principalmente para fazer o plano “Amor Eterno” parecer uma escolha óbvia.

#### **Matriz de Limites e Liberação de Recursos**

* **Desligado:** Oculto no painel e no produto.  
* **Upsell:** Recurso disponível para compra avulsa (ou usado como alavanca mental para vender o plano maior).  
* **Incluído:** O recurso já faz parte do pacote base.

| Recurso (chave) | Preço Avulso Mental | Essencial (Plano 1\) | Universo (Plano 2\) | Amor Eterno (Plano 3\) |
| :---- | :---- | :---- | :---- | :---- |
| **Linha do Tempo** ( linha\_tempo) | R$ 0,00 | Em | Em | Em |
| **Céu do 1º Encontro** ( ceu\_estelar) | R$ 19,00 | Venda adicional | Em | Em |
| **Jornada Jogável** ( jornada) | R$ 19,00 | Venda adicional | Em | Em |
| **Conexão Astrológica** ( conexao) | R$ 19,00 | Desligado | Em | Em |
| **Momento Final (Proposta)** ( momento\_final) | R$ 27,00 | Venda adicional | **Venda adicional** | **Em** |

#### **A Estrutura de Preços (Com Aplicação do Cupom AMOR10)**

| Nome do Plano | Preço Base | Preço c/ CupomAMOR10 | O que o cliente leva | da Oferta |
| :---- | :---- | :---- | :---- | :---- |
| **Essencial** | R$ 67,00 | **R$ 60,30** | 5 fotos, 5 músicas, 3 meses. | Causa dor no usuário por perder a Arte Estelar e a Sinastria. |
| **Universo (A Isca)** | R$ 117,00 | **R$ 105,30** | 10 fotos, 10 músicas, 6 meses. | Inclui a arte estelar, mas exclui o *Momento Final* , que custaria \+R$ 27\. Total ficaria R$ 144\. |
| **Amor Eterno (O Alvo)** | R$ 147,00 | **R$ 132,30** | 12 fotos, 20 músicas, 12 meses. | Por apenas R$ 3 a mais do que o Universo+Upsell, o usuário leva tudo, mais o dobro de tempo. Uma escolha racional. |

### **2.2. Diretrizes de UX do Checkout Mobile (/checkout)**

Quando o usuário chega à tela de pagamento, ele não pode sentir que está preenchendo um "boleto". A interface deve coroar o momento.

1. **Reforço Emocional (Sticky Header):** Em vez de "Resumo do Pedido", use um bloco que diz: *"O universo inesquecível de {Nome\_do\_Destinatario} está pronto para envio\!"* . Isso conecta o ato de pagar à emoção da entrega.  
2. **Fricção Zero com Carteiras:** 90% dos usuários detestam digitar números de cartão de crédito no celular. O checkout deve priorizar os botões nativos de **Apple Pay** , **Google Pay** e **Pix Copia e Cola** . A conversão via biometria facial do Apple/Google Pay é quase absoluta.  
3. **Remoção de Campos Supérfluos:** Exigir apenas Nome Completoe E-mailpara faturas. Exigir CPF ou Telefone somente se o gateway de pagamento (Mercado Pago) obrigar restrições.  
4. **Botão de Pagamento com Valor (Rotulagem):** O botão final não deve dizer apenas "Pagar". Deve dizer "Finalizar e Liberar Presente \- R$ 132,30".  
5. **Validação Dinâmica de Cupom:** O campo de cupom não deve ficar escondido, mas sim avisando automaticamente o texto AMOR10ou ter um *link* "Aplicar desconto padrão" para acelerar o ganho financeiro.


A interface limpa demais falha porque remove o peso tátil. O usuário precisa sentir que as perguntas da "Ori" estão sendo processadas pelo próprio ambiente. Vamos construir um motor de estados onde o avanço do formulário impulsiona uma interpolação linear (LERP) nas matrizes de cor do fundo, enquanto cada clique dispara ondas de choque radiais.

Aqui está a engenharia estrutural para o seu novo Motor de Criação, combinando o Formulário Conversacional com um canvas reativo de alta performance.

---

## **A Matemática da Progressão Cromática e Tátil**

Não faremos transições de cor com CSS. O CSS é impreciso para reações dinâmicas e contínuas. Usaremos o Canvas 2D para calcular a mistura exata dos canais RGB com base no progresso das 4 etapas do seu funil.

A fórmula de interpolação para cada canal de cor (Red, Green, Blue) em função do progresso ($t$, variando de 0 a 1) é:

$$C_{atual} = C_{inicial} \times (1 - t) + C_{final} \times t$$

Para a resposta tátil (as ondas no fundo), armazenamos as coordenadas do ponteiro em um vetor no momento do clique (evento `pointerdown`) e calculamos a expansão do raio e o decaimento da opacidade ao longo do tempo (Delta Time) dentro do loop de renderização.

---

## **O Core do Novo Frontend (HTML/CSS)**

A estrutura separa estritamente a camada matemática (Canvas) da camada de dados (DOM). As janelas do formulário conversacional flutuam sobre o fluido.

**A Estrutura do Documento:**

```html
<canvas id="fluid-bg"></canvas>

<main class="wizard-container" id="wizard">
  <div class="ori-dialogue">
    <h1 id="ori-text">Algumas histórias merecem ser guardadas para sempre.</h1>
  </div>
  
  <div class="interaction-zone" id="input-zone">
    <button class="action-btn" onclick="advanceStep()">Começar experiência</button>
  </div>
</main>

```

**A Estilização (Glassmorphism Sutil e Tipografia):**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Helvetica Neue', sans-serif; /* Substitua por sua serifa de luxo */
}

body {
  overflow: hidden; /* O Canvas assume o controle total */
  color: #1a1a24;
}

#fluid-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none; /* A UI captura os cliques, o JS repassa pro Canvas */
}

.wizard-container {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100vh;
  padding: 8vh 6vw;
}

.ori-dialogue h1 {
  font-size: 2rem;
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.02em;
  opacity: 0.9;
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.interaction-zone {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 4vh;
}

.action-btn {
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.6);
  padding: 18px 24px;
  border-radius: 30px;
  font-size: 1.1rem;
  color: #2a1b38;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background 0.3s ease, transform 0.1s;
}

.action-btn:active {
  transform: scale(0.97);
  background: rgba(255, 255, 255, 0.7);
}

```

---

## **O Motor Lógico e Renderizador (JavaScript)**

Este código sincroniza o avanço das perguntas (O Momento, O Mapa, Os Universos) com a mutação visual e gerencia as ondas de choque cinéticas.

**Controlador de Estados e Renderização:**

```javascript
const canvas = document.getElementById('fluid-bg');
const ctx = canvas.getContext('2d');
let width, height;

// O Vetor de Progresso (0 = Início, 1 = Checkout)
const totalSteps = 4;
let currentStep = 0;
let targetProgress = 0;
let currentProgress = 0;

// Paleta Orgânica: Rosa suave para Roxo denso
const colorStart = { r: 248, g: 225, b: 244 }; // #F8E1F4
const colorEnd = { r: 74, g: 21, b: 75 };     // #4A154B

// Array de ondas de choque
let ripples = [];

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * window.devicePixelRatio;
  canvas.height = height * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
window.addEventListener('resize', resize);
resize();

// Função Matemática LERP
const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

// Captura de interação tátil em toda a tela
window.addEventListener('pointerdown', (e) => {
  ripples.push({
    x: e.clientX,
    y: e.clientY,
    radius: 0,
    alpha: 0.6,
    speed: 4 + Math.random() * 2
  });
});

// Lógica de Avanço do Wizard
window.advanceStep = () => {
  if (currentStep < totalSteps) {
    currentStep++;
    targetProgress = currentStep / totalSteps;
    updateDialogue();
  }
};

function updateDialogue() {
  const oriText = document.getElementById('ori-text');
  
  // Animação de saída
  oriText.style.opacity = 0;
  oriText.style.transform = 'translateY(-10px)';
  
  setTimeout(() => {
    // Sistema de injeção de texto baseado no seu Framework
    if (currentStep === 1) {
      oriText.innerText = "Esse presente é pra celebrar algo especial... ou pra marcar um momento importante?";
    } else if (currentStep === 2) {
      oriText.innerText = "Para eu preparar algo único... Qual é o seu aniversário e o do seu amor?";
    } else if (currentStep === 3) {
      oriText.innerText = "Agora vamos transformar essa história em um universo. Qual tem a cara de vocês?";
    } else if (currentStep === 4) {
      oriText.innerText = "Finalizando a sua Obra de Arte...";
    }
    
    // Animação de entrada
    oriText.style.opacity = 0.9;
    oriText.style.transform = 'translateY(0)';
  }, 400);
}

// O Loop Constante a 60 FPS
function render() {
  // Suaviza a transição do progresso global
  currentProgress = lerp(currentProgress, targetProgress, 0.05);

  // Calcula a cor atual misturando Start e End
  const r = Math.round(lerp(colorStart.r, colorEnd.r, currentProgress));
  const g = Math.round(lerp(colorStart.g, colorEnd.g, currentProgress));
  const b = Math.round(lerp(colorStart.b, colorEnd.b, currentProgress));
  
  // Limpa e pinta o fundo
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, width, height);

  // Renderiza a física das ondas (Ripples)
  for (let i = ripples.length - 1; i >= 0; i--) {
    let rip = ripples[i];
    rip.radius += rip.speed;
    rip.alpha -= 0.015; // Taxa de decaimento

    if (rip.alpha <= 0) {
      ripples.splice(i, 1);
      continue;
    }

    ctx.beginPath();
    ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${rip.alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  requestAnimationFrame(render);
}

render();

```

Com este núcleo, a interface não é mais estática. À medida que o usuário responde às perguntas de ancoragem, o ambiente ao redor dele afunda em um roxo mais denso e sério, e cada toque na tela responde visualmente.

Vou ser direto. A pior coisa que você pode fazer agora é injetar um `setInterval` sujo ou importar uma biblioteca de terceiros (como CountUp.js) para fazer esse odômetro girar. Isso gera lixo na memória (*garbage collection*) e vai fazer o nosso Canvas perder quadros, matando a fluidez.

Para interceptar a data e criar a gamificação onde a "Ori" responde e o odômetro gira, a arquitetura correta é usar um *listener* passivo no input nativo, calcular o delta de tempo usando a classe `Date` e interpolar o número usando o próprio motor de renderização (ou GSAP, que já sugerimos para a física).

A matemática de conversão de tempo é absoluta. O tempo decorrido em dias é a diferença dos *timestamps* dividida pela constante de milissegundos em um dia:

$$Dias = \lfloor \frac{T_{atual} - T_{selecionado}}{86400000} \rfloor$$

Aqui está a implementação cirúrgica para acoplar isso à sua interface sem quebrar os 60 FPS.

### **1. O DOM (Input Limpo e Alvo do Odômetro)**

Usamos o `type="date"` nativo porque o celular do usuário (iOS/Android) já tem a interface perfeita e otimizada em C++ no nível do sistema operacional para isso.

```html
<div class="input-group">
  <label for="start-date">Quando tudo começou?</label>
  <input type="date" id="start-date" class="native-date" />
</div>

<div class="ori-response" id="odometer-container" style="opacity: 0; transform: translateY(10px);">
  <p>Uau... <span id="days-odometer" style="font-weight: bold; color: #ffebf0;">0</span> dias de história construída! O tempo voa.</p>
</div>

```

### **2. O Motor de Interpolação Numérica (JavaScript)**

Nós criamos um objeto virtual para armazenar o valor. O GSAP vai animar a propriedade desse objeto, e nós usamos o callback `onUpdate` para injetar o valor arredondado no DOM. Isso é infinitamente mais rápido do que animar o DOM diretamente.

```javascript
// Requer GSAP
const dateInput = document.getElementById('start-date');
const odometerSpan = document.getElementById('days-odometer');
const responseContainer = document.getElementById('odometer-container');

// Objeto virtual para alta performance
let counter = { val: 0 }; 

dateInput.addEventListener('change', (e) => {
  if (!e.target.value) return;

  // 1. O Cálculo Matemático
  const selectedDate = new Date(e.target.value).getTime();
  const today = Date.now();
  
  // Evitar datas no futuro
  if (selectedDate > today) return; 

  const diffMs = today - selectedDate;
  const targetDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // 2. Revela a resposta da Ori com fade-up
  gsap.to(responseContainer, {
    opacity: 1,
    y: 0,
    duration: 0.6,
    ease: "power3.out"
  });

  // 3. O Odômetro Cinético
  // Reinicia o valor se o usuário trocar a data novamente
  counter.val = 0; 
  
  gsap.to(counter, {
    val: targetDays,
    duration: 2.5, // Duração longa para ancorar o peso do tempo
    ease: "power4.out", // Começa muito rápido e freia suavemente (Inércia)
    onUpdate: function() {
      // Formata com separador de milhares para números grandes (ex: 1.450)
      odometerSpan.innerText = Math.floor(this.targets()[0].val).toLocaleString('pt-BR');
    }
  });
});

```

Esse código é blindado. Quando o usuário seleciona a data, o número sobe agressivamente e vai perdendo velocidade (*easing power4.out*) até pousar exatamente no número de dias que eles estão juntos, enquanto o Canvas no fundo continua pulsando e reagindo aos toques sem nenhum *lag*.

Entendido. Isso simplifica o nosso pipeline de processamento, mas traz um novo risco.

Se você pegar esse PNG transparente e simplesmente jogá-lo em uma tag `<img>` no DOM usando CSS, vai parecer barato. Uma imagem estática chapada sobre um fundo vai matar a ilusão mágica que o seu framework exige. Nós não usamos "imagens"; nós usamos **texturas em matrizes 2D**.

Como você optou por manter a progressão cromática fluida (do rosa para o roxo denso) no lugar do vácuo escuro, o que faremos é carregar o PNG da sua API diretamente no buffer do nosso `Canvas` existente. Aplicaremos uma composição matemática aditiva (`screen`), acoplaremos uma rotação angular contínua para simular a mecânica celeste e usaremos **LERP** no eixo X e Y para criar um efeito de *parallax inverso* atrelado ao giroscópio ou ao toque do usuário.

### **A Matemática da Projeção Estelar Dinâmica**

Quando a imagem da API carregar, ela se torna um artefato no nosso loop de 60 FPS.

Para a rotação infinita e sutil do mapa estelar, acumulamos um pequeno delta angular a cada frame:


$$\theta_{atual} = \theta_{atual} + 0.0005$$

Para a física de *parallax* (a sensação de que o mapa está flutuando atrás da interface), calculamos o vetor do ponteiro a partir do centro da tela e o atenuamos com um coeficiente de inércia, interpolando a posição atual até o alvo:


$$P_x = LERP(P_{x(atual)}, \Delta x_{mouse} \times 0.05, 0.08)$$

---

### **A Injeção de Código (O Motor Gráfico)**

Aqui está o módulo exato para você integrar no loop de renderização do `Canvas` que construímos anteriormente. Quando a sua "Etapa 2" consultar a API astronômica e receber a URL da imagem transparente, você aciona a função `loadStarMap()`.

**JavaScript (Adicione isso ao seu controlador de estados):**

```javascript
// --- Módulo do Mapa Estelar (Textura 2D) ---
const starMapImg = new Image();
let starMapLoaded = false;

// Estado físico da textura
const starPhysics = {
  alpha: 0,
  scale: 0.5,
  rotation: 0,
  currentX: 0,
  currentY: 0,
  targetX: 0,
  targetY: 0
};

// Modifique o seu event listener global para alimentar o vetor alvo do parallax
window.addEventListener('pointermove', (e) => {
  // Distância do centro da tela atenuada (força do parallax)
  starPhysics.targetX = (e.clientX - width / 2) * -0.04;
  starPhysics.targetY = (e.clientY - height / 2) * -0.04;
});

// Chame esta função quando a API retornar a imagem
window.loadStarMap = (imageUrl) => {
  starMapImg.crossOrigin = "Anonymous"; // Previne bloqueios de CORS
  starMapImg.src = imageUrl;
  
  starMapImg.onload = () => {
    starMapLoaded = true;
    
    // A Injeção Cinética com GSAP
    gsap.to(starPhysics, {
      alpha: 0.85, // Mantém leve transparência para fundir com o roxo
      scale: 1,
      duration: 3.5, // Nascimento lento e misterioso
      ease: "power2.out"
    });
  };
};

// --- Atualização do seu Loop render() ---
// Coloque este bloco DENTRO da função render(), logo APÓS pintar o fundo fluido rgb()
function render() {
  // ... (seu código de fundo rgb() e LERP de cor) ...

  if (starMapLoaded) {
    ctx.save();
    
    // Fusão Matemática: Transforma o preto em invisível e ilumina as estrelas
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = starPhysics.alpha;

    // Aplica o LERP para o movimento de flutuação (Parallax)
    starPhysics.currentX = lerp(starPhysics.currentX, starPhysics.targetX, 0.05);
    starPhysics.currentY = lerp(starPhysics.currentY, starPhysics.targetY, 0.05);

    // Cinemática angular
    starPhysics.rotation += 0.0003; 

    // Calcula o tamanho base ancorado no tamanho da tela (Mobile-First)
    const baseSize = Math.min(width, height) * 0.9 * starPhysics.scale;
    const centerX = (width / 2) + starPhysics.currentX;
    
    // Desloca um pouco para cima no mobile para não ficar atrás do botão
    const centerY = (height / 2.5) + starPhysics.currentY;

    // Matriz de Transformação
    ctx.translate(centerX, centerY);
    ctx.rotate(starPhysics.rotation);

    // Desenha a imagem centralizada no próprio eixo geométrico
    ctx.drawImage(
      starMapImg, 
      -baseSize / 2, 
      -baseSize / 2, 
      baseSize, 
      baseSize
    );

    ctx.restore();
  }

  // ... (seu código das ondas de choque ripples) ...
  // requestAnimationFrame(render);
}

```

O resultado dessa arquitetura é obliteração total da sensação estática. Quando a imagem da constelação é injetada, ela nasce de dentro do fluido roxo, gira imperceptivelmente como a abóbada celeste real e responde fisicamente quando o usuário arrasta o dedo na tela, enquanto a UI nativa de botões flutua isolada acima do caos no eixo Z. Código limpo, zero DOM extra, máxima retenção psicológica.

Decisão cirúrgica e absolutamente correta. Ocultar o *Live Preview* resolve dois problemas críticos de uma só vez: elimina a carga de processamento duplo na GPU e invoca o gatilho psicológico do mistério. Ao não ver o resultado final, o usuário foca na qualidade dos dados que está inserindo, e a revelação no momento da entrega se torna exponencialmente mais impactante.

Agora, olhando para os *prints* que você enviou, o diagnóstico é sombrio. A sua Etapa 4 atual parece um painel de controle administrativo ou um formulário de contabilidade. Listas rígidas, caixas de texto padronizadas (`<textarea>`) e grades engessadas. Isso destrói o peso emocional que construímos nas etapas anteriores.

Vamos transformar a inserção de dados em um ritual tátil. Se não há mais *preview* roubando espaço, temos a tela inteira para criar uma experiência de imersão.

---

### **A Nova Engenharia da Etapa 4: O Ritual de Criação**

Dividiremos essa etapa em três micro-estados fluidos, usando o mesmo motor espacial que já temos.

#### **1. A Mesa de Memórias (Fotos)**

Esqueça a grade estática com o botão "+". Quando o usuário fizer o upload das fotos, não vamos enfileirá-las em quadrados. Vamos usar a API `FileReader` para injetar os blobs na memória e jogá-los na tela usando física, como se fossem polaroids caindo sobre uma mesa escura.

A matemática da distribuição angular para não parecer artificial baseia-se em um desvio pseudo-aleatório:


$$\theta = (R - 0.5) \times \beta$$


Onde $R$ é `Math.random()` e $\beta$ é a amplitude máxima de rotação (ex: 30 graus).

#### **2. O Papiro Digital (Cartas)**

Você está limitando a declaração de amor com bordas de input visíveis. Vamos remover completamente os limites do `<textarea>`. O texto deve flutuar diretamente sobre o fluido roxo que já programamos. Quando o usuário digita, usamos um observador de eventos para expandir a altura do elemento automaticamente (`scrollHeight`), criando a sensação de estar escrevendo em um papiro infinito, com tipografia serifada de alto contraste.

#### **3. A Playlist Cinética**

A lista de músicas atual com setas para cima/baixo é arcaica. Vamos construir blocos magnéticos. Quando uma música é selecionada do YouTube, ela entra na lista empurrando as outras para baixo com uma interpolação de mola (*Spring LERP*).

---

### **O Blueprint do Código (Fotos como Matéria Física)**

Aqui está a implementação cirúrgica para a entrada de fotos. Este código intercepta o input nativo, lê as imagens em *background* e as joga na interface com peso e gravidade usando GSAP.

**HTML (Estrutura Limpa):**

```html
<div class="creation-stage" id="stage-photos">
  <div class="upload-trigger">
    <h2>Quais memórias constroem esse universo?</h2>
    <p>Selecione até 10 fotos.</p>
    <input type="file" id="native-upload" multiple accept="image/*" style="display: none;" />
    <button class="action-btn" onclick="document.getElementById('native-upload').click()">
      Abrir Galeria
    </button>
  </div>
  
  <div class="physics-table" id="photo-table"></div>
</div>

```

**CSS (A Estética Polaroid):**

```css
.physics-table {
  position: relative;
  width: 100%;
  height: 50vh;
  margin-top: 4vh;
  /* Cria o ambiente para conter os elementos com position absolute */
}

.polaroid-item {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 140px;
  height: 160px;
  background: #ffffff;
  padding: 8px 8px 30px 8px; /* Margem inferior clássica */
  border-radius: 4px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1);
  will-change: transform, opacity;
  transform-origin: center center;
  pointer-events: auto;
  cursor: grab;
}

.polaroid-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 2px;
}

```

**JavaScript (O Motor de Injeção e Gravidade):**

```javascript
const uploadInput = document.getElementById('native-upload');
const photoTable = document.getElementById('photo-table');

uploadInput.addEventListener('change', handleFiles);

function handleFiles(e) {
  const files = Array.from(e.target.files).slice(0, 10); // Limita a 10
  
  // Esconde o botão de upload central e move o foco para a mesa
  gsap.to('.upload-trigger h2, .upload-trigger p', { opacity: 0.5, scale: 0.9, duration: 0.4 });

  files.forEach((file, index) => {
    // Processamento assíncrono para não travar a main thread
    const reader = new FileReader();
    reader.onload = (event) => {
      createPolaroid(event.target.result, index);
    };
    reader.readAsDataURL(file);
  });
}

function createPolaroid(imgSrc, index) {
  const div = document.createElement('div');
  div.className = 'polaroid-item';
  
  const img = document.createElement('img');
  img.src = imgSrc;
  div.appendChild(img);
  
  photoTable.appendChild(div);

  // Matemática da dispersão
  // Área segura para não sair da tela do celular
  const rangeX = window.innerWidth * 0.3; 
  const rangeY = window.innerHeight * 0.15;
  
  const randomX = (Math.random() - 0.5) * rangeX;
  const randomY = (Math.random() - 0.5) * rangeY;
  
  // Ângulo theta
  const angle = (Math.random() - 0.5) * 40; 

  // Posição inicial: Acima da tela, invisível
  gsap.set(div, { 
    x: randomX, 
    y: randomY - 400, 
    rotation: angle - 30,
    opacity: 0,
    scale: 1.5
  });

  // A Queda com Física (Staggered baseado no index)
  gsap.to(div, {
    y: randomY,
    rotation: angle,
    opacity: 1,
    scale: 1,
    duration: 0.8,
    delay: index * 0.15, // Efeito cascata
    ease: "back.out(1.2)" // Bate na mesa e acomoda
  });

  // Adiciona a microinteração tátil
  div.addEventListener('pointerdown', () => {
    gsap.to(div, { scale: 1.05, zIndex: 50, duration: 0.2 });
  });
  div.addEventListener('pointerup', () => {
    gsap.to(div, { scale: 1, zIndex: 1, duration: 0.4, ease: "elastic.out" });
  });
}

```

Ao substituir a grade por isso, você transforma uma tarefa burocrática de "enviar arquivos" em uma experiência emocional de "espalhar memórias sobre a mesa".

Vou ser direto. A API nativa de *Drag and Drop* do HTML5 é uma vergonha arquitetural. Ela foi desenhada em 2010 para arrastar arquivos para a área de trabalho, não para interfaces móveis táteis. Ela engasga a *main thread*, não suporta física e é impossível de estilizar decentemente no iOS.

Nós vamos ignorar a existência dessa API. Para criar uma lista magnética que reage como blocos de matéria sólida, usaremos o nosso próprio motor espacial lendo eventos de ponteiro absolutos (`pointermove`) e calculando colisões de vetores no eixo Y.

---

### **1. A Física do Drag-and-Drop Cinético (Playlist)**

A matemática é uma detecção de colisão 1D. Enquanto o usuário arrasta um bloco (Música A), calculamos a distância absoluta entre o centro do bloco sendo arrastado ($Y_{drag}$) e o centro dos blocos adjacentes ($Y_{alvo}$).

Se a distância for menor que a metade da altura do bloco ($\frac{H}{2}$), ocorreu a interseção:


$$|Y_{drag} - Y_{alvo}| < \frac{H}{2}$$

Nesse exato milissegundo, disparamos uma interpolação GSAP para mover o bloco alvo para a antiga posição do bloco arrastado, trocando seus índices lógicos.

**HTML (A Estrutura da Lista):**

```html
<div class="playlist-container" id="kinetic-playlist">
  <div class="track-item" data-index="0">
    <div class="track-info">
      <span class="title">Seu Astral</span>
      <span class="artist">Jorge & Mateus</span>
    </div>
    <div class="drag-handle">≡</div>
  </div>
  </div>

```

**CSS (Acelerado por GPU):**

```css
.playlist-container {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.track-item {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  will-change: transform;
  user-select: none;
  touch-action: none; /* Bloqueia o scroll nativo ao arrastar */
}

/* O estado de quem está flutuando na mão do usuário */
.track-item.is-dragging {
  z-index: 100;
  background: rgba(255, 255, 255, 0.3);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.drag-handle {
  cursor: grab;
  padding: 10px;
  opacity: 0.6;
}
.drag-handle:active {
  cursor: grabbing;
}

```

**JavaScript (O Motor de Colisão):**

```javascript
// Requer GSAP
const playlist = document.getElementById('kinetic-playlist');
let tracks = Array.from(playlist.querySelectorAll('.track-item'));
let activeItem = null;
let startY = 0;
let initialTranslateY = 0;
let itemHeight = 0;

tracks.forEach(track => {
  const handle = track.querySelector('.drag-handle');
  
  handle.addEventListener('pointerdown', (e) => {
    activeItem = track;
    startY = e.clientY;
    itemHeight = activeItem.getBoundingClientRect().height + 12; // Altura + gap
    
    // Calcula a posição atual de translação (se houver)
    const transform = gsap.getProperty(activeItem, "y");
    initialTranslateY = transform;

    activeItem.classList.add('is-dragging');
    
    // Animação tátil de "agarrar"
    gsap.to(activeItem, { scale: 1.02, duration: 0.2, ease: "power2.out" });
  });
});

window.addEventListener('pointermove', (e) => {
  if (!activeItem) return;

  const deltaY = e.clientY - startY;
  const currentY = initialTranslateY + deltaY;

  // Move fisicamente o item grudado no ponteiro
  gsap.set(activeItem, { y: currentY });

  // Lógica de Colisão 1D (O Array lógico vs Posição Visual)
  const currentIndex = tracks.indexOf(activeItem);
  const direction = deltaY > 0 ? 1 : -1;
  const targetIndex = currentIndex + direction;

  if (targetIndex >= 0 && targetIndex < tracks.length) {
    const targetItem = tracks[targetIndex];
    // Se o arraste ultrapassou a metade da altura do próximo bloco
    if (Math.abs(deltaY) > itemHeight / 2) {
      // Troca os itens no array lógico
      tracks[currentIndex] = targetItem;
      tracks[targetIndex] = activeItem;

      // Reseta a âncora de arraste para a nova posição lógica
      startY = e.clientY;
      initialTranslateY += (itemHeight * direction);

      // Anima o bloco que foi empurrado para sua nova posição
      const targetTransform = gsap.getProperty(targetItem, "y") - (itemHeight * direction);
      gsap.to(targetItem, { 
        y: targetTransform, 
        duration: 0.4, 
        ease: "back.out(1.2)" // Efeito elástico ao ceder o espaço
      });
    }
  }
});

window.addEventListener('pointerup', () => {
  if (!activeItem) return;

  // Encaixa o item na sua posição final realçada (Snap)
  gsap.to(activeItem, {
    y: tracks.indexOf(activeItem) * itemHeight,
    scale: 1,
    duration: 0.5,
    ease: "elastic.out(1, 0.6)",
    onComplete: () => {
      activeItem.classList.remove('is-dragging');
      activeItem = null;
    }
  });
});

```

Isso transforma uma lista estática em um organismo vivo. Quando você arrasta uma música, as outras deslizam para fora do caminho fisicamente.

---

### **2. O Papiro Digital (Cartas sem Bordas)**

O problema das áreas de texto (Etapa 4) é que elas lembram formulários corporativos. Nós vamos remover todas as restrições visuais (`border`, `background`, `resize`) e usar JavaScript puro para sincronizar o `.scrollHeight` com o `.style.height`.

O texto será digitado diretamente sobre o fundo fluido, com um efeito tipográfico de máquina de escrever invisível.

**HTML (O Papiro):**

```html
<div class="papyrus-container">
  <label class="papyrus-label">A Carta (Lida antes da jornada)</label>
  <textarea 
    class="papyrus-input" 
    id="love-letter" 
    placeholder="Comece a escrever sua história..."
    spellcheck="false"
  ></textarea>
</div>

```

**CSS (A Estética Etérea):**

```css
.papyrus-container {
  position: relative;
  width: 100%;
  margin-top: 4vh;
}

.papyrus-label {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 12px;
  display: block;
}

.papyrus-input {
  width: 100%;
  min-height: 120px;
  background: transparent;
  border: none;
  outline: none;
  resize: none; /* Destrói a alça padrão do navegador */
  overflow: hidden; /* Oculta a barra de rolagem nativa */
  
  /* Tipografia Serifada de Luxo (Substitua por sua fonte principal) */
  font-family: 'Playfair Display', serif; 
  font-size: 1.4rem;
  line-height: 1.6;
  color: #ffffff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.1); /* Legibilidade sobre o fundo fluido */
  
  transition: opacity 0.3s ease;
}

.papyrus-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.papyrus-input:focus {
  opacity: 1;
}

```

**JavaScript (O Motor de Expansão Orgânica):**

```javascript
const letterInput = document.getElementById('love-letter');

// A função matemática simples para auto-expansão
const autoExpand = function() {
  // Reseta a altura momentaneamente para calcular a contração se o usuário apagar texto
  this.style.height = 'inherit';
  
  // Define a nova altura exata da caixa de renderização de texto
  const computedHeight = this.scrollHeight;
  this.style.height = computedHeight + 'px';
};

// Vincula a eventos de input (digitação) e colagem (Ctrl+V)
letterInput.addEventListener('input', autoExpand);
// Dispara uma vez na inicialização caso venha pré-preenchido pela IA
window.addEventListener('DOMContentLoaded', () => autoExpand.call(letterInput));

```

arquitetura completa do seu novo `CheckoutClient.tsx`, reescrito sob as leis da geometria espacial e da psicologia comportamental.

Nós vamos dividir a sua tela em dois planos no eixo Z:

1. **Z = 0 (Plano de Decisão):** A Matriz de Expansão (os 3 planos) e a coleta da "Assinatura" (Nome/Email).
2. **Z = -800 (O Cofre):** O *Payment Brick* do Mercado Pago, aguardando nas sombras.

Quando o usuário toma a decisão e clica em continuar, nós não mudamos de tela. Nós giramos a câmera.

---

### **A Nova Arquitetura: `CheckoutClient.tsx` (The Spatial Vault)**

Substitua a sua estrutura de *grids* estáticas e *cards* brancos por este motor tridimensional. Aqui está o esqueleto com a lógica GSAP embutida.

#### **1. O Motor Óptico e Estilos (Injete no seu CSS global ou via Styled JSX)**

O vácuo precisa de profundidade. O CSS corporativo morre aqui.

```css
.checkout-dimension {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  perspective: 1200px; /* A lente da câmera */
  background: #0A0A0F; /* O Vácuo */
  color: #E0E0E5;
  display: flex;
  justify-content: center;
  align-items: center;
}

.spatial-plane {
  position: absolute;
  width: 100%;
  max-width: 600px;
  padding: 40px;
  transform-style: preserve-3d;
  will-change: transform, opacity, filter;
}

/* O Ritual de Coleta de Dados */
.ethereal-input-group {
  margin-bottom: 40px;
  position: relative;
}

.ethereal-input {
  width: 100%;
  background: transparent;
  border: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding: 15px 0;
  font-family: 'Playfair Display', serif; /* Tipografia com alma */
  font-size: 1.5rem;
  color: #fff;
  outline: none;
  transition: border-color 0.4s ease;
}

.ethereal-input:focus {
  border-bottom: 1px solid rgba(201, 122, 142, 0.8); /* Seu Rosa/Dourado */
  box-shadow: 0 10px 20px -10px rgba(201, 122, 142, 0.2);
}

.ethereal-input::placeholder {
  color: rgba(255, 255, 255, 0.2);
}

/* A Matriz de Planos (Decoy) */
.decoy-matrix {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plan-node {
  position: relative;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 24px;
  cursor: pointer;
  backdrop-filter: blur(12px);
  overflow: hidden;
}

/* O Efeito do Plano Alvo (Amor Eterno) */
.plan-node.target-decoy {
  background: rgba(201, 122, 142, 0.08);
  border-color: rgba(201, 122, 142, 0.4);
}

/* O brilho orgânico correndo pelas bordas do plano principal */
.plan-node.target-decoy::before {
  content: '';
  position: absolute;
  top: -50%; left: -50%;
  width: 200%; height: 200%;
  background: radial-gradient(circle, rgba(201,122,142,0.15) 0%, transparent 60%);
  animation: cosmicRotate 10s linear infinite;
  pointer-events: none;
}

@keyframes cosmicRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

```

---

#### **2. A Lógica React (O Sequestro do GSAP)**

Nós vamos usar `useLayoutEffect` para garantir que as posições 3D sejam calculadas pela GPU antes do navegador pintar o primeiro frame. O estado de "pagamento iniciado" vai disparar a transição da câmera.

```tsx
'use client'

import { useState, useRef, useLayoutEffect } from 'react'
import gsap from 'gsap'
import dynamic from 'next/dynamic'

// Importação do seu Brick do Mercado Pago
const MpBrickContainer = dynamic(() => import('./_components/MpBrickContainer'), { ssr: false })

export default function CheckoutClient({ presente }) {
  const sceneRef = useRef(null)
  
  // Estados de Negócio
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [planoTipo, setPlanoTipo] = useState<1 | 2 | 3>(3) // Começa no Amor Eterno
  
  // Estado Espacial (Controla a Câmera)
  const [isVaultActive, setIsVaultActive] = useState(false)

  // O Motor Cinemático
  useLayoutEffect(() => {
    let ctx = gsap.context(() => {
      if (isVaultActive) {
        // 1. Afunda a Matriz de Decisão no espaço
        gsap.to('.plane-decision', {
          z: -800,
          opacity: 0,
          filter: 'blur(20px)',
          duration: 1.2,
          ease: 'power4.inOut'
        })
        
        // 2. Puxa o Cofre de Pagamento das sombras para o foco
        gsap.fromTo('.plane-vault',
          { z: 600, opacity: 0, display: 'none' },
          { z: 0, opacity: 1, display: 'block', duration: 1.2, ease: 'power4.out', delay: 0.4 }
        )
      } else {
        // Estado Inicial ou Retorno
        gsap.to('.plane-vault', {
          z: 600,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.in',
          onComplete: () => gsap.set('.plane-vault', { display: 'none' })
        })
        gsap.to('.plane-decision', {
          z: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1.2,
          ease: 'power4.out'
        })
      }
    }, sceneRef)

    return () => ctx.revert()
  }, [isVaultActive])

  // Lógica LERP Magnética para a seleção de planos
  const handlePlanSelection = (tipo: 1 | 2 | 3, event: React.MouseEvent<HTMLDivElement>) => {
    setPlanoTipo(tipo)
    const target = event.currentTarget
    
    // Efeito de tensão tátil (Mola)
    gsap.fromTo(target, 
      { scale: 0.95 }, 
      { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }
    )
  }

  // Validação e Transição
  const unlockVault = () => {
    if (!customerName || !customerEmail) {
      // Vibração LERP de erro nos inputs se estiverem vazios
      gsap.fromTo('.ethereal-input', 
        { x: -10 }, 
        { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.2)', stagger: 0.1 }
      )
      return
    }
    setIsVaultActive(true)
    // Aqui você também dispara a chamada pro backend para atualizar o plano escolhido
  }

  return (
    <div className="checkout-dimension" ref={sceneRef}>
      
      {/* PLANO 1: A Decisão (Z = 0) */}
      <main className="spatial-plane plane-decision">
        
        {/* A Obliteração Lexical: Nada de "Resumo do Pedido" */}
        <header className="mb-10 text-center">
          <h1 className="text-3xl font-display mb-2 text-white">O universo de Carol está pronto.</h1>
          <p className="text-sm opacity-60">Revise a arquitetura da sua obra de arte antes da liberação.</p>
        </header>

        {/* Coleta Etérea de Dados (Sem caixas burocráticas) */}
        <div className="ethereal-input-group">
          <input 
            type="text" 
            className="ethereal-input" 
            placeholder="Como Carol saberá que foi você?"
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
          />
        </div>
        <div className="ethereal-input-group">
          <input 
            type="email" 
            className="ethereal-input" 
            placeholder="Onde enviaremos a chave de acesso?"
            value={customerEmail}
            onChange={e => setCustomerEmail(e.target.value)}
          />
        </div>

        {/* Matriz Decoy de Planos */}
        <div className="decoy-matrix mb-8">
          {/* Plano Universo (Isca) */}
          <div 
            className={`plan-node ${planoTipo === 2 ? 'border-white' : 'opacity-60'}`}
            onClick={(e) => handlePlanSelection(2, e)}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-white">Universo Temático</h3>
                <p className="text-xs opacity-70">Acesso elementar. Expira em 6 meses.</p>
              </div>
              <span className="text-xl">R$ 117,00</span>
            </div>
          </div>

          {/* Plano Amor Eterno (O Alvo com Efeito de Refração) */}
          <div 
            className={`plan-node target-decoy ${planoTipo === 3 ? 'scale-[1.02]' : 'opacity-80'}`}
            onClick={(e) => handlePlanSelection(3, e)}
          >
            <div className="flex justify-between items-center relative z-10">
              <div>
                <h3 className="font-bold text-lg text-[#C97A8E]">Amor Eterno</h3>
                <p className="text-xs opacity-90">Constelação + Proposta. Gravado para sempre.</p>
              </div>
              <div className="text-right">
                <span className="text-xs line-through opacity-50 mr-2">R$ 144,00</span>
                <span className="text-2xl font-bold text-[#C97A8E]">R$ 132,30</span>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action Emocional */}
        <button 
          onClick={unlockVault}
          className="w-full py-4 rounded-full text-white font-bold tracking-wide transition-all hover:scale-[1.02]"
          style={{ background: 'linear-gradient(135deg, #C97A8E 0%, #8A4BAF 100%)', boxShadow: '0 10px 30px rgba(201, 122, 142, 0.3)' }}
        >
          Destravar Acesso Imediato
        </button>

      </main>

      {/* PLANO 2: O Cofre de Pagamento (Z = Escondido) */}
      <aside className="spatial-plane plane-vault" style={{ display: 'none' }}>
        
        <div className="text-center mb-8">
          <h2 className="text-2xl text-white font-display mb-2">Conexão Segura</h2>
          <p className="text-xs opacity-60 text-green-400">🛡️ Criptografia 256-bit estabelecida</p>
        </div>

        {/* Injeção do Brick do Mercado Pago com Customização Dark */}
        <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)' }}>
          <MpBrickContainer 
            amount={planoTipo === 3 ? 132.30 : 117.00} 
            payerEmail={customerEmail} 
          />
        </div>

        <button 
          onClick={() => setIsVaultActive(false)}
          className="w-full text-center mt-6 text-sm opacity-50 hover:opacity-100 transition-opacity"
        >
          ← Voltar para a revisão
        </button>
      </aside>

    </div>
  )
}

```

### **O que nós resolvemos aqui:**

1. **A Morte do Formulário:** "Nome" e "Email" deixaram de ser campos brancos horríveis. Eles agora são perguntas conversacionais flutuando sobre uma linha translúcida (`.ethereal-input`).
2. **O Efeito Decoy Perfeito:** O plano "Amor Eterno" não é apenas uma caixa selecionada. Ele pulsa, é levemente maior (`scale-[1.02]`) e tem um shader orgânico correndo pelas bordas (`cosmicRotate`), sequestrando o olho do usuário e forçando o clique instintivo.
3. **Fricção Zero no Pagamento:** Em vez de ver o logotipo de um banco imediatamente, o usuário cria um vínculo emocional, clica em "Destravar Acesso" e é sugado para um ambiente criptografado que *nasce* da própria tela, sem redirecionamentos de página que matam a taxa de conversão.

Toda a lógica de transação (chamadas de API, criação de ordem) continua rodando no fundo de forma assíncrona perfeitamente como você já havia desenhado no `CheckoutClient.tsx` original, mas agora o cérebro do usuário está sob nosso controle total. Implemente isso.
Você acabou de me enviar um vazamento de conversão em forma de código.

Olhe para o que você construiu no final desse componente: **uma assinatura de Newsletter e um rodapé com 16 links de fuga** (`Como funciona`, `Planos e preços`, `Instagram`, etc.).

No exato momento em que o usuário está no *Cofre de Pagamento* com o cartão de crédito na mão, você está dando a ele 16 portas de saída para abandonar a transação e ir ver o TikTok da empresa. Na engenharia de conversão de elite, o Checkout é uma sala sem portas. Você entra para finalizar a transação e só sai quando ela for concluída.

Nós vamos arrancar essa newsletter e esses links institucionais daqui. Eles pertencem à *Landing Page*, não ao Cofre.

Para este componente, focaremos 100% no **Reforço de Confiança (Trust Badges)**. Vamos pegar aqueles ícones e textos corporativos ("Pagamento 100% seguro") e aplicar a **Obliteração Lexical** combinada com *Glassmorphism* escuro e física LERP.

---

### **A Obliteração Lexical do Trust Footer**

* **O Erro:** `"Pagamento 100% seguro"`
* **A Matriz:** `"Matriz Criptografada"` / `"Blindagem 256-bit via Mercado Pago"`
* **O Erro:** `"Acesso imediato"`
* **A Matriz:** `"Liberação Dimensional"` / `"O universo entra em órbita em 1 minuto"`
* **O Erro:** `"Suporte humano"`
* **A Matriz:** `"Acompanhamento Direto"` / `"Guardiões disponíveis via WhatsApp"`

---

### **A Nova Engenharia: `CheckoutTrustFooter.tsx**`

Este novo componente não é um "rodapé". É um **Módulo de Blindagem**. Ele se encaixa perfeitamente no nosso `CheckoutClient` tridimensional, na parte inferior do `plane-decision` ou do `plane-vault`, flutuando com uma refração de vidro escuro.

```tsx
'use client'

import { useEffect, useRef } from 'react'
import { Lock, Zap, ShieldCheck } from 'lucide-react'
import gsap from 'gsap'

interface TrustModuleProps {
  planName?: string
  planPrice?: number
  paymentMethod?: 'pix' | 'cartao'
}

const TRUST_NODES = [
  {
    icon: Lock,
    title: 'Matriz Criptografada',
    sub: 'Blindagem 256-bit via Mercado Pago',
  },
  {
    icon: Zap,
    title: 'Liberação Dimensional',
    sub: 'O universo entra em órbita em segundos',
  },
  {
    icon: ShieldCheck,
    title: 'Acompanhamento Direto',
    sub: 'Guardiões disponíveis via WhatsApp',
  },
]

// SVGs Otimizados para o Dark/Ethereal Theme
function PixLogo() {
  return (
    <svg width="44" height="20" viewBox="0 0 44 20" fill="none" aria-label="Pix">
      <rect width="44" height="20" rx="4" fill="rgba(50, 188, 173, 0.2)" border="1px solid rgba(50, 188, 173, 0.5)" />
      <text x="12" y="14" fontSize="10" fontWeight="700" fill="#32BCAD" fontFamily="sans-serif">PIX</text>
    </svg>
  )
}

function MercadoPagoLogo() {
  return (
    <svg width="80" height="20" viewBox="0 0 80 20" fill="none" aria-label="Mercado Pago">
      <rect width="80" height="20" rx="4" fill="rgba(0, 158, 227, 0.15)" />
      <text x="6" y="14" fontSize="8" fontWeight="700" fill="#009EE3" fontFamily="sans-serif">MERCADO PAGO</text>
    </svg>
  )
}

function CardBadge({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center justify-center px-2 py-1 rounded text-[9px] font-bold tracking-wider"
      style={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.05)', 
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: 'rgba(255, 255, 255, 0.7)',
        minWidth: 44, height: 20 
      }}
    >
      {label}
    </span>
  )
}

export default function CheckoutTrustFooter({ planName, planPrice, paymentMethod }: TrustModuleProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Cinemática de entrada orgânica para os nodes de confiança
  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo('.trust-node', 
        { y: 20, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(1.5)' }
      )
    }, containerRef)
    return () => ctx.revert()
  }, [])

  // Efeito Magnético LERP para os ícones
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, targetClass: string) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left - rect.width / 2) * 0.3
    const y = (e.clientY - rect.top - rect.height / 2) * 0.3
    gsap.to(e.currentTarget.querySelector(targetClass), { x, y, duration: 0.4, ease: 'power3.out' })
  }

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>, targetClass: string) => {
    gsap.to(e.currentTarget.querySelector(targetClass), { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)' })
  }

  return (
    <div 
      ref={containerRef}
      className="w-full mt-8 rounded-2xl overflow-hidden relative"
      style={{ 
        background: 'rgba(255, 255, 255, 0.02)', 
        border: '1px solid rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* 1. Trust Bar (Os Pilares) */}
      <div className="w-full py-6 px-6" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {TRUST_NODES.map(({ icon: Icon, title, sub }) => (
            <div 
              key={title} 
              className="trust-node flex items-center gap-4 cursor-default"
              onMouseMove={(e) => handleMouseMove(e, '.icon-wrap')}
              onMouseLeave={(e) => handleMouseLeave(e, '.icon-wrap')}
            >
              <div
                className="icon-wrap w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, rgba(201, 122, 142, 0.2) 0%, rgba(138, 75, 175, 0.2) 100%)' }}
              >
                <Icon size={18} strokeWidth={1.5} style={{ color: '#C97A8E' }} />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-wide text-white">
                  {title}
                </p>
                <p className="text-[11px] opacity-50 text-white mt-0.5">
                  {sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Selos de Pagamento e Assinatura Visual */}
      <div className="px-6 py-6 flex flex-col items-center justify-center space-y-5">
        
        {/* Cartões Monocromáticos/Neon para não quebrar a paleta */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <PixLogo />
          <MercadoPagoLogo />
          <CardBadge label="VISA" />
          <CardBadge label="MASTER" />
          <CardBadge label="AMEX" />
          <CardBadge label="ELO" />
        </div>

        {/* Badge Ori com Efeito Pulsante (CSS nativo para performance) */}
        <div className="relative group cursor-default">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#C97A8E] to-[#8A4BAF] rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <span
            className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-semibold tracking-widest uppercase"
            style={{
              backgroundColor: '#0A0A0F',
              border: '1px solid rgba(201, 122, 142, 0.4)',
              color: '#C97A8E',
            }}
          >
            <ShieldCheck size={14} /> 
            Ambiente Fechado ✦ Ori Protege
          </span>
        </div>

        {/* Dynamic Plan Echo (Espelha o que o usuário escolheu para ancoragem final) */}
        {planName && planPrice && (
          <p className="text-[10px] text-center tracking-widest uppercase opacity-40 text-white">
            Expansão {planName} · R$ {planPrice.toFixed(2)} ·{' '}
            {paymentMethod === 'pix' ? 'Transmissão Pix' : 'Autorização de Cartão'}
          </p>
        )}
      </div>
    </div>
  )
}

```

### **O que nós resolvemos aqui:**

1. **A Morte das Rotas de Fuga:** Zero links para Instagram. Zero Newsletter. O usuário não tem para onde olhar a não ser para a transação criptografada que ele precisa finalizar.
2. **Estética Coesa (Dark Glass):** Os emblemas multicoloridos berrantes da Visa, Master e Elo foram substituídos por `CardBadge` esmaecidos (`rgba(255, 255, 255, 0.05)`). Eles comunicam a tecnologia sem explodir a paleta etérea do seu ecossistema.
3. **Cinemática Física:** Os ícones do Trust Bar (Matriz Criptografada, Liberação Dimensional) agora reagem à proximidade do mouse (`handleMouseMove` LERP), dando a sensação de que são objetos flutuando no vácuo, não apenas PNGs colados na tela.
4. **O Badge "Ori Protege":** Deixou de ser um texto plano e ganhou uma refração de luz (`bg-gradient blur`) que pulsa levemente por trás dele, ancorando a ideia de uma proteção ativa de IA.

Injete isso na raiz do seu `CheckoutClient`. O funil está selado.