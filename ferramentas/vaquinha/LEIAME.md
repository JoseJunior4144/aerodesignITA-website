# Vaquinha: soma dos extratos da ITAEx

Soma os Pix dos extratos diários da ITAEx sem contar o mesmo Pix duas vezes, junta as doações por fora que já tiveram baixa e monta o ranking por turma do ITA. Grava um `resumo-site.json` só com números e devolve a planilha da ITAEx com a coluna TURMA preenchida.

Este repositório é público, então os dados ficam fora dele, na pasta `vaquinha-dados\` ao lado da pasta do site. A ferramenta se recusa a ler ou gravar dados dentro do repositório. Só usa a biblioteca padrão do Python.

## Rotina diária

O site lê o total, o mural e o ranking da tabela "Doações da vaquinha", no Notion da equipe. Lançar um extrato é pôr nessa tabela os Pix que ainda não estão lá; o site mostra em até dez minutos, sem publicar nada.

1. Salvar o extrato em `vaquinha-dados\extratos\` com a data na frente do nome, por exemplo `2026-12-22_Recebimentos.xlsx`. Os extratos antigos ficam na pasta: um Pix que aparece em dois extratos conta uma vez, porque a soma usa o REFERENCE_ID.
2. Copiar as linhas da tabela do Notion para `vaquinha-dados\saida\notion-atual.json`, com pelo menos Doação, Valor, Baixa, ID do Pix, Turma e Confiança. A consulta devolve até 100 linhas por página: passe todas as páginas, um arquivo para cada.
3. Rodar, de dentro da pasta do site:

   ```
   python -I -B -X utf8 ferramentas\vaquinha\vaquinha.py --notion ..\vaquinha-dados\saida\notion-atual.json
   ```

4. Conferir os avisos no fim do relatório antes de lançar.
5. Criar no Notion as linhas de `saida\notion-novas.json`, que só traz os Pix que faltam. O fim do relatório diz o total que o site deve mostrar depois.
6. Mandar para a ITAEx o arquivo do extrato do dia que está em `saida\itaex\`.

As linhas novas já saem com a turma e a confiança: "Confirmada" se a turma veio no extrato, está no `turmas.csv` ou já foi confirmada no Notion para o mesmo pagador; "Nome igual" se o nome é idêntico ao de um aluno só; "Provável" e "Pista" vão sem turma, com a sugestão ao lado, e só entram no ranking quando alguém confirma no Notion. A ferramenta nunca muda uma linha que já está lá.

O `-I` existe porque os extratos são arquivos baixados. Se a pasta de dados estiver em outro lugar, use `--dados CAMINHO`. `--help` mostra as outras opções.

## Pasta de dados

`extratos\` guarda os .xlsx da ITAEx do jeito que chegaram. Se o cabeçalho da linha 4 mudar, a ferramenta para sem somar nada e mostra o cabeçalho esperado ao lado do encontrado.

`por-fora.csv` é o livro-caixa do que não passa pelo Pix: `data;descricao;valor;origem;doador;turma;pode_divulgar;baixa`, com valor em reais e vírgula nos centavos (`10.360,00`). Só a linha com `baixa` = `sim` entra no total; as outras aparecem como pendentes. Doação que vai chegar pelo Pix não entra aqui, senão conta duas vezes. Quando um lançamento tem o mesmo valor e parte do nome de um Pix, a ferramenta avisa.

`turmas.csv` diz a turma de cada doador: `REFERENCE_ID;data;valor;nome_do_pagador;turma;fonte`. A linha com REFERENCE_ID vale só para aquele Pix. A linha com o REFERENCE_ID vazio e o nome do pagador escrito como no extrato vale para todos os Pix dessa pessoa, inclusive os que ainda vão chegar. Se as duas existirem, vale a do REFERENCE_ID. Sem nenhuma das duas, vale a TURMA que veio preenchida no extrato. As colunas data, valor e fonte servem só para conferência.

A turma se escreve `T29`; `t 29`, `T-29` e `2029` viram `T29`. Um `-` marca quem a equipe conferiu e não é ex-aluno: sai da lista de pendentes e não entra no ranking.

Ao salvar o `turmas.csv` no Excel, o REFERENCE_ID de 12 dígitos vira `1,94534E+11` e perde os últimos dígitos. A ferramenta avisa e ignora essa linha. O mais seguro é editar o arquivo no Bloco de Notas, ou importar a coluna como Texto.

## O que sai em `saida\`

`resumo-site.json` traz meta, arrecadado, percentual, Pix (valor, número de doações e de pagadores), por fora e ranking por turma. Não leva nome de ninguém: no ranking só entram turmas no formato T29, e o resto vai somado em `ranking.outras`. `meta`, `arrecadado` e `ranking.turmas` usam os nomes de `src/data/vaquinha.ts`; cada turma leva também `doacoes`, além de `valor` e `doadores`.

`sem-turma.csv` lista os Pix ainda sem turma, já com as colunas do `turmas.csv`. Para lançar, copie a linha para o `turmas.csv` e preencha a turma.

`itaex\<extrato>_TURMA.xlsx` é a cópia do extrato com a coluna TURMA preenchida. O resto do arquivo fica igual, inclusive CPF e telefone em branco.

## Sugestão de turma pela lista de alunos

Com um `alunos.csv` (`nome;turma`) na pasta de dados, a ferramenta procura cada pagador sem turma na lista. Os nomes são comparados em maiúsculas, sem acento, sem pontuação e sem DE, DA, DO, DAS, DOS e E. O primeiro e o último nome têm de ser iguais; no meio, uma inicial como o "J" de "FULANO J SICRANO" casa com qualquer nome que comece com J, na mesma ordem e com o mesmo número de nomes.

O resultado tem quatro níveis. "certo" é nome idêntico com um aluno só. "provável" casa pelas iniciais com um aluno só. "ambíguo" casa com mais de um aluno, inclusive homônimos, e a ferramenta nunca escolhe entre eles. "sem par" não casa com ninguém.

Os casos prováveis e ambíguos vão para `saida\turmas-para-conferir.csv`, com os candidatos, para a equipe decidir. Os certos só entram no ranking depois de ir para o `turmas.csv`, o que acontece ao rodar com `--gravar-certos` (antes, uma cópia do `turmas.csv` vai para `saida\backup\`).

## Testes

```
python -I -B -X utf8 -m unittest discover -s ferramentas\vaquinha -v
```

Os testes sintéticos usam nomes inventados. Os da amostra real leem `vaquinha-dados\extratos\Recebimentos_AeroDesign.xlsx` (ou o caminho em `VAQUINHA_AMOSTRA`) e são pulados se ela não estiver lá. Com `VAQUINHA_OPENPYXL` apontando para a pasta site-packages do openpyxl, o teste da planilha da ITAEx também abre o arquivo gerado com o openpyxl.
