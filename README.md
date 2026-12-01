# Chapa 07 — Burger & Grill

Landing page responsiva de uma hamburgueria, construída com React, TypeScript, TanStack Start/Router, Vite e Tailwind CSS v4.

## Funcionalidades

- Página institucional com identidade visual da Chapa 07.
- Cardápio com categorias e cards de produtos.
- Sacola interativa: adicionar/remover itens, alterar quantidades e calcular subtotal.
- Campo para observações do pedido.
- Layout responsivo para celular, tablet e desktop.
- Atalho preparado para enviar o pedido pelo WhatsApp.

## Rodar localmente

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
```

Para validar a compilação:

```bash
npm run build
```

## Personalização antes de publicar

O conteúdo atual é uma demonstração. Atualize os produtos, descrições, preços e imagens no array `products`, em `src/routes/index.tsx`.

Para habilitar o envio pelo WhatsApp, informe o número comercial com código do país, DDD e número (somente dígitos) na constante `phone`, dentro da função `sendOrder` no mesmo arquivo. Exemplo de formato: `5511999999999`.

Também substitua os links de Instagram, endereço, horários, áreas de entrega e demais informações de exemplo pelos dados reais da hamburgueria.

As imagens são carregadas do Unsplash e as fontes do Google Fonts; por isso, a página precisa de conexão com a internet para exibir esses recursos externos.

## Estrutura principal

- `src/routes/index.tsx`: página, cardápio, filtros e carrinho.
- `src/routes/__root.tsx`: estrutura raiz, idioma e metadados.
- `src/styles.css`: identidade visual e estilos responsivos.
- `public/favicon.svg`: ícone da aplicação.
