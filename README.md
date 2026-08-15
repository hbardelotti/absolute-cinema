<div align="center">

<img src="public/logo.jpeg" alt="Absolute Cinema" width="220" />

# 🎬 Absolute Cinema

**Sua sala de cinema pessoal, em qualquer lugar.**

Aplicação web full stack para descobrir, organizar e avaliar filmes, com biblioteca pessoal individual por usuário, autenticação segura e persistência em nuvem.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![TMDB API](https://img.shields.io/badge/TMDB-API-01B4E4?logo=themoviedatabase&logoColor=white)](https://www.themoviedb.org/documentation/api)

</div>

---

## 📖 Sobre o projeto

**Absolute Cinema** é uma plataforma de catalogação pessoal de filmes construída em React. Cada usuário cria sua conta, explora um catálogo com mais de 1.000 títulos consumido em tempo real da API do **TMDB** (The Movie Database) e monta sua própria biblioteca, marcando filmes como **"Quero Assistir"** ou **"Assistido"**, com notas de 1 a 5 estrelas e anotações pessoais.

O backend de autenticação e persistência é feito com **Supabase** (Postgres + Row Level Security), com um mecanismo de **fallback para `localStorage`** que mantém a aplicação funcional mesmo sem um projeto Supabase configurado — útil tanto para desenvolvimento local quanto para demonstração do projeto.

## ✨ Funcionalidades

- **Autenticação de usuários** — cadastro e login com senha protegida por hash **SHA-256 + salt** (Web Crypto API), nunca armazenada em texto puro.
- **Exploração de filmes** — busca por título com debounce, filtro por gênero, scroll infinito e listagem dos filmes populares via API do TMDB.
- **Detalhes do filme** — sinopse, nota do TMDB, duração, data de lançamento, gêneros e **onde assistir no Brasil** (streaming, aluguel e compra), integrado com a API de provedores do TMDB.
- **Biblioteca pessoal** — cada usuário tem sua própria coleção, independente e isolada das demais.
- **Avaliação e anotações** — nota pessoal (1 a 5 estrelas) e campo de anotações livres para filmes assistidos.
- **Filtros na biblioteca** — por status (todos / assistidos / quero assistir) e por gênero, com busca por título.
- **Gerenciamento de perfil** — alterar nome de usuário, trocar senha (com validação da senha atual) e excluir conta permanentemente.
- **Confirmações e feedback** — diálogos de confirmação para ações destrutivas (remover filme, editar, sair, deletar conta) e notificações toast de sucesso/erro.
- **Sanitização de entrada** — remoção de `<script>`, `<iframe>`, `<object>` e atributos `on*` em campos de texto livre para mitigar XSS.
- **Interface responsiva** — tema escuro cinematográfico, animações suaves e layout adaptado para mobile e desktop.

## 🖼️ Screenshots

<div align="center">

| Login | Cadastro |
|---|---|
| ![Tela de login](screenshots/Tela%20de%20login.png) | ![Tela de cadastro](screenshots/Tela%20de%20cadastro.png) |

| Página inicial e biblioteca | Filme selecionado |
|---|---|
| ![Biblioteca](screenshots/Biblioteca.png) | ![Filme selecionado](screenshots/Tela%20de%20filme%20selecionado%20na%20opcao%20assisitido.png) |

| Menu de perfil | Confirmação de ação |
|---|---|
| ![ComboBox perfil](screenshots/ComboBox%20perfil.png) | ![Confirmação para remover filme](screenshots/Confirmação%20para%20remover%20filme.png) |

</div>

## 🛠️ Tecnologias utilizadas

**Front-end**
- [React 18](https://react.dev/) — construção da interface com componentes funcionais e hooks.
- [Vite](https://vitejs.dev/) — build tool e servidor de desenvolvimento.
- [Tailwind CSS](https://tailwindcss.com/) — estilização utilitária e tema escuro responsivo.
- [Lucide React](https://lucide.dev/) — ícones SVG.

**Back-end / dados**
- [Supabase](https://supabase.com/) (Postgres) — autenticação de usuários e persistência da biblioteca, com Row Level Security habilitada.
- [TMDB API](https://www.themoviedb.org/documentation/api) — catálogo de filmes, detalhes e disponibilidade em serviços de streaming.
- `localStorage` — cache local e fallback de funcionamento offline / sem backend configurado.

**Qualidade**
- [ESLint](https://eslint.org/) — padronização e lint do código.
- [Playwright](https://playwright.dev/) — suporte a testes end-to-end / captura de screenshots automatizada.

## 🏗️ Arquitetura

```
React (UI)
   │
   ├── src/services/tmdb.js      → integração com a API do TMDB (busca, gêneros, detalhes, provedores)
   ├── src/services/supabase.js  → integração com o Supabase (usuários e biblioteca)
   └── src/utils/auth.js         → orquestra autenticação e persistência:
                                     tenta Supabase primeiro, com fallback e
                                     sincronização automática via localStorage
```

O banco de dados possui duas tabelas principais:

- **`users`** — email (único), nome, hash da senha e salt.
- **`library_items`** — item da biblioteca vinculado ao usuário (`user_email`), com `movie_id`, status (`watched` / `plan_to_watch`), nota pessoal e anotações. Restrição `UNIQUE(user_email, movie_id)` garante um único registro por filme por usuário.

O script de criação das tabelas, índices e políticas de Row Level Security está em [`supabase/migration.sql`](supabase/migration.sql).

## 📁 Estrutura do projeto

```
src/
├── App.jsx                 # Componente raiz e roteamento entre Home/Biblioteca
├── main.jsx                # Entry point da aplicação React
├── index.css                # Estilos globais e animações (Tailwind)
├── components/
│   ├── Auth.jsx              # Telas de login e cadastro
│   ├── Navbar.jsx             # Barra de navegação
│   ├── ProfileMenu.jsx        # Menu de perfil (nome, senha, exclusão de conta)
│   ├── HomeView.jsx           # Exploração/busca de filmes populares
│   ├── LibraryView.jsx        # Biblioteca pessoal com filtros
│   ├── MovieCard.jsx / LibraryMovieCard.jsx  # Cards de filme
│   ├── MovieModal.jsx         # Detalhes do filme + gestão na biblioteca
│   ├── ConfirmDialog.jsx      # Diálogo de confirmação reutilizável
│   └── Toast.jsx              # Notificações
├── services/
│   ├── tmdb.js                # Chamadas à API do TMDB
│   └── supabase.js            # Chamadas ao Supabase
└── utils/
    ├── auth.js                # Autenticação, hashing e persistência híbrida
    ├── genres.js               # Lista e ícones de gêneros
    └── formatDate.js            # Utilitário de formatação de data
supabase/
└── migration.sql             # Schema do banco (tabelas, índices, RLS)
```

## 🚀 Como executar localmente

1. **Clonar o repositório e instalar as dependências**

   ```bash
   git clone <url-do-repositorio>
   cd absolute-cinema
   npm install
   ```

2. **Configurar as variáveis de ambiente**

   Crie um arquivo `.env` a partir do `.env.example`:

   ```bash
   VITE_TMDB_API_KEY=sua_chave_aqui
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
   ```

   - A chave do TMDB é obtida gratuitamente em [themoviedb.org](https://www.themoviedb.org/documentation/api).
   - As credenciais do Supabase vêm do painel do seu projeto em [supabase.com](https://supabase.com/).
   - Sem essas variáveis, a aplicação continua funcional em modo demonstração, usando dados mockados e `localStorage`.

3. **Criar as tabelas no Supabase** (opcional, apenas se for usar persistência em nuvem)

   Execute o conteúdo de [`supabase/migration.sql`](supabase/migration.sql) no SQL Editor do seu projeto Supabase.

4. **Rodar em desenvolvimento**

   ```bash
   npm run dev
   ```

   Acesse `http://localhost:5173`.

5. **Build de produção**

   ```bash
   npm run build
   npm run preview
   ```

## 🔒 Segurança

- Senhas nunca são armazenadas em texto puro: são combinadas com um *salt* aleatório único por usuário e transformadas com **SHA-256** antes de qualquer persistência.
- Campos de texto livre (nome, anotações) passam por sanitização contra *tags* e atributos potencialmente perigosos antes de serem salvos ou exibidos.
- O banco Supabase opera com **Row Level Security** habilitada nas tabelas `users` e `library_items`.

## 📄 Licença

Projeto desenvolvido para fins educacionais e de portfólio pessoal.
