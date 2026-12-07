# Painel de Projetos de TI — React + Vite + TypeScript

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2-6E9F18?logo=vitest&logoColor=white)

Painel de consulta de projetos de TI (suporte, infraestrutura, redes, automação e gestão) com busca por texto, filtros por status e categoria, ordenação e painel de detalhes. Projeto de portfólio focado em uma experiência de consulta clara, rápida e acessível.

## Funcionalidades

- **Busca por texto** em título, descrição, responsável, categoria e tags, sem diferenciar acentos (ex.: buscar `migracao` encontra “Migração…”); vários termos são combinados com E lógico (ex.: `windows suporte` exige os dois).
- **Filtros** por status (`Pendente`, `Em andamento`, `Concluído`) e por categoria, com botão para limpar filtros.
- **Ordenação** por título, prazo, prioridade ou progresso.
- **Estados da interface**: carregamento com skeleton, erro com botão “Tentar novamente”, estado vazio quando nenhum projeto corresponde aos filtros, estado próprio quando a fonte não tem nenhum projeto e lista de resultados.
- **Detalhes** de cada projeto em modal acessível: foco inicial no botão Fechar, foco preso dentro do diálogo (Tab/Shift+Tab), fechar com botão, clique fora ou `Esc`, e foco devolvido ao botão que abriu o modal.
- **Responsivo**: grade de cards que se adapta de telas largas ao celular, com CSS próprio e sem framework pesado.
- **Acessibilidade**: `label` associado a cada campo, foco visível, link de salto para os resultados, contagem com `aria-live`, modal com `role="dialog"`/`aria-modal` e barra de progresso com semântica `progressbar`.

## Como rodar

Pré-requisito: Node.js 20+ (recomendado) e npm.

```bash
npm install
npm run dev
```

Depois, abra o endereço exibido no terminal (por padrão, `http://localhost:5173`).

Outros comandos:

```bash
npm run build      # gera a versão de produção em dist/
npm run preview    # pré-visualiza o build
npm run typecheck  # verifica os tipos com o TypeScript
npm test           # executa os testes uma vez
npm run test:watch # executa os testes em modo watch
```

## Testes

São **25 testes** com **Vitest + Testing Library + jsdom**, cobrindo o comportamento que o usuário vê:

- estado de carregamento enquanto os dados são buscados;
- renderização da lista de projetos;
- busca por texto filtrando os resultados;
- filtro por status;
- estado vazio quando nada corresponde aos filtros;
- abertura e fechamento dos detalhes, com foco preso no modal, `Esc` e devolução do foco;
- erro com “Tentar novamente” e estado de base vazia;
- limpar filtros mantendo a ordenação;
- camada de dados: mock, API real (sucesso, status HTTP de erro, falha de rede e payload inválido) e validação do contrato;
- função de filtro/ordenação (busca sem acentos, vários termos com E lógico, desempate determinístico) e formatação de prazos.

```bash
npm test
```

O pipeline de verificação é `npm ci` → `npm run typecheck` → `npm run build` → `npm test` — os mesmos passos que um workflow do GitHub Actions executaria (basta criar `.github/workflows/ci.yml` com esses comandos para automatizar em push/pull request).

## Arquitetura

```text
painel-react/
├── index.html
├── package.json
├── vite.config.ts          # Vite + configuração do Vitest (jsdom)
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── src/
    ├── main.tsx            # ponto de entrada
    ├── App.tsx             # estado da tela, filtro/ordenação e composição
    ├── App.css             # estilos próprios (sem framework)
    ├── api.ts              # camada de dados (mock local ou API real)
    ├── types.ts            # tipos compartilhados (Projeto, Status, etc.)
    ├── data/
    │   └── mockProjetos.ts # dados locais tipados e determinísticos
    ├── components/
    │   ├── BuscaFiltros.tsx  # busca, filtros, ordenação e contagem
    │   ├── ListaItens.tsx    # grade de resultados
    │   ├── ItemCard.tsx      # card de um projeto
    │   ├── Detalhes.tsx      # modal de detalhes
    │   └── EstadoVazio.tsx   # vazio, carregamento e erro
    ├── App.test.tsx
    └── api.test.ts
```

## Decisões

### Mock local determinístico (padrão)

A demo roda **offline**, com dados locais tipados em `src/data/mockProjetos.ts`, carregados de forma assíncrona simulada em `src/api.ts`. Isso torna a experiência reproduzível em qualquer máquina e permite testes estáveis, sem depender da disponibilidade ou do formato de uma API pública.

### Troca para uma API real

Para consumir uma API real, defina a variável de ambiente `VITE_API_URL` apontando para um endpoint que retorne uma lista JSON no formato de `Projeto` (ver `src/types.ts`):

```bash
# .env.local
VITE_API_URL=https://sua-api.example.com/projetos
```

Com a variável definida, `fetchProjetos` faz `fetch` nesse endereço com **timeout de 10 segundos** e **validação do payload em runtime** (campos, status/prioridade conhecidos, prazo real, progresso entre 0 e 100 e ids únicos): uma resposta fora do contrato vira uma mensagem de erro clara em vez de quebrar a renderização. Falhas de rede e status HTTP de erro também são propagados para a interface, que oferece “Tentar novamente”. Removendo a variável, o painel volta ao mock local. Uma API pública como a JSONPlaceholder pode ser usada como ponto de partida, adaptando o retorno para o tipo `Projeto` na camada de dados.

### CSS próprio

Sem framework de UI: o visual usa CSS próprio, leve e responsivo, para manter o bundle pequeno e o código fácil de ler em um projeto de portfólio.

## Acessibilidade

- Cada campo de busca/filtro tem `label` associado via `htmlFor`/`id`.
- A contagem de resultados usa `aria-live="polite"`, para leitores de tela anunciarem mudanças ao filtrar.
- Botões de detalhes têm `aria-label` com o título do projeto.
- O modal usa `role="dialog"` e `aria-modal="true"` (com `aria-labelledby`/`aria-describedby`), recebe foco ao abrir, **prende o foco** enquanto está aberto (Tab/Shift+Tab ciclam dentro do diálogo), fecha com `Esc` ou clique fora, bloqueia a rolagem do fundo e **devolve o foco** ao botão que o abriu.
- Link "Pular para os resultados" visível ao receber foco pelo teclado.
- A barra de progresso usa `role="progressbar"` com `aria-valuemin/max/now`.
- Foco visível (`:focus-visible`) em campos e botões.
- Estados de carregamento, vazio e erro usam `role="status"`/`role="alert"` conforme o caso.
- A animação do skeleton respeita `prefers-reduced-motion`.

## Licença

MIT — veja [LICENSE](LICENSE).
