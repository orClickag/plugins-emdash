# animations-orclick

Pacote de animações para projetos Astro. A migração dos componentes antigos será feita gradualmente; por enquanto o pacote fornece o runtime de rolagem.

```sh
pnpm add "github:orClickag/plugins-emdash#path:packages/animations"
```

Depois que a versão com este pacote estiver disponível no GitHub, envolva o conteúdo do layout uma única vez:

```astro
---
import TemplateRuntimeProvider from "animations-orclick/runtime/TemplateRuntimeProvider.astro";
---

<TemplateRuntimeProvider>
  <slot />
</TemplateRuntimeProvider>
```

O runtime integra Lenis ao ScrollTrigger e recalcula as posições após o carregamento das fontes e nas navegações do Astro. A rolagem suave é desativada quando o visitante prefere movimento reduzido. O runtime sozinho não cria animações nem limpa triggers de componentes individuais.

## Componente de animação

`Animate` anima o próprio elemento escolhido, sem dividir seu conteúdo nem adicionar um contêiner extra. Por padrão, usa `as="div"`, `variant="rise"`, duração de 900 ms e atraso de 0 ms.

```astro
---
import Animate from "animations-orclick/entrance/Animate.astro";
---

<Animate as="h1">Título</Animate>
<Animate as="p" variant="fade" delay={100}>Descrição</Animate>
<Animate as="a" href="/contato" variant="rise" delay={200} class="botao">
  Entre em contato
</Animate>
```

As variações são `rise`, `fade`, `slide-left` (da esquerda para a direita), `slide-right` (da direita para a esquerda) e `zoom`. As props `duration` e `delay` usam milissegundos; `distance` e `blur` usam pixels; `initialScale` define a escala inicial do zoom. `easing` aceita uma curva CSS. A animação começa no carregamento da página e respeita movimento reduzido.

## Animação por classe

Importe o CSS uma vez no layout ou na página Astro:

```astro
---
import "animations-orclick/entrance/rise.css";
---
```

Use `anim-rise` nos elementos que devem entrar de baixo para cima. A variável opcional `--anim-delay` controla o atraso de cada um:

```astro
<h1 class="anim-rise">Título</h1>
<p class="anim-rise" style="--anim-delay: 100ms">Descrição</p>
<a class="anim-rise" style="--anim-delay: 200ms" href="/contato">Entre em contato</a>
```

A animação começa quando a página é carregada, sem depender de JavaScript. Elementos com movimento reduzido permanecem visíveis sem animação. Opcionalmente, `--anim-ease` altera a curva de movimento.

## Blur no scroll

Use `BlurScrollRoot` uma vez no layout e envolva as seções que devem exibir o efeito com `BlurSection`. O CSS é carregado automaticamente pelo componente.

```astro
---
import BlurScrollRoot from "animations-orclick/blur/BlurScrollRoot.astro";
import BlurSection from "animations-orclick/blur/BlurSection.astro";
---

<BlurScrollRoot>
  <BlurSection as="section">
    <h2>Conteúdo com blur no scroll</h2>
  </BlurSection>
</BlurScrollRoot>
```

## Revelação de texto

Para animar o elemento inteiro mantendo o texto direto no HTML:

```astro
---
import TextReveal from "animations-orclick/text/TextReveal.astro";
---

<TextReveal as="h1" text="Título da página" />
```

O componente também aceita conteúdo pelo slot e respeita a preferência por movimento reduzido.

Para revelar cada caractere individualmente:

```astro
---
import RevealText from "animations-orclick/text/RevealText.astro";
---

<RevealText as="h2" text="Texto revelado durante a rolagem" />
```

O componente também aceita texto no slot. Ele trata o conteúdo como texto simples: marcações HTML no slot não são preservadas. A animação é desativada para visitantes que preferem movimento reduzido.
