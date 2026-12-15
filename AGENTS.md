# Diretrizes do Projeto — Catálogo 3D e WebCMS

## Stack Técnica
- Framework: Next.js (App Router) com TypeScript.
- Estilização: Tailwind CSS + shadcn/ui.
- Banco de Dados, Auth e Storage: Supabase (`@supabase/ssr` e `@supabase/supabase-js`).
- Estado da Sacola: Zustand com persistência em `localStorage`.
- Idioma: Toda a interface pública, painel administrativo, rótulos e mensagens devem ser escritos em Português do Brasil (pt-BR).

## Regras de Negócio e UX
- Foco Mobile-First: projetar primariamente para larguras entre 360px e 430px (navegador interno do Instagram), mantendo adaptação limpa para desktop.
- Sem checkout financeiro: não implementar gateways de pagamento, cálculo automático de frete ou cadastro de cliente final.
- Redirecionamento WhatsApp: usar exclusivamente URLs universais no formato `https://wa.me/55DDDNUMERO?text=...` com texto codificado via `encodeURIComponent`. Evitar o esquema `whatsapp://`, que costuma ser bloqueado no WebView do Instagram.
- Variações de Impressão 3D: permitir seleção de atributos por item (ex.: cor do filamento, tamanho ou acabamento) antes da adição à sacola.

## Segurança e Padrões
- Proteger todas as rotas `/admin/*` (exceto `/admin/login`) via `middleware.ts` validando sessão autenticada no Supabase.
- Não expor `SUPABASE_SERVICE_ROLE_KEY` no código executado no navegador.