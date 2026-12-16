# plugins-emdash

Monorepositório com dois pacotes de plugin independentes para sites EmDash CMS:

- `packages/media-orclick` (`media-orclick`) — processamento de imagens/vídeos e componentes `Img.astro` / `Video.astro` (MIT)
- `packages/seo-orclick` (`seo-orclick`) — auditoria de SEO, dados estruturados Schema.org e componentes `.astro` (AGPL-3.0-only)

## Instalação em um site EmDash

Instale os dois pacotes (ou apenas o desejado) diretamente do GitHub com `pnpm add`:

```sh
pnpm add "github:orClickag/plugins-emdash#path:packages/media-orclick" "github:orClickag/plugins-emdash#path:packages/seo-orclick"
```

## Uso no site

### 1. Registrar os plugins em `astro.config.mjs`

#### SEO Orclick (modo nativo com painel React completo) + Media Processor

```js
import mediaPlugin from "media-orclick";
import seoOrclickNative from "seo-orclick/native";
import emdash, { local } from "emdash/astro";
import { sqlite } from "emdash/db";

export default defineConfig({
  integrations: [
    emdash({
      plugins: [mediaPlugin(), seoOrclickNative()],
      database: sqlite({ url: "file:./data.db" }),
      storage: local({
        directory: "./uploads",
        baseUrl: "/_emdash/api/media/file",
      }),
    }),
  ],
});
```

#### SEO Orclick (modo sandboxed com Workerd)

```js
import mediaPlugin from "media-orclick";
import seoOrclick from "seo-orclick";

emdash({
  plugins: [mediaPlugin()],
  sandboxRunner: "@emdash-cms/sandbox-workerd/sandbox",
  sandboxed: [seoOrclick],
  // ...
});
```

### 2. Ativar middleware de mídia em `src/middleware.ts`

```ts
import { defineMiddleware } from "astro:middleware";
import { createMediaMiddleware } from "media-orclick/middleware";

export const onRequest = defineMiddleware(createMediaMiddleware());
```

### 3. Componentes Astro e utilitários

```astro
---
import Img from "media-orclick/components/Img.astro";
import Video from "media-orclick/components/Video.astro";
import { Seo, GoogleTagManager, Rybbit, Schema } from "seo-orclick/components";
import SeoDirect from "seo-orclick/components/Seo.astro";
---
```

## Desenvolvimento no monorepo

```sh
pnpm install
pnpm build
pnpm typecheck
pnpm validate
pnpm test
pnpm --filter seo-orclick run test:runtime
```
