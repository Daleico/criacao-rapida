# Template Modular Next.js + Vercel Postgres

Base reutilizavel para projetos em Next.js com:

- App Router
- Separacao por responsabilidade (`services` e `components`)
- Consumo de API publica
- Persistencia em Postgres com JSONB

## 1) Stack

- Next.js (App Router)
- React
- Tailwind CSS
- `@vercel/postgres`

## 2) Setup local

### 2.1 Requisitos

- Node.js 20+
- npm 10+
- Banco Postgres configurado (Vercel Postgres/Neon)

### 2.2 Instalar dependencias

```bash
npm install
```

### 2.3 Configurar variaveis de ambiente

1. Copie o arquivo de exemplo:

```bash
cp .env.example .env.local
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

2. Preencha os valores em `.env.local`:

```env
POSTGRES_URL="postgres://user:password@host:5432/database"
NEXT_PUBLIC_API_URL="https://viacep.com.br/ws"
```

## 3) SQL para criar a tabela

Execute no console SQL do banco:

```sql
CREATE TABLE IF NOT EXISTS registros_app (
  id SERIAL PRIMARY KEY,
  termo_busca VARCHAR(255) NOT NULL,
  dados_extraidos JSONB NOT NULL,
  data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## 4) Rodar o projeto

```bash
npm run dev
```

Acesse: `http://localhost:3000`

## 5) Fluxo de teste da API (POST/GET)

As rotas estao em `src/app/api/data/route.ts`.

### 5.1 Testar POST (buscar em API publica e salvar no banco)

Endpoint:

- `POST /api/data`

Body JSON:

```json
{
  "termoBusca": "01001000"
}
```

Exemplo com curl:

```bash
curl -X POST http://localhost:3000/api/data \
  -H "Content-Type: application/json" \
  -d "{\"termoBusca\":\"01001000\"}"
```

Resposta esperada (resumo):

- `success: true`
- `data`: payload retornado pela API publica (ViaCEP por padrao)

### 5.2 Testar GET (listar historico salvo)

Endpoint:

- `GET /api/data`

Exemplo com curl:

```bash
curl http://localhost:3000/api/data
```

Resposta esperada (resumo):

- `success: true`
- `data`: lista ordenada por `data_criacao DESC`

## 6) Estrutura modular

```text
src/
  app/
    api/
      data/
        route.ts
    layout.tsx
    page.tsx
  components/
    DataDisplay.tsx
    SearchForm.tsx
  services/
    apiService.ts
    dbService.ts
```

## 7) Como reciclar para novos projetos

1. Troque a API em `src/services/apiService.ts` (mantendo a funcao generica).
2. Reaproveite `dados_extraidos` em JSONB para qualquer formato de resposta.
3. Ajuste apenas os componentes de UI se quiser outra apresentacao dos dados.
4. Mantenha `route.ts` enxuta, delegando logica para `services`.
