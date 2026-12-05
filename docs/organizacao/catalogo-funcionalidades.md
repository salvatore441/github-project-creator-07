# Catálogo de funcionalidades e reutilização

Base de referência: Soberano no commit be2ca42. Esta lista classifica o código existente, não implica que os módulos já estejam desacoplados ou prontos para instalação.

| Módulo | Localização atual | Estado | Extração para o core |
|---|---|---|---|
| Tipos de produto e adicionais | src/data/menu.ts | Implementado | Tipos genéricos e adaptador configurável |
| Validação de cardápio e imagens | src/data/menu.ts | Implementado, testado | Separar caminhos, fallback e normalização |
| Importação de dados | scripts/prepare-menu.ts | Implementado | Adaptador por fornecedor; fixtures sintéticas |
| Sacola, IDs e preços | src/data/order.ts | Implementado, testado | Remover nome de combo da marca; manter regras puras |
| Persistência da sacola | src/routes/index.tsx e src/data/order.ts | Implementado; restauração testada | Hook por loja; chave de armazenamento isolada |
| Observações por produto | src/data/order.ts e src/routes/index.tsx | Implementado, lógica testada | Manter limite configurável e separação dos itens |
| Busca e sugestões | src/routes/index.tsx | Implementado | Extrair normalização, filtros e ranking; testar |
| Recomendações por fome | src/routes/index.tsx | Implementado | Regras configuráveis por segmento |
| Combo | src/routes/index.tsx e src/data/order.ts | Implementado; cálculo testado | Grupos configuráveis e validação de composição |
| Carrosséis e destaques | src/routes/index.tsx, src/styles.css | Implementado | Componentes com controles, intervalo e acessibilidade |
| Modal de produto e complementos | src/routes/index.tsx, src/styles.css | Implementado | Componentes com proporções e opções configuráveis |
| Checkout em duas etapas | src/routes/index.tsx | Implementado; E2E pendente | Extrair validação, resumo e transporte de mensagens |
| WhatsApp | src/routes/index.tsx | Implementado; E2E pendente | Configurar destino por loja e modo demonstração |
| Identidade visual e mobile | src/styles.css, src/routes/index.tsx | Implementado, aprovado visualmente | Tokens de tema e seções; manter liberdade de layout |
| Metadados sociais | src/routes/__root.tsx | Configuráveis em parte | Configuração por loja e URL publicada |
| CI e testes | .github/workflows/quality.yml, src/data/*.test.ts, src/test/app-routing.test.tsx | 21 testes aprovados no commit de referência | Reutilizar workflow e testes; ampliar cobertura |

## Conteúdo que permanece exclusivo do Soberano

Nome, marca, slogan, cores finais, contatos, horários, textos, fotos, cardápio, preços, disponibilidade, regras comerciais e endereço de publicação. A exportação original do fornecedor não deve ser incorporada ao core. A pasta public não é local seguro para armazenar dados internos.

## Módulos futuros (não implementados)

- Painel administrativo e autenticação.
- Banco de dados e armazenamento de imagens.
- Gestão de preços, disponibilidade, categorias, destaques e horários.
- Métricas e funil de conversão (clique no WhatsApp não equivale a venda).
- Histórico administrativo e permissões.
- Registro e confirmação de pedidos.
- Integrações autorizadas com sistemas de terceiros.
- Provisionamento de novos sites e, quando necessário, isolamento multi-tenant.

## Critérios de conclusão da matriz

1. A matriz funciona com dados fictícios sem nomes, fotos ou contatos de clientes.
2. Configuração de tema e loja separada da lógica comercial.
3. Testes existentes migrados e aprovados; cobertura ampliada de checkout, busca e importação.
4. Build independente e demonstração funcional.
5. Dois exemplos distintos de configuração sem duplicar a lógica.
6. Documentação de instalação, atualização, migração e limites de responsabilidade.
7. Revisão de segurança, licenças e autorização de conteúdos.

Não copiar a aplicação inteira ou o histórico Git do cliente para o core. A extração deve ser incremental e rastreável ao commit de referência.
