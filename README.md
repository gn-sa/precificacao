# Dashboard Pessoal de Precificação

Painel web estático (zero dependências) para simular orçamentos, gerar propostas em 3 pacotes (Essencial, Completo e Premium), acompanhar clientes e projetar receita recorrente (MRR).

## Funcionalidades

- **Simulador & 3 Pacotes**: cálculo automático com base na tabela de referência, complexidade, porte do cliente, urgência, estratégia de primeiro case e opção de "site grátis" atrelado à recorrência.
- **Gerador de proposta para WhatsApp**: texto pronto com foco em valor antes do preço.
- **Clientes & Recorrência**: pipeline com status (`Em negociação`, `Fechado`, `Recorrente ativo`, `Pausado`), persistido em `localStorage` com exportação e importação em JSON.
- **Projeção de MRR**: simulador de metas mensais e receita recorrente anual.
- **Tabela & Guia Rápido**: referência completa baseada em `tabela-precificacao.md` e `_GUIA-como-precificar.md`.

## Como usar

1. Abra o arquivo `index.html` diretamente no navegador, ou sirva a pasta localmente com qualquer servidor estático:
   ```bash
   npx serve .
   ```
2. Seus dados e metas ficam salvos localmente no navegador (`localStorage`), com opção de backup via **Exportar JSON**.
