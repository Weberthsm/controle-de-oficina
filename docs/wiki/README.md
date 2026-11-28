# Gerador da wiki

As páginas da [wiki do projeto](https://github.com/Weberthsm/controle-de-oficina/wiki) são geradas por estes arquivos. Assim, as condições e os casos de teste ficam idênticos nas páginas de User Story e nos planos de épico, e as tabelas de automação são calculadas sozinhas.

| Arquivo | O que tem |
|---|---|
| `dados.mjs` | Épicos (descrição, missões exploratórias, testes não funcionais, dados de teste, defeitos conhecidos) e User Stories (critérios de aceitação, condições de teste, casos de teste, endpoints) |
| `automacao.mjs` | Situação da automação por User Story: em que camada cada caso de teste roda e quais arquivos de `tests/` o cobrem |
| `gerar.mjs` | Monta as páginas em Markdown: Home, índice de User Stories, uma página por US, um plano por épico e a barra lateral |

> **Edite os dados aqui, não direto na wiki.** O que for alterado só no site do GitHub é sobrescrito na próxima geração.

## Gerar as páginas

Na raiz do repositório:

```bash
npm run wiki:gerar
```

As páginas são gravadas em `.wiki/` (fora do git). Para gravar em outra pasta: `node docs/wiki/gerar.mjs <pasta>`.

## Publicar na wiki do GitHub

A wiki é um repositório git separado. A forma mais simples é gerar direto dentro de um clone dela:

```bash
# uma vez: clonar a wiki ao lado do projeto
git clone https://github.com/Weberthsm/controle-de-oficina.wiki.git ../controle-de-oficina.wiki

# a cada atualização
node docs/wiki/gerar.mjs ../controle-de-oficina.wiki
cd ../controle-de-oficina.wiki
git add -A
git commit -m "docs: atualiza a wiki"
git push
```

Se uma página for renomeada (campo `pagina` em `dados.mjs`), apague o arquivo antigo no clone da wiki antes do commit.

## Quando uma User Story for automatizada

Inclua a US em `automacao.mjs`:

```js
US03: {
  // camada de cada caso de teste, na ordem dos TCs da US ('API', 'Tela', 'API e tela' ou null)
  casos: ['API e tela', 'API', null /* ... */],
  arquivos: [
    ['tests/ordens/api/andamento-os.api.spec.ts', 'API', 14],
    ['tests/ordens/web/andamento-os.web.spec.ts', 'Tela', 6],
  ],
},
```

Depois gere e publique. A coluna **Automatizado** da página da US, a seção de automação do plano do épico, o índice e a Home passam a mostrar a nova situação.
