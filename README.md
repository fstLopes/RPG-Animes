# RPG Animes

RPG top-down online de navegador, feito a partir da [Torre do Eclipse](https://github.com/fstLopes/RogueLike-Animes):
mesmos itens, formas, inimigos e regras de combate, agora num mundo onde você anda e encontra outros jogadores.
Jogue aqui: [https://fstlopes.github.io/RPG-Animes/](https://fstlopes.github.io/RPG-Animes/)

O plano completo (o que veio do jogo antigo, as etapas e as opções de online) está no documento
"Plano: RPG Animes top-down" do projeto.

## Estado atual: etapa 2

- **Conta**: criar conta (usuário, nome no jogo e senha), entrar, continuar depois de recarregar e sair.
  O herói volta para onde parou. A mesma conta joga em um lugar só: entrar em outro aparelho
  derruba o anterior. Também dá para jogar sem conta (nada fica salvo).

- **Vila do Início**: mapa de 40 × 28 tiles com casas, praça, fonte, rio e pontes.
- **Movimento em grade** (4 direções): setas ou WASD; no celular, toque e segure na direção.
  Espaço, Enter ou E para conversar.
- **Online**: quem está na vila se vê andando em tempo real, com nome e cor de roupa.
  O servidor confere cada passo (parede, água, velocidade) e corrige o jogo se precisar.
- **Sem servidor** o jogo abre do mesmo jeito e você anda sozinho ("Offline").
- **Núcleo** copiado da Torre do Eclipse em `nucleo/` (tipos, 605 itens, 9 torres, motor de combate,
  progressão), com os testes de regras. Ainda não aparece na tela: entra na etapa 3 (primeira luta).
- **East Blue e lutas** (etapa 3): o portal na praia da vila leva ao East Blue. Inimigos andam no servidor
  (`servidor/src/sala.ts`, alarme do Durable Object a cada 250 ms), mostram "!" quando veem alguém e
  perseguem. Encostar abre a luta por turnos, que roda no servidor com o motor da Torre
  (`servidor/src/progresso.ts`); cada jogador luta a sua. Vencer dá XP, moedas, drop e 1 item à
  escolha; perder leva de volta ao píer sem perder itens. Baús e moedas: uma vez por conta. A ficha
  da conta fica no banco das contas (tabela `progressos`). Teste no navegador:
  `CHROME_PATH=/opt/pw-browsers/chromium npx tsx tests/navegador/luta.navegador.ts`.
- **NPCs**: Lojista, Curandeira e Treinador ficam na praça. Encoste e aperte Espaço (ou toque neles)
  para conversar. Loja, cura e treino de verdade entram nas próximas etapas.
- **Arte** em `public/arte/` (lista completa em `/mnt/project-files/rpg/lista-de-sprites.md`):
  `vila/tiles.png` (11 tiles na ordem de `TILES`), `vila/{agua,fonte,mar}.png` (4 quadros animados),
  `transicoes/*.png` (bordas arredondadas entre chãos, montadas em `jogo/cenario.ts`),
  `herois/heroi-0..7.png` e `npcs/*.png` (16 quadros: 4 por direção, parado, pé esquerdo,
  parado alto e pé direito) com `*-parado.png` (respiração olhando para baixo), `objetos/`
  (sombra, balão de fala, efeitos). `regioes/one-piece/east-blue/` e `inimigos/one-piece/`
  já estão guardados para a etapa 3 (nomes dos inimigos em `docs/arte-east-blue.md`).

## Estrutura

| Pasta | O que tem |
|---|---|
| `jogo/` | O jogo no navegador (Vite + TypeScript + [Phaser 4](https://phaser.io)) |
| `servidor/` | Servidor na Cloudflare: um Worker, um Durable Object por mapa (`SalaDoMapa`) e um com as contas (`CofreDeContas`, SQLite) |
| `compartilhado/` | O que o jogo e o servidor usam juntos: mapas, regras de passo e o protocolo |
| `nucleo/` | Regras, dados e ícones da Torre do Eclipse |
| `public/` | Ícones dos itens, marca e licenças das fontes |
| `tests/` | Testes de regras, mapas e sala (`npm test`) e o teste no navegador (`tests/navegador`) |

## Rodar localmente

Requer Node 22+.

```bash
npm install
npm run servidor   # servidor em ws://localhost:8787 (Cloudflare local, sem conta)
npm run dev        # jogo em http://localhost:5173
```

Abra duas abas em http://localhost:5173 com nomes diferentes para ver os dois jogadores.

| Comando | O que faz |
|---|---|
| `npm run verificar` | Tipos + testes |
| `npm test` | Testes de regras, mapas e sala |
| `npm run test:online` | Dois jogadores no Chromium (precisa do `dev` e do `servidor` rodando; `CHROME_PATH` opcional, `CAPTURAS=<pasta>` salva capturas) |
| `npm run build` | Gera `dist/` |

## Publicação

- **Jogo (GitHub Pages)**: `.github/workflows/pages.yml` publica a cada push na `main`.
  Uma vez só: em *Settings → Pages*, escolha *Source: GitHub Actions*.
- **Servidor (Cloudflare)**: `.github/workflows/servidor.yml` publica a cada push na `main` que mexa
  no servidor, se o repositório tiver os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
  Depois da primeira publicação, crie a variável do repositório `SERVIDOR_URL` com o endereço
  `wss://rpg-animes.<sua-conta>.workers.dev` para o jogo publicado encontrar o servidor.
- Origens aceitas pelo servidor: `ORIGENS_PERMITIDAS` em `servidor/wrangler.jsonc`.

O servidor usa o plano gratuito da Cloudflare (Durable Objects com SQLite e hibernação de WebSocket).

## Protocolo

Mensagens JSON por WebSocket em `/sala/<mapa>` (tipos em `compartilhado/protocolo.ts`):

| Do jogo | Do servidor |
|---|---|
| `entrar { nome }` (sem conta) ou `entrar { token }` | `boas-vindas { voce, outros, mapa }` |
| `mover { direcao, seq }` | `entrou { jogador }`, `moveu { id, x, y, direcao }`, `saiu { id }` |
| | `corrigir { x, y, direcao, seq }` quando um passo é recusado, `erro { codigo, motivo }` |

Contas por HTTP no mesmo servidor (a sessão vai em `Authorization: Bearer <token>`, porque o jogo
fica em outro domínio):

| Rota | O que faz |
|---|---|
| `POST /conta/criar` `{ usuario, nome, senha }` | Cria a conta e devolve `{ token, perfil }` |
| `POST /conta/entrar` `{ usuario, senha }` | Devolve `{ token, perfil }`; 5 erros seguidos bloqueiam por 15 minutos |
| `GET /conta/eu` | Perfil da sessão, ou 401 |
| `POST /conta/sair` | Encerra a sessão |

Senhas com PBKDF2-SHA256 (100 mil iterações, sal por conta); o servidor guarda só o resumo do token.
Sessões duram 30 dias. A posição é salva ao sair e, andando, no máximo a cada 5 segundos.
