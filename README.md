# Painel de Projetos de TI — React + Vite + TypeScript

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2-6E9F18?logo=vitest&logoColor=white)
![CI](https://github.com/actions/workflow/status/example/painel-react/CI?label=CI)

Painel de consulta de projetos de TI (suporte, infraestrutura, redes, automação e gestão) com busca por texto, filtros por status e categoria, ordenação e painel de detalhes. Projeto de portfólio focado em uma experiência de consulta clara, rápida e acessível.

## Funcionalidades

- **Busca por texto** em título, descrição, responsável, categoria e tags, sem diferenciar acentos (ex.: buscar `migracao` encontra “Migração…”).
- **Filtros** por status (`Pendente`, `Em andamento`, `Concluído`) e por categoria, com botão para limpar filtros.
- **Ordenação** por título, prazo, prioridade ou progresso.
- **Estados da interface**: carregamento com skeleton, erro com botão “Tentar novamente”, estado vazio quando nenhum projeto corresponde aos filtros e lista de resultados.
- **Detalhes** de cada projeto em modal acessível (fechar com botão, clique fora ou tecla `Esc`).
- **Responsivo**: grade de cards que se adapta de telas largas ao celular, com CSS próprio e sem framework pesado.
- **Acessibilidade básica**: `label` associado a cada campo, foco visível, contagem de resultados com `aria-live` e modal com `role="dialog"`/`aria-modal`.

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

Os testes usam **Vitest + Testing Library + jsdom** e cobrem o comportamento que o usuário vê:

- estado de carregamento enquanto os dados são buscados;
- renderização da lista de projetos;
- busca por texto filtrando os resultados;
- filtro por status;
- estado vazio quando nada corresponde aos filtros;
- abertura e fechamento dos detalhes;
- erro com “Tentar novamente”;
- camada de dados mock e função de filtro/ordenação (incluindo busca sem acentos).

```bash
npm test
```

A integração contínua em `.github/workflows/ci.yml` roda `npm ci`, typecheck, build e testes a cada push e pull request.

## Arquitetura

```text
painel-react/
├── index.html
├── package.json
├── vite.config.ts          # Vite + configuração do Vitest (jsdom)
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── .github/workflows/ci.yml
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

Com a variável definida, `fetchProjetos` faz `fetch` nesse endereço; falhas de rede ou status HTTP de erro são propagados para a interface, que oferece “Tentar novamente”. Removendo a variável, o painel volta ao mock local. Uma API pública como a JSONPlaceholder pode ser usada como ponto de partida, adaptando o retorno para o tipo `Projeto` na camada de dados.

### CSS próprio

Sem framework de UI: o visual usa CSS próprio, leve e responsivo, para manter o bundle pequeno e o código fácil de ler em um projeto de portfólio.

## Acessibilidade

- Cada campo de busca/filtro tem `label` associado via `htmlFor`/`id`.
- A contagem de resultados usa `aria-live="polite"`, para leitores de tela anunciarem mudanças ao filtrar.
- Botões de detalhes têm `aria-label` com o título do projeto.
- O modal usa `role="dialog"` e `aria-modal="true"`, recebe foco ao abrir e fecha com `Esc`.
- Foco visível (`:focus-visible`) em campos e botões.
- Estados de carregamento, vazio e erro usam `role="status"`/`role="alert"` conforme o caso.

## Licença

Uso livre para estudo e portfólio.
