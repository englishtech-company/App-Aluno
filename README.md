# EnglishTech — Área do Aluno

Frontend exclusivo para alunos (Vue 3 + TypeScript + Vite + Pinia), responsivo para celular e desktop.
Consome a mesma API Laravel do painel administrativo (`backend/`), pelos endpoints `/api/student-portal/*`.

## Rodando

```bash
cp .env.example .env   # ajuste VITE_API_PROXY_TARGET se o backend não estiver em :8088
npm install
npm run dev            # http://localhost:5175
npm run build          # type-check + build de produção em dist/
```

## Acesso

- Apenas usuários com role `student` entram. Qualquer outro perfil (admin, professor, superadmin…) é recusado no login e o token é revogado.
- O usuário é vinculado ao cadastro de aluno pelo **e-mail** (mesmo e-mail em `users` e `students`).
- Para liberar um aluno: no painel admin, crie um usuário com o mesmo e-mail do aluno e o role `student`.
- Usuário de demonstração (seed `StudentPortalUserSeeder`): `lucas.silva@email.com` / `12345678`.

## Telas

| Rota | Conteúdo |
|------|----------|
| `/dashboard` | Resumo: próximas aulas, indicadores, financeiro, professor e plano |
| `/lessons` | Próximas aulas, histórico (com filtro de status) e reposições |
| `/financial` | Mensalidades com totais em aberto; `/financial/:id` mostra composição (principal, multa, juros) e pagamentos |
| `/library` | Materiais liberados (por categoria ou direto), com busca e download |
| `/library/:id` | Visualizador do material (PDF com zoom e indicador de página) |
| `/documents` | Contratos, comprovantes e demais documentos, com download |
| `/documents/:id` | Visualizador do documento (PDF ou imagem) |

O visualizador de PDF usa `pdfjs-dist` renderizando em canvas (funciona no celular, onde PDF em iframe não abre bem).
A biblioteca é carregada sob demanda: só é baixada quando o aluno abre um PDF.
| `/terms` | Termos de Uso: leitura e aceite (obrigatório antes de qualquer outra tela) |
| `/profile` | Dados cadastrais, edição de telefone/endereço, matrículas, turmas e troca de senha |

No celular a navegação fica numa barra inferior; no desktop, numa sidebar.

## Estrutura

```
src/
├── lib/api.ts        # cliente HTTP (token em localStorage: englishtech_student_token)
├── lib/portal.ts     # funções dos endpoints /student-portal/*
├── lib/types.ts      # tipos dos payloads
├── lib/format.ts     # moeda, datas, labels de status em PT
├── stores/auth.ts    # sessão; recusa quem não tem role student
├── router/index.ts   # rotas + guard de autenticação
├── layouts/PortalLayout.vue
├── components/       # ícones, badges, estados vazio/erro/loading, paginação, toasts
└── views/
```

## API (backend)

Todos os endpoints exigem `auth:sanctum` + middleware `student.portal` e retornam somente dados do aluno logado.

| Método | Path | Chave |
|--------|------|-------|
| GET | `/student-portal/dashboard` | `dashboard` |
| GET/PUT | `/student-portal/profile` | `profile` |
| GET | `/student-portal/lessons?period=upcoming\|past&status=` | `lessons` (paginado) |
| GET | `/student-portal/makeup-classes` | `makeupClasses` (paginado) + `summary` |
| GET | `/student-portal/charges?status=pending\|paid\|…` | `charges` (paginado) + `summary` |
| GET | `/student-portal/charges/{id}` | `charge` |
| GET | `/student-portal/library?title=` | `libraryMaterials` |
| GET | `/student-portal/library/{id}/download` | arquivo |
| GET | `/student-portal/terms` | `terms` (versão vigente + situação do aceite) |
| POST | `/student-portal/terms/accept` | `terms` (registra IP, dispositivo e hash do texto) |
| GET | `/student-portal/documents` | `documents` |
| GET | `/student-portal/documents/{id}/download` | arquivo |

## Termos de Uso e aceite

- O guard do router (`router/index.ts`) consulta `stores/terms.ts`; sem aceite da versão vigente, o aluno só acessa `/terms`.
- Publicar uma nova versão (painel admin, menu Administrativo > Aceites) exige novo aceite de todos.
- Se não houver versão publicada (ou a consulta falhar), o aluno não é bloqueado.
- Componentes: `TermsContent` (renderiza o texto sem `v-html`; `## ` vira subtítulo) e `TermsStatusCard` (situação no Perfil).
- Backend: tabelas `terms` e `term_acceptances`; texto inicial em `backend/database/seeders/data/terms-of-use.md` (`TermSeeder`).
