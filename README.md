# Workshop CFO — Enquetes ao Vivo

Aplicação de engajamento em tempo real para workshops. Apresentador controla no telão, participantes votam pelo celular.

---

## Estrutura

```
/          → tela do apresentador (telão)
/vote      → tela do participante (celular)
```

---

## Deploy em 4 passos

### 1. Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto gratuito
2. Vá em **SQL Editor** e cole o conteúdo de `supabase-setup.sql` → clique **Run**
3. Vá em **Database → Replication** e habilite as tabelas: `session`, `votes`, `words`
4. Vá em **Project Settings → API** e copie:
   - `Project URL` → será seu `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → será seu `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. GitHub

```bash
git init
git add .
git commit -m "primeiro commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/workshop-cfo.git
git push -u origin main
```

### 3. Vercel

1. Acesse [vercel.com](https://vercel.com) e clique em **Add New Project**
2. Importe o repositório `workshop-cfo` do GitHub
3. Antes de fazer deploy, vá em **Environment Variables** e adicione:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://SEU_PROJETO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = SUA_CHAVE_AQUI
   ```
4. Clique em **Deploy**

### 4. Testar

- Abra `https://seu-projeto.vercel.app` no computador (telão)
- Abra `https://seu-projeto.vercel.app/vote` no celular
- Vote e veja aparecer em tempo real

---

## Uso no workshop

| Ação | Como fazer |
|------|-----------|
| Avançar slide | Seta → do teclado ou botão Próxima |
| Voltar slide | Seta ← do teclado ou botão Anterior |
| Mostrar QR code | Botão "Mostrar QR" no topbar |
| Revelar resultado da enquete | Botão "Revelar resultado" |
| Participantes votam | Escaneiam o QR e acessam /vote |

---

## Slides

| # | Tipo | Pergunta |
|---|------|----------|
| 1 | Nuvem | Qual é sua maior dor no fechamento mensal? |
| 2 | Enquete | Como você usa IA hoje no trabalho? |
| 3 | Enquete | Qual é seu maior receio em adotar IA? |
| 4 | Enquete | Qual frente geraria mais valor imediato? |
| 5 | Enquete | Em quanto tempo você aprova um piloto? |
| 6 | Nuvem | Qual palavra define o potencial disso? |
| 7 | Nuvem | Qual é o obstáculo número 1 na sua empresa? |

---

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (banco + realtime)
- qrcode.react

---

## Variáveis de ambiente

Copie `.env.local.example` para `.env.local` e preencha:

```
NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANONIMA
```
