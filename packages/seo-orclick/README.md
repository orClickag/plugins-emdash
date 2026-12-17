# SEO Orclick

Plugin EmDash em sandbox com análise de SEO, auditoria e dados estruturados. A interface usa o idioma ativo do administrador, com português brasileiro e inglês. EmDash exibe os rótulos do manifesto com o texto cadastrado.

## Instalação e desenvolvimento

Use EmDash 1.8 ou posterior e um ambiente com sandbox habilitado. Neste site, o runner é Workerd. Na raiz do site:

```sh
pnpm install
npm --prefix src/plugins/seo-orclick ci
pnpm dev
```

O site já registra o descritor em `sandboxed` no `astro.config.mjs`. Em outro projeto Astro, registre o descritor exportado pelo pacote nessa mesma opção da integração EmDash. Após editar o plugin, reinicie o servidor para carregar o novo bundle. Neste repositório, `pnpm dev` e `pnpm build` compilam o bundle automaticamente.

A partir deste diretório, execute:

```sh
npm ci
npm run validate
npm run typecheck
npm test
npm run test:runtime
npm run build
```

Os testes unitários cobrem o analisador e a biblioteca de schemas. A suíte de runtime compila o plugin e usa EmDash com Workerd para testar formulários, autorização, agendamento, rotas privadas e a leitura das revisões publicadas.

## Administração

- No menu **SEO Orclick**, alterne entre **Auditoria de SEO**, **Dados estruturados**, **Configurações** e **Guia**. Administradores editam a organização e o grafo na aba **Dados estruturados**. Limites, coleções, agendamento e cartões sociais ficam em **Configurações**. Configure `SITE_URL` no ambiente do processo em produção com a origem pública do site. No desenvolvimento, o site usa a origem da requisição quando a configuração está vazia.
- Em **Dados estruturados**, mantenha **Sim, unidade única** para editar os dados inline. Selecione **Não, possui filiais** e use **Adicionar filial** para cadastrar cada unidade. Os dados da sede ficam disponíveis na seção **Dados da sede**. O JSON-LD vincula os nós das filiais à organização. Voltar para unidade única conserva os cadastros de filiais e suspende a saída deles no grafo.
- No painel **SEO Orclick** do editor de páginas e posts, abra as verificações da última versão salva. **Analisar alterações não salvas** inclui apenas os campos declarados do formulário. Slug e painel SEO continuam vindo da versão salva. Palavra-chave, tipos Schema.org e preferência de FAQ por entrada são guardados no plugin. As sugestões de título e descrição ficam disponíveis para revisão.
- Nesse painel, a palavra-chave principal orienta a análise. O campo separado de palavras-chave SEO aceita termos separados por vírgula e gera `meta name="keywords"` em conteúdo publicado; alterações salvas nesse painel entram em vigor imediatamente. O Google não usa essa meta tag para ranqueamento.
- Em modo de filiais, o painel SEO Orclick de cada página ou post permite selecionar a filial do conteúdo. O grafo inclui a filial selecionada e a relaciona à página; a opção padrão mantém todas as filiais. Se uma filial for removida ou o modo de unidade única for ativado, a seleção deixa de produzir essa associação.
- A auditoria analisa até 10 coleções com SEO e 20 entradas por coleção, inclusive rascunhos salvos. Os filtros e os detalhes consultam a amostra mais recente. É possível agendar uma execução diária às 03:00 UTC e consultar o resumo no painel inicial. Relatórios anteriores à inclusão dos detalhes precisam de uma nova execução.
- A pontuação usa a proporção de verificações aprovadas. Os critérios de prontidão para citações consideram resumo inicial, hierarquia de títulos, links para fontes externas e dados concretos. São heurísticas editoriais, sem previsão de ranqueamento.
- A pontuação mínima de publicação vem desativada. Um valor de 1 a 100 aplica a política à publicação e ao agendamento de coleções com SEO no escopo. As publicações agendadas passam pela política novamente quando vencem.

## Saída pública

Para integrar rastreamento opcional, importe `SeoTracking` de `seo-orclick/components/SeoTracking.astro` e renderize-o no início do `<body>`. Configure o ID do Google Tag Manager e/ou o ID e a URL do Rybbit em **SEO Orclick → Configurações**. O componente também aceita `defaultConsent` e `enableInDevMode` para o Google Tag Manager e permite sobrescrever os valores por props.

Use `<EmDashHead page={page} />` com a referência de conteúdo e o ULID salvo. O gancho `page:metadata` emite um grafo com a chave `primary`, a mesma usada pela saída padrão do EmDash. Pré-visualizações, entradas ainda não publicadas e conteúdo marcado como `noindex` ficam fora da saída do Orclick. Desligar os dados estruturados restaura a saída padrão do EmDash. Plugins que publicam outro grafo com uma chave diferente precisam ser configurados separadamente.

O grafo pode incluir Organization e subtipos, WebSite, BreadcrumbList, WebPage e subtipos, artigos e FAQ. O FAQ usa perguntas e respostas completas do conteúdo publicado, com suporte aos repetidores de marketing e a perguntas em subtítulos de Portable Text. Outros construtores continuam disponíveis na biblioteca para integrações que disponham dos dados correspondentes. O modelo de título vale para Open Graph e Twitter/X. O painel SEO do conteúdo tem precedência e o título da aba continua sob controle do EmDash e do layout.

A avaliação de `llms.txt` e da exportação Markdown concluiu que seriam necessárias rotas públicas e uma política explícita de inclusão. Antes de habilitar esse recurso, a implementação deve usar URLs públicas da coleção, ler somente a revisão publicada e excluir conteúdo com `noindex` ou de sites em staging, inclusive de caches e índices de exportação. Esta versão mantém as rotas do plugin privadas.

## Permissões e MCP

| Capacidade                      | Uso                                                                                                |
| ------------------------------- | -------------------------------------------------------------------------------------------------- |
| `content:revisions:read`        | Identidade e dados salvos, separação das revisões de rascunho e publicada                          |
| `schema:read`                   | Descoberta e validação das coleções com SEO                                                        |
| `admin.editor-draft:read`       | Leitura explícita de `title`, `excerpt`, `content`, `body` e `featured_image` em `pages` e `posts` |
| `hooks.content-policy:register` | Avaliação opcional antes de publicar e agendar                                                     |

Acesso externo à rede e edição ou publicação de conteúdo ficam fora das permissões do plugin. O host aplica autenticação, CSRF ou escopos de token e verificação de acesso ao editor. As quatro ferramentas MCP exigem `content:edit_any` e usam rotas JSON privadas via POST.

| Ferramenta           | Entrada                       | Resultado                                                    |
| -------------------- | ----------------------------- | ------------------------------------------------------------ |
| `analyzeContentSeo`  | `{ collection, id }` com ULID | Pontuação, verificações, prontidão para citações e sugestões |
| `suggestSeoMetadata` | `{ collection, id }` com ULID | Título e descrição sugeridos                                 |
| `runSiteSeoAudit`    | `{}`                          | Executa e grava um relatório limitado                        |
| `getSeoAuditReport`  | `{}`                          | Retorna o último relatório, ou `null`                        |

## Migração do SEO Toolkit

O site registra um provedor local por vez. O padrão é Orclick. Use `SEO_PROVIDER=toolkit` para iniciar com o SEO Toolkit local. Uma instalação do Toolkit pelo registro tem um estado próprio no EmDash.

Faça um backup SQLite consistente e execute a simulação enquanto prepara a troca. O script seleciona a instalação ativa do registro quando há exatamente uma e usa o Toolkit local quando não há nenhuma. Para escolher uma origem específica, passe `--from seo-toolkit` ou o ID da instalação do registro. Use a mesma origem na simulação e na aplicação.

```sh
node src/plugins/seo-orclick/scripts/migrate-toolkit.mjs ./data.db
node src/plugins/seo-orclick/scripts/migrate-toolkit.mjs ./data.db --apply
```

O script copia limites, coleções, modelo de título, dados compatíveis da organização, configurações sociais e robots, preferências de schemas e palavras-chave. Mantém as configurações de destino já existentes e os dados originais do Toolkit. Preferências específicas do Toolkit como Person, regras de publicação, exportações de IA e relatórios históricos permanecem disponíveis no provedor anterior. Confira os valores importados no Orclick e desative a instalação do Toolkit do registro na tela **Plugins** do EmDash. Rode uma auditoria no Orclick para gerar o primeiro relatório com as configurações migradas.

## Atualização e registro

Para instalação local, atualize o pacote, reinstale as dependências com `npm ci`, execute as verificações e regenere o bundle. Para publicar no registro, use o handle ou DID confirmado da conta Atmosphere em `publisher` e uma URL oficial em `security.url`. O manifesto atual usa uma identidade local provisória. Confira as capacidades e contratos MCP ao atualizar, pois mudanças na superfície declarada podem exigir nova aprovação do administrador.

Atualize a versão no manifesto e no pacote, valide e teste, depois use `npx emdash-plugin login <handle-ou-did>` e `npx emdash-plugin publish` no diretório do plugin. Verifique a versão no registro antes de distribuí-la. [Publicação de plugins EmDash](https://docs.emdashcms.com/plugins/creating-plugins/publishing/)

O plugin e sua biblioteca de schemas mantêm os avisos de autoria e a licença AGPL-3.0-only em [LICENSE](LICENSE). A interface Tina original permanece em `legacy/tina`. O SEO Toolkit de referência é um pacote separado cujo manifesto declara licença MIT.
