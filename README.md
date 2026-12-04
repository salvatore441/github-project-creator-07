# Soberano Sandwiches

Site responsivo da Soberano Sandwiches, desenvolvido com React, TypeScript, TanStack Start/Router e Vite.

## Funcionalidades

- Cardápio carregado de `public/exportacao_cardapio/cardapio.json`.
- Imagens locais relacionadas aos produtos pelo campo `imagem_local`.
- Filtros por categoria e busca por nome, descrição ou categoria.
- Vitrine com produtos da categoria **Soberano especiais** e destaque principal para o **Top soberano especial**.
- Personalizações somente nos produtos e grupos que realmente possuem opções no JSON exportado.
- Sacola lateral com quantidade, remoção, observações e cálculo do total.
- Montagem de trio com um lanche, um acompanhamento e uma bebida. O total é a soma dos preços individuais; não existe desconto automático cadastrado.
- Checkout com entrega ou retirada, dados do cliente, forma de pagamento e envio da solicitação pelo WhatsApp.
- Validação do pedido mínimo antes do envio.

> O envio abre uma conversa no WhatsApp e não confirma automaticamente o pedido. A equipe deve confirmar disponibilidade, taxa e prazo de entrega e valor final.

## Estrutura principal

- `src/routes/index.tsx`: página, vitrine, cardápio, personalizações, sacola e checkout.
- `src/data/menu.ts`: tipagem e transformação do JSON oficial em produtos usados pela interface.
- `src/styles.css`: identidade visual e estilos responsivos.
- `public/exportacao_cardapio/cardapio.json`: exportação original preservada como fonte dos dados comerciais.
- `public/exportacao_cardapio/cardapio-site.json`: versão reduzida usada pela aplicação, sem metadados desnecessários do fornecedor.
- `scripts/prepare-menu.ts`: gera novamente a versão reduzida a partir da exportação original. O comando `bun run dev` executa essa etapa automaticamente; também é possível rodar `bun run prepare:menu` após atualizar a exportação.
- `public/exportacao_cardapio/imagens/`: imagens locais dos produtos.

## Configurações comerciais

- Número de WhatsApp: constante `whatsapp` em `src/routes/index.tsx`.
- Pedido mínimo: constante `MIN_ORDER_VALUE` em `src/data/menu.ts`.
- Dados e disponibilidade dos produtos: arquivo `public/exportacao_cardapio/cardapio.json`.

Não cadastre preços, adicionais ou personalizações diretamente no componente da página quando esses dados já estiverem no JSON oficial.

## Rodar localmente

Requisito: Bun instalado.

```bash
bun install
bun run dev
```

## Verificações

```bash
bun run test
bun run lint
bun run build
```

Execute os comandos na branch que estiver sendo validada. Mantenha o servidor de desenvolvimento aberto enquanto a aplicação estiver sendo acessada no navegador.
