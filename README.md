# AcadEvent — Portal de Eventos Académicos

AcadEvent é uma aplicação web full-stack para gestão de eventos académicos. O objectivo é permitir que estudantes consultem eventos, façam inscrição e recebam bilhetes digitais, enquanto administradores criam, editam, eliminam eventos e acompanham estatísticas.

## Arquitectura

```txt
Frontend React + Vite
        ↓ consome API REST
Backend Node.js + Express em Docker
        ↓ comunica com
Supabase PostgreSQL
```

O frontend não comunica directamente com a base de dados para as operações principais. A lógica de negócio passa pela API REST do backend.

## Tecnologias

- React, Vite, React Router e Axios
- Node.js, Express, JWT, bcrypt, Zod, CORS e dotenv
- Supabase PostgreSQL
- Docker e Docker Compose
- GitHub Pages para publicação do frontend

## Funcionalidades

- Registo, login e perfil do utilizador autenticado
- Protecção de rotas privadas com JWT
- Autorização para administrador
- Lista e detalhes de eventos
- Criação, edição e eliminação de eventos
- Inscrição em eventos com controlo de capacidade
- Bloqueio de inscrição duplicada
- Bilhete digital com código único
- QR Code e PDF do bilhete
- Check-in e validação de entrada
- Estados de presença: inscrito, presente, ausente e cancelado
- Cancelamento de inscrição pelo estudante
- Email de confirmação e lembretes por SMTP
- Recuperação de palavra-passe
- Lista de participantes por evento
- Oradores e agenda de sessões
- Certificado de participação
- Exportação CSV de participantes e relatórios
- Estatísticas avançadas de eventos, inscrições, ocupação e estados
- Gestão de utilizadores e promoção controlada de administradores
- Auditoria de acções administrativas
- Interface responsiva para computador, tablet e telemóvel

## Estrutura

```txt
acad-event/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── App.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── database/
│   └── supabase.sql
└── README.md
```

## Configuração do Supabase

1. Crie um projecto no Supabase.
2. Abra o SQL Editor.
3. Execute o conteúdo de `database/supabase.sql`.
4. Copie a URL do projecto e a chave `service_role`.
5. Use a chave `service_role` apenas no backend.

Se o projecto já existir e precisar aplicar apenas as alterações incrementais, execute os ficheiros em `database/migrations/` pela ordem:

```txt
001_eventos_categoria.sql
002_oradores.sql
003_sessoes.sql
004_recuperacoes_palavra_passe.sql
005_auditoria.sql
```

## Backend com Docker

```bash
cd backend
cp .env.example .env
```

Preencha o ficheiro `.env`:

```env
PORT=3000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5173
JWT_SECRET=uma_chave_longa_e_segura
JWT_EXPIRES_IN=7d
SUPABASE_URL=https://o-seu-projecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=a_sua_chave_service_role
EMAIL_FROM="AcadEvent <nao-responder@acadevent.local>"
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
```

Se `SMTP_HOST` ficar vazio, o backend gera os emails em modo local e mostra o conteúdo nos logs do Docker. Para envio real, preencha as variáveis SMTP do seu provedor de email.

Exemplo com Brevo:

```env
EMAIL_FROM="AcadEvent <email-verificado@exemplo.com>"
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=login_smtp_da_brevo
SMTP_PASS=chave_smtp_da_brevo
```

Inicie a API:

```bash
docker compose up --build
```

A API fica disponível em:

```txt
http://localhost:3000/api
```

Também pode correr localmente sem Docker:

```bash
cd backend
npm install
npm run dev
```

## Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Configure `.env`:

```env
VITE_API_URL=http://localhost:3000/api
VITE_BASE_PATH=/
```

## Publicação no GitHub Pages

No frontend, ajuste o caminho base para o nome do repositório:

```env
VITE_API_URL=https://url-da-api-em-producao/api
VITE_BASE_PATH=/nome-do-repositorio/
```

Depois execute:

```bash
npm run build
npm run deploy
```

## Rotas da API

### Autenticação

```txt
POST /api/auth/registo
POST /api/auth/login
POST /api/auth/recuperar-palavra-passe
POST /api/auth/redefinir-palavra-passe
GET  /api/auth/perfil
PUT  /api/auth/perfil
```

### Eventos

```txt
GET    /api/eventos
GET    /api/eventos/:id
POST   /api/eventos
PUT    /api/eventos/:id
DELETE /api/eventos/:id
```

### Inscrições

```txt
POST /api/inscricoes/:eventoId
GET  /api/inscricoes/minhas
GET  /api/inscricoes/evento/:eventoId
POST /api/inscricoes/check-in/validar
PATCH /api/inscricoes/:id/estado
PATCH /api/inscricoes/:id/cancelar
```

### Administração

```txt
GET /api/admin/estatisticas
GET /api/admin/auditoria
POST /api/admin/eventos/:eventoId/lembretes
GET /api/admin/utilizadores
PATCH /api/admin/utilizadores/:id/perfil
```

## Fluxos de teste recomendados

1. Criar conta de administrador inicial no Supabase ou promover um utilizador pela área administrativa.
2. Criar evento com categoria, oradores e agenda.
3. Criar conta de estudante.
4. Fazer inscrição no evento.
5. Confirmar email de inscrição.
6. Ver bilhete com QR Code e descarregar PDF.
7. Fazer check-in como administrador.
8. Confirmar certificado disponível para o estudante.
9. Exportar participantes em CSV.
10. Enviar lembrete por email.
11. Consultar estatísticas e auditoria.

## Dados de teste

Pode criar utilizadores pela página de registo.

Estudante:

```txt
Nome: Estudante Demo
Email: estudante@acadevent.local
Palavra-passe: 123456
Perfil: estudante
```

Administrador:

```txt
Nome: Administrador Demo
Email: admin@acadevent.local
Palavra-passe: 123456
Perfil: administrador
```

Depois de iniciar sessão como administrador, crie eventos no painel de administração. Em seguida, inicie sessão como estudante e faça inscrições.

## Autor

Projecto criado para fins académicos.
