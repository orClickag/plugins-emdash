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
