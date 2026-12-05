# Organização do portfólio de sites

Inventário verificado em 04/12/2026. Este documento é administrativo; não altera a aplicação publicada.

## Projetos existentes

| Projeto | Repositório | Branch de referência | Estado |
|---|---|---|---|
| Soberano Sandwiches | [github-project-creator-07](https://github.com/salvatore441/github-project-creator-07) | adequacoes-prioritarias-soberano | Demonstração visual aprovada; verificações CI aprovadas; segurança e E2E pendentes |
| Matriz tecnológica de sites comerciais | A criar (privado) | main | Planejamento; não é uma plataforma já extraída |

A conexão GitHub atual retornou somente o repositório acima. Outros repositórios fora da instalação não foram inventariados.

## Referência preservada do Soberano

- Commit validado: `be2ca42261ecf0b776b3cba9b2349eb594d5ceba`
- [Execução CI: 21 testes, TypeScript, lint e build](https://github.com/salvatore441/github-project-creator-07/actions/runs/47447979346).
- A branch `adequacoes-prioritarias-soberano` permanece intacta para a Lovable.
- Não confundir demonstração com produção homologada. O checkout completo no navegador e a auditoria de arquivos públicos permanecem pendentes.

## Histórico de branches

| Branch | Commit de referência | Função |
|---|---|---|
| main | ac615573b9d0ab300179f146cdfb55fc2e865a1b | Versão antiga; histórico divergente |
| integracao-cardapio-real | 49c3593308757d10a37342f853ed5f13f747c410 | Histórico de importação do cardápio |
| auditoria-soberano | d8ed5848a27ae5ddb5326e73db6ce755845613f9 | Histórico da auditoria |
| adequacoes-prioritarias-soberano | be2ca42261ecf0b776b3cba9b2349eb594d5ceba | Versão atual validada |
| organizacao-portfolio | criada a partir de be2ca42 | Documentação e planejamento, sem alterar o site |

A branch validada estava 75 commits à frente e 7 atrás da main no inventário. Não executar merge ou force-push sem reconciliar esses históricos. Não excluir branches antigas enquanto não houver backup e revisão das dependências.

## Organização recomendada

Um repositório por aplicação de cliente; um repositório privado para a matriz; um repositório privado de documentação do portfólio quando houver mais projetos. Não colocar vários clientes como subpastas no repositório conectado à Lovable.

Estrutura local proposta (cada pasta de projeto tem seu próprio .git):

```
Sites-Comerciais/
  clientes/
    soberano-sandwiches/     # clone do repositório atual, sem mudar a URL
  plataforma/
    plataforma-comercial-core/ # novo repositório privado
  gestao/
    portfolio-sites/          # novo repositório privado, índice e documentação
```

O índice é mantido em [README.md](README.md), o catálogo em [catalogo-funcionalidades.md](catalogo-funcionalidades.md) e o procedimento de migração em [migracao.md](migracao.md). Migrar estes documentos para o repositório privado de gestão após sua criação.

## Política de Git

- main: versão homologada de cada novo repositório.
- feature/<assunto>: desenvolvimento isolado.
- fix/<assunto>: correções.
- release/<versao>: somente quando for útil preparar uma entrega.
- Pull requests e verificações obrigatórias de lint, TypeScript, testes e build antes de integrar.
- Tags vX.Y.Z para versões homologadas; não registrar v1.0.0 antes da revisão final.
- Sem force-push, sem exclusão automática de histórico, sem dados de clientes ou segredos em repositórios compartilhados.
- Projetos novos devem possuir README, .gitignore, instruções de execução, testes e registro de origem/licenças.
- Dados de cada cliente isolados. Configurações e ativos privados nunca entram no core.
