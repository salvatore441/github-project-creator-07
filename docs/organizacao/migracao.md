# Migração para repositórios independentes

## Antes de migrar

- Manter o Soberano funcionando na branch atual. Confirmar o vínculo da Lovable antes de qualquer mudança de nome, visibilidade ou branch.
- Confirmar que o diretório local está limpo e registrar o commit de referência.
- Preservar um backup local privado; o backup completo inclui o histórico e conteúdos comerciais, portanto não o enviar a serviços públicos.
- O repositório atual está público. Revisar o arquivo de exportação bruto, PDFs e outros dados de origem. Tornar privado, após verificar a conexão Lovable, reduz exposição futura mas não apaga cópias existentes.
- Revisar .gitignore e dependências, evitar segredos no histórico, e revogar credenciais eventualmente expostas.

## Novos repositórios (criação manual necessária)

- plataforma-comercial-core: privado, sem importar o histórico do cliente. Base de código genérica, testes e exemplos fictícios.
- portfolio-sites: privado, documentação de projetos, inventário, roteiro, versões e decisões.
- soberano-sandwiches: nome sugerido para o repositório existente em uma futura renomeação coordenada com Lovable; não criar uma duplicata ou renomear agora.

A criação e alteração de visibilidade/nome de repositório não estão disponíveis pelo conector GitHub usado neste trabalho. O proprietário deve fazê-las na interface GitHub, ou por GitHub CLI autenticado. Confirmar o acesso do conector aos novos repositórios privados.

## Estrutura proposta para a matriz (a implementar)

```
src/
  components/      # UI compartilhada
  modules/
    catalog/
    cart/
    checkout/
    discovery/
    combos/
  config/          # tipo StoreConfig e exemplos fictícios
  themes/          # tokens visuais
  adapters/        # importação e transporte
  routes/
  tests/
scripts/
docs/
.github/workflows/
```

Manter o stack atual inicialmente. Extrair primeiro as funções puras e seus testes. Depois separar catálogo, checkout, configuração e UI. Evitar monorepo complexo antes de validar a segunda loja.

## Publicação e versões

A branch `adequacoes-prioritarias-soberano` é a fonte atual da demonstração. Não integrar a main por conveniência; os históricos divergem. Não publicar uma nova versão do site até a auditoria de segurança e os testes de ponta a ponta. Após aprovação, registrar uma tag anotada na revisão exata validada e documentar a publicação.

Em novos projetos, usar branches feature/fix e PRs para main com CI. Manter o repositório de cliente isolado, as atualizações do core versionadas e as migrações testadas antes de atualizar sites em funcionamento.
