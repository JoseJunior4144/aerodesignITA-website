"""Testes da ferramenta da vaquinha.

    python -I -X utf8 -m unittest discover -s ferramentas/vaquinha -v

Os testes sintéticos usam nomes inventados e rodam em qualquer máquina. Os da amostra real
procuram o extrato em VAQUINHA_AMOSTRA ou em ../../../vaquinha-dados/extratos e são pulados
se ele não existir. Nenhum dado real fica neste arquivo: tudo sai da amostra na hora.
Para conferir a planilha da ITAEx também com o openpyxl, aponte VAQUINHA_OPENPYXL para a
pasta site-packages onde ele está.
"""
import contextlib
import csv
import io
import json
import os
import re
import shutil
import sys
import tempfile
import unittest
import zipfile
from decimal import Decimal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vaquinha as v  # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))
AMOSTRA = os.environ.get("VAQUINHA_AMOSTRA") or os.path.join(
    v.pasta_dados_padrao(), "extratos", "Recebimentos_AeroDesign.xlsx")
TEM_AMOSTRA = os.path.isfile(AMOSTRA)

CAB_POR_FORA = ["data", "descricao", "valor", "origem", "doador", "turma", "pode_divulgar", "baixa"]
POR_FORA_SEMEADO = [
    ["2026-12-21", "Inscrição no mundial paga pela ITAEx", "10.360,00", "ITAEx", "", "", "sim", "sim"],
    ["2026-12-21", "3 passagens aéreas", "9.600,00", "Passagens aéreas", "", "", "nao", "sim"],
]


# --------------------------------------------------------------------------- utilitários

def escrever_xlsx(caminho, linhas, aba="sheet0"):
    """xlsx mínimo no layout que o Excel grava: texto compartilhado, número em <v>."""
    sst, idx, rows = [], {}, []
    for i, linha in enumerate(linhas, start=1):
        cels = []
        for j, val in enumerate(linha, start=1):
            if val is None:
                continue
            ref = f"{v.col_letra(j)}{i}"
            if isinstance(val, str):
                if val not in idx:
                    idx[val] = len(sst)
                    sst.append(val)
                cels.append(f'<c r="{ref}" t="s"><v>{idx[val]}</v></c>')
            else:
                cels.append(f'<c r="{ref}"><v>{val}</v></c>')
        rows.append(f'<row r="{i}">{"".join(cels)}</row>')
    ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"'
    rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    partes = {
        "[Content_Types].xml": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Default Extension="xml" ContentType="application/xml"/>'
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>'
            "</Types>"),
        "_rels/.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'<Relationship Id="rId1" Type="{rel}/officeDocument" Target="xl/workbook.xml"/>'
            "</Relationships>"),
        "xl/workbook.xml": (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook {ns} xmlns:r="{rel}">'
            f'<sheets><sheet name="{aba}" sheetId="1" r:id="rId1"/></sheets></workbook>'),
        "xl/_rels/workbook.xml.rels": (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'<Relationship Id="rId1" Type="{rel}/worksheet" Target="worksheets/sheet1.xml"/>'
            f'<Relationship Id="rId2" Type="{rel}/sharedStrings" Target="sharedStrings.xml"/>'
            "</Relationships>"),
        "xl/worksheets/sheet1.xml": (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet {ns}>'
            f'<sheetData>{"".join(rows)}</sheetData></worksheet>'),
        "xl/sharedStrings.xml": (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst {ns}>'
            + "".join(f"<si><t>{s}</t></si>" if s else "<si><t/></si>" for s in sst) + "</sst>"),
    }
    with zipfile.ZipFile(caminho, "w", zipfile.ZIP_DEFLATED) as z:
        for nome, xml in partes.items():
            z.writestr(nome, xml.encode("utf-8"))


def grade_extrato(pix):
    """pix: lista de (data dd-mm-aaaa, nome, ref, valor). Layout da ITAEx."""
    total = sum((Decimal(str(p[3])) for p in pix), Decimal("0"))
    return [
        ["INITIAL_BALANCE", "CREDITS", "DEBITS", "FINAL_BALANCE"],
        ["0,00", total, "0,00", total],
        [""],
        ["RELEASE_DATE", "TRANSACTION_TYPE", "REFERENCE_ID", "Valor", None, "CPF", "TURMA",
         "TELEFONE/E-MAIL"],
    ] + [[d, f"Pix recebido {n}", r, val] for d, n, r, val in pix]


def grade_da_planilha(pl):
    """Planilha lida -> lista de listas para escrever_xlsx, mantendo texto e número."""
    linhas = []
    for i in range(1, pl.ultima_linha() + 1):
        cols = [c for (l, c) in pl.celulas if l == i]
        linha = [None] * (max(cols) if cols else 0)
        for c in cols:
            cel = pl.celulas[(i, c)]
            linha[c - 1] = Decimal(cel.texto) if cel.tipo == "numero" else cel.texto
        linhas.append(linha)
    return linhas


def escrever_csv(caminho, cabecalho, linhas, encoding="utf-8-sig"):
    with open(caminho, "w", encoding=encoding, newline="") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(cabecalho)
        w.writerows(linhas)


def ler_pasta(pasta):
    avisos = v.Avisos()
    extratos = [v.ler_extrato(c, avisos) for c in v.listar_extratos(pasta, avisos)]
    return v.consolidar(extratos, avisos), avisos


def total(cons):
    return sum((p.valor for p in cons.pix), Decimal("0"))


def trocar_no_xlsx(origem, destino, parte, padrao, troca):
    """Cópia do xlsx com uma substituição (regex) dentro de uma parte; o resto fica igual."""
    with zipfile.ZipFile(origem) as zin, zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            dados = zin.read(info.filename)
            if info.filename == parte:
                novo, n = re.subn(padrao, troca, dados.decode("utf-8"), count=1)
                assert n == 1, f"padrão {padrao!r} não achado em {parte}"
                dados = novo.encode("utf-8")
            zout.writestr(info, dados)


class ComPasta(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp(prefix="vaquinha-teste-")
        self.extratos = os.path.join(self.tmp, "extratos")
        os.makedirs(self.extratos)

    def tearDown(self):
        shutil.rmtree(self.tmp, ignore_errors=True)

    def rodar(self, *extra):
        with contextlib.redirect_stdout(io.StringIO()):
            return v.executar(["--dados", self.tmp, *extra])

    def json_site(self):
        with open(os.path.join(self.tmp, "saida", "resumo-site.json"), encoding="utf-8") as f:
            return json.load(f)


# Nomes inventados para os testes sintéticos.
PIX_A = [
    ("16-12-2026", "FULANA DE TESTE", "900000000001", 100),
    ("16-12-2026", "BELTRANO J EXEMPLO", "900000000002", 50.5),
    ("17-12-2026", "CICLANA DA SILVA FICTICIA", "900000000003", 20),
    ("17-12-2026", "FULANA DE TESTE", "900000000004", 30),
]
PIX_NOVOS = [
    ("20-12-2026", "DOADORA NOVA UM", "900000000101", 1200),
    ("20-12-2026", "DOADOR NOVO DOIS", "900000000102", 75.25),
]


# --------------------------------------------------------------------------- sintéticos

class TestExtratoSintetico(ComPasta):
    def test_soma_conta_pix_e_pagadores_distintos(self):
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade_extrato(PIX_A))
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(len(cons.pix), 4)
        self.assertEqual(total(cons), Decimal("200.50"))
        self.assertEqual(len({v.chave_nome(p.pagador) for p in cons.pix}), 3)
        self.assertEqual(list(avisos), [])

    def test_dois_extratos_iguais_nao_dobram(self):
        for nome in ("a.xlsx", "a (1).xlsx"):
            escrever_xlsx(os.path.join(self.extratos, nome), grade_extrato(PIX_A))
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(total(cons), Decimal("200.50"))
        self.assertEqual(cons.repetidas, 4)
        self.assertEqual(avisos.de("conflito"), [])

    def test_sobreposicao_soma_so_os_novos(self):
        escrever_xlsx(os.path.join(self.extratos, "2026-12-19.xlsx"), grade_extrato(PIX_A))
        escrever_xlsx(os.path.join(self.extratos, "2026-12-20.xlsx"),
                      grade_extrato(PIX_A[2:] + PIX_NOVOS))
        cons, _ = ler_pasta(self.extratos)
        self.assertEqual(len(cons.pix), 6)
        self.assertEqual(total(cons), Decimal("200.50") + Decimal("1275.25"))

    def test_mesmo_id_com_valor_diferente_avisa(self):
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade_extrato(PIX_A))
        alterado = [list(p) for p in PIX_A]
        alterado[0][3] = 101
        escrever_xlsx(os.path.join(self.extratos, "b.xlsx"), grade_extrato(alterado))
        cons, avisos = ler_pasta(self.extratos)
        conflitos = avisos.de("conflito")
        self.assertEqual(len(conflitos), 1)
        self.assertIn("900000000001", conflitos[0])
        self.assertIn("valor", conflitos[0])
        self.assertEqual(total(cons), Decimal("200.50"))  # vale o primeiro arquivo

    def test_mesmo_id_com_data_diferente_avisa(self):
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade_extrato(PIX_A))
        alterado = [list(p) for p in PIX_A]
        alterado[1][0] = "18-12-2026"
        escrever_xlsx(os.path.join(self.extratos, "b.xlsx"), grade_extrato(alterado))
        _, avisos = ler_pasta(self.extratos)
        self.assertTrue(any("data" in m and "900000000002" in m for m in avisos.de("conflito")))

    def test_cabecalho_alterado_para_com_erro(self):
        grade = grade_extrato(PIX_A)
        grade[3][3] = "Valor (R$)"
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade)
        with self.assertRaises(v.ErroVaquinha) as ctx:
            ler_pasta(self.extratos)
        self.assertIn("cabeçalho", str(ctx.exception))
        self.assertIn("Valor (R$)", str(ctx.exception))

    def test_coluna_nova_no_cabecalho_para_com_erro(self):
        grade = grade_extrato(PIX_A)
        grade[3].append("OBS")
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade)
        with self.assertRaises(v.ErroVaquinha):
            ler_pasta(self.extratos)

    def test_linha_que_nao_e_pix_recebido_fica_fora(self):
        grade = grade_extrato(PIX_A)
        grade.append(["18-12-2026", "Tarifa bancaria", "900000000099", 5])
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade)
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(total(cons), Decimal("200.50"))
        self.assertEqual(len(avisos.de("fora_do_pix")), 1)
        self.assertIn("Tarifa", avisos.de("fora_do_pix")[0])

    def test_credits_diferente_da_soma_avisa(self):
        grade = grade_extrato(PIX_A)
        grade[1][1] = Decimal("999")
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade)
        _, avisos = ler_pasta(self.extratos)
        self.assertTrue(any("CREDITS" in m for m in avisos.de("extrato")))

    def test_valores_br(self):
        casos = {"10.360,00": "10360.00", "9.600,00": "9600.00", "10360": "10360", "9600.00": "9600.00",
                 "R$ 1.234,5": "1234.5", "10.360": "10360", "1.5": "1.5", "1.2345": None,
                 "abc": None, "": None}
        for texto, esperado in casos.items():
            got = v.decimal_br(texto)
            self.assertEqual(got, Decimal(esperado) if esperado else None, texto)

    def test_dados_dentro_do_repositorio_sao_recusados(self):
        with self.assertRaises(v.ErroVaquinha):
            v.conferir_fora_do_repo(os.path.join(AQUI, "dados"))


class TestPorForaETurmas(ComPasta):
    def preparar(self, por_fora=POR_FORA_SEMEADO, turmas=()):
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade_extrato(PIX_A))
        escrever_csv(os.path.join(self.tmp, "por-fora.csv"), CAB_POR_FORA, por_fora)
        escrever_csv(os.path.join(self.tmp, "turmas.csv"), list(v.COLS_TURMAS), turmas)

    def test_so_baixa_sim_entra_no_total(self):
        pendente = ["2026-12-22", "Promessa de empresa", "5.000,00", "Empresa", "", "", "nao", "nao"]
        self.preparar(POR_FORA_SEMEADO + [pendente])
        saida = self.rodar()
        site = self.json_site()
        self.assertEqual(site["arrecadado"], 200.50 + 19960.00)
        self.assertEqual(site["porFora"], {"valor": 19960.0, "itens": 2})
        self.assertIn("Por fora, pendente    1 itens", saida)

    def test_baixa_invalida_para_com_erro(self):
        self.preparar([["2026-12-21", "x", "10,00", "y", "", "", "sim", "talvez"]])
        with self.assertRaises(v.ErroVaquinha) as ctx:
            self.rodar()
        self.assertIn("linha 2", str(ctx.exception))

    def test_csv_salvo_pelo_excel_em_cp1252(self):
        self.preparar()
        escrever_csv(os.path.join(self.tmp, "por-fora.csv"), CAB_POR_FORA, POR_FORA_SEMEADO,
                     encoding="cp1252")
        saida = self.rodar()
        self.assertEqual(self.json_site()["porFora"]["valor"], 19960.0)
        self.assertIn("Windows-1252", saida)

    def test_turma_por_id_vale_mais_que_por_nome(self):
        self.preparar(turmas=[
            ["", "", "", "fulana de teste", "t 98", ""],      # regra por nome, os dois Pix dela
            ["900000000004", "", "", "", "T-02", ""],         # mas este Pix é de outra turma
            ["900000000002", "", "", "", "1974", ""],
        ])
        self.rodar()
        ranking = {t["turma"]: t for t in self.json_site()["ranking"]["turmas"]}
        self.assertEqual(ranking["T98"], {"turma": "T98", "valor": 100.0, "doadores": 1, "doacoes": 1})
        self.assertEqual(ranking["T02"]["valor"], 30.0)
        self.assertEqual(ranking["T74"]["valor"], 50.5)
        self.assertEqual(self.json_site()["ranking"]["semTurma"], {"valor": 20.0, "doacoes": 1})

    def test_por_fora_com_turma_entra_no_ranking(self):
        linha = ["2026-12-21", "Transferência", "500,00", "TED", "Ex-aluno X", "T10", "nao", "sim"]
        self.preparar(POR_FORA_SEMEADO + [linha])
        self.rodar()
        self.assertEqual(self.json_site()["ranking"]["turmas"][0]["turma"], "T10")

    def test_id_estragado_pelo_excel_avisa(self):
        self.preparar(turmas=[["9,00000E+11", "", "", "", "T98", ""]])
        saida = self.rodar()
        self.assertIn("notação científica", saida)

    def test_nao_ex_aluno_sai_do_sem_turma_e_do_ranking(self):
        self.preparar(turmas=[["900000000003", "", "", "", "-", ""]])
        self.rodar()
        r = self.json_site()["ranking"]
        self.assertEqual(r["naoExAlunos"], {"valor": 20.0, "doacoes": 1})
        self.assertEqual(r["semTurma"]["doacoes"], 3)
        self.assertEqual(r["turmas"], [])

    def test_aviso_de_dupla_contagem(self):
        frus = ["2026-12-21", "Doação", "1.200,00", "transferência", "Doadora Nova", "", "sim", "sim"]
        self.preparar(POR_FORA_SEMEADO + [frus])
        escrever_xlsx(os.path.join(self.extratos, "b.xlsx"), grade_extrato(PIX_NOVOS))
        saida = self.rodar()
        self.assertIn("dupla contagem", saida)
        self.assertIn("900000000101", saida)

    def test_json_sem_nomes(self):
        self.preparar(turmas=[["", "", "", "FULANA DE TESTE", "T98", ""],
                              ["900000000002", "", "", "", "Professores", ""]])
        self.rodar()
        with open(os.path.join(self.tmp, "saida", "resumo-site.json"), encoding="utf-8") as f:
            texto = f.read()
        for _, nome, _, _ in PIX_A:
            self.assertNotIn(nome, texto.upper())
        for proibido in ("ITAEx", "Passagens", "Professores", "Pix recebido"):
            self.assertNotIn(proibido, texto)

        def textos(x):
            if isinstance(x, dict):
                for val in x.values():
                    yield from textos(val)
            elif isinstance(x, list):
                for val in x:
                    yield from textos(val)
            elif isinstance(x, str):
                yield x
        for s in textos(json.loads(texto)):
            self.assertRegex(s, r"^(\d{4}-\d{2}-\d{2}|T\d{2})$")

    def test_planilha_itaex_so_ganha_a_turma(self):
        self.preparar(turmas=[["", "", "", "FULANA DE TESTE", "T98", ""]])
        self.rodar()
        orig = v.ler_xlsx(os.path.join(self.extratos, "a.xlsx"))
        nova = v.ler_xlsx(os.path.join(self.tmp, "saida", "itaex", "a_TURMA.xlsx"))
        diff = {k: c for k, c in nova.celulas.items() if orig.celulas.get(k) != c}
        self.assertEqual({k: c.texto for k, c in diff.items()}, {(5, 7): "T98", (8, 7): "T98"})
        self.assertEqual(set(orig.celulas) - set(nova.celulas), set())


class TestSugestaoPorNome(ComPasta):
    ALUNOS = [
        ["José da Silva Pereira", "T29"],
        ["Maria Aparecida Souza Lima", "T31"],
        ["João Carlos Almeida", "T05"],
        ["João César Almeida", "T12"],
        ["Pedro Henrique Costa", "T20"],
        ["Pedro Henrique Costa", "T22"],
        ["Pedro Henrique Costa", "T20"],  # repetido igual: conta uma vez
    ]

    def indice(self):
        pasta = os.path.join(self.tmp, "alunos.csv")
        escrever_csv(pasta, ["nome", "turma"], self.ALUNOS)
        return v.indexar_alunos(v.ler_alunos(pasta, v.Avisos()))

    def nivel(self, nome):
        return v.sugerir_turma(nome, self.indice()).nivel

    def test_certo(self):
        s = v.sugerir_turma("JOSE DA SILVA PEREIRA", self.indice())
        self.assertEqual((s.nivel, s.candidatos[0].turma), ("certo", "T29"))
        self.assertEqual(self.nivel("Jose Silva Pereira"), "certo")  # partícula não conta

    def test_provavel(self):
        s = v.sugerir_turma("MARIA A S LIMA", self.indice())
        self.assertEqual((s.nivel, s.candidatos[0].turma), ("provável", "T31"))
        self.assertEqual(self.nivel("MARIA A. DE S. LIMA"), "provável")
        self.assertEqual(self.nivel("JOSE S PEREIRA"), "provável")

    def test_ambiguo(self):
        s = v.sugerir_turma("JOAO C ALMEIDA", self.indice())
        self.assertEqual(s.nivel, "ambíguo")
        self.assertEqual({a.turma for a in s.candidatos}, {"T05", "T12"})
        self.assertEqual(self.nivel("PEDRO HENRIQUE COSTA"), "ambíguo")  # homônimos

    def test_sem_par(self):
        self.assertEqual(self.nivel("ANTONIO NOGUEIRA"), "sem par")
        self.assertEqual(self.nivel("J SILVA PEREIRA"), "sem par")         # primeiro nome abreviado
        self.assertEqual(self.nivel("JOSE DA SILVA P"), "sem par")         # último nome abreviado
        self.assertEqual(self.nivel("MARIA S A LIMA"), "sem par")          # iniciais fora de ordem
        self.assertEqual(self.nivel("MARIA APARECIDA LIMA"), "sem par")    # nome do meio a menos
        self.assertEqual(self.nivel("PEREIRA"), "sem par")

    def test_ponta_a_ponta_com_gravar_certos(self):
        pix = [
            ("16-12-2026", "JOSE DA SILVA PEREIRA", "800000000001", 100),
            ("16-12-2026", "MARIA A S LIMA", "800000000002", 40),
            ("17-12-2026", "JOAO C ALMEIDA", "800000000003", 25),
            ("17-12-2026", "ANTONIO NOGUEIRA", "800000000004", 10),
        ]
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade_extrato(pix))
        escrever_csv(os.path.join(self.tmp, "alunos.csv"), ["nome", "turma"], self.ALUNOS)
        escrever_csv(os.path.join(self.tmp, "turmas.csv"), list(v.COLS_TURMAS), [])

        saida = self.rodar()
        self.assertIn("--gravar-certos", saida)
        self.assertEqual(self.json_site()["ranking"]["turmas"], [])  # sugestão não entra sozinha
        with open(os.path.join(self.tmp, "saida", "turmas-para-conferir.csv"), encoding="utf-8-sig") as f:
            conferir = list(csv.DictReader(f, delimiter=";"))
        self.assertEqual([(c["REFERENCE_ID"], c["nivel"], c["turma"]) for c in conferir],
                         [("800000000002", "provável", ""), ("800000000003", "ambíguo", "")])

        self.rodar("--gravar-certos")
        self.assertEqual(self.json_site()["ranking"]["turmas"],
                         [{"turma": "T29", "valor": 100.0, "doadores": 1, "doacoes": 1}])
        with open(os.path.join(self.tmp, "turmas.csv"), encoding="utf-8-sig") as f:
            linhas = list(csv.DictReader(f, delimiter=";"))
        self.assertEqual([(l["REFERENCE_ID"], l["turma"]) for l in linhas], [("800000000001", "T29")])
        self.assertTrue(os.listdir(os.path.join(self.tmp, "saida", "backup")))
        self.rodar("--gravar-certos")  # rodar de novo não duplica
        with open(os.path.join(self.tmp, "turmas.csv"), encoding="utf-8-sig") as f:
            self.assertEqual(len(list(csv.DictReader(f, delimiter=";"))), 1)


class TestNotion(ComPasta):
    """O que falta lançar na tabela "Doações da vaquinha"."""

    PIX = [
        ("16-12-2026", "JOSE DA SILVA PEREIRA", "700000000001", 100),
        ("17-12-2026", "MARIA A S LIMA", "700000000002", 40.1),
        ("17-12-2026", "JOAO C ALMEIDA", "700000000003", 25),
        ("18-12-2026", "ANTONIO NOGUEIRA", "700000000004", 10.2),
        ("19-12-2026", "ANTONIO NOGUEIRA", "700000000005", 5),
        ("19-12-2026", "RITA COMPROVANTE", "700000000006", 7),
    ]

    def linha(self, ref, nome, valor, turma=None, confianca=None, baixa="__YES__"):
        return {"Doação": nome, "Valor": valor, "ID do Pix": ref, "Baixa": baixa, "Turma": turma,
                "Confiança": confianca}

    def preparar(self, notion, turma_no_extrato=None):
        grade = grade_extrato(self.PIX)
        for i, turma in (turma_no_extrato or {}).items():
            grade[4 + i] += [None, None, turma]
        escrever_xlsx(os.path.join(self.extratos, "a.xlsx"), grade)
        escrever_csv(os.path.join(self.tmp, "alunos.csv"), ["nome", "turma"], TestSugestaoPorNome.ALUNOS)
        caminho = os.path.join(self.tmp, "notion.json")
        with open(caminho, "w", encoding="utf-8") as f:
            json.dump(notion, f, ensure_ascii=False)
        relatorio = self.rodar("--notion", caminho)
        with open(os.path.join(self.tmp, "saida", "notion-novas.json"), encoding="utf-8") as f:
            return relatorio, {n["properties"]["ID do Pix"]: n["properties"] for n in json.load(f)}

    def test_so_o_que_falta_com_a_turma_de_cada_um(self):
        relatorio, novas = self.preparar({"results": [
            self.linha(None, "Passagem", 1000, "T90", "Confirmada"),
            self.linha(None, "Promessa sem baixa", 5000, baixa="__NO__"),
            self.linha("700000000004", "ANTONIO NOGUEIRA", 10.2, "T88", "Confirmada"),
        ]}, {5: "t 98"})
        self.assertEqual(sorted(novas), [f"70000000000{i}" for i in (1, 2, 3, 5, 6)])
        resumo = {r[-1]: (n.get("Turma"), n["Confiança"]) for r, n in novas.items()}
        self.assertEqual(resumo, {
            "1": ("T29", "Nome igual"),
            "2": (None, "Provável"),
            "3": (None, "Pista"),
            "5": ("T88", "Confirmada"),  # outra doação de quem já foi confirmado no Notion
            "6": ("T98", "Confirmada"),  # a turma veio no extrato
        })
        self.assertIn("T31", novas["700000000002"]["Sugestão da varredura"])
        self.assertEqual(novas["700000000001"]["date:Data:start"], "2026-12-16")
        self.assertTrue(all(n["Divulgar nome"] == "__NO__" for n in novas.values()))
        self.assertIn("5 Pix para lançar, R$ 177,10", relatorio)
        self.assertIn("o site deve mostrar R$ 1.187,30", relatorio)

    def test_lancar_de_novo_nao_repete(self):
        todos = [self.linha(ref, nome, valor) for _, nome, ref, valor in self.PIX]
        relatorio, novas = self.preparar(todos)
        self.assertEqual(novas, {})
        self.assertIn("0 Pix para lançar", relatorio)

    def test_avisa_diferenca_entre_notion_e_extrato(self):
        relatorio, _ = self.preparar([
            self.linha("700000000001", "JOSE DA SILVA PEREIRA", 101),
            self.linha("700000000002", "MARIA A S LIMA", 40.1),
            self.linha("700000000002", "MARIA A S LIMA", 40.1),
            self.linha("799999999999", "NINGUEM", 1),
        ])
        self.assertIn("R$ 101,00 no Notion e R$ 100,00 no extrato", relatorio)
        self.assertIn("700000000002 está em duas linhas", relatorio)
        self.assertIn("o site deve mostrar R$ 189,30", relatorio)  # 142,10 já lançados + 47,20 novos
        self.assertIn("não estão em nenhum extrato da pasta: 799999999999", relatorio)

    def test_copia_do_notion_sem_o_id_para_com_erro(self):
        incompleta = {"results": [self.linha("700000000001", "JOSE DA SILVA PEREIRA", 100)], "has_more": True}
        for ruim in ([], [{"Valor": 1, "Baixa": "__YES__"}], {"erro": "limite"}, incompleta):
            with self.assertRaises(v.ErroVaquinha):
                self.preparar(ruim)

    def test_turma_do_extrato_ilegivel_avisa_e_fica_sem_turma(self):
        relatorio, novas = self.preparar([self.linha("700000000001", "JOSE DA SILVA PEREIRA", 100)],
                                         {3: "AERO", 5: "-"})
        self.assertIn("não entendi a TURMA 'AERO'", relatorio)
        self.assertEqual(novas["700000000004"]["Confiança"], "Sem par")
        self.assertEqual(novas["700000000006"]["Confiança"], "Sem par")
        self.assertNotIn("TURMA '-'", relatorio)


# --------------------------------------------------------------------------- amostra real

@unittest.skipUnless(TEM_AMOSTRA, f"amostra real não encontrada em {AMOSTRA}")
class TestAmostraReal(ComPasta):
    def copiar_amostra(self, nome="Recebimentos_AeroDesign.xlsx"):
        destino = os.path.join(self.extratos, nome)
        shutil.copyfile(AMOSTRA, destino)
        return destino

    def test_amostra_sozinha(self):
        self.copiar_amostra()
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(len(cons.pix), 20)
        self.assertEqual(total(cons), Decimal("3146.01"))
        self.assertEqual(len({v.chave_nome(p.pagador) for p in cons.pix}), 19)
        self.assertEqual(list(avisos), [])

    def test_amostra_duas_vezes(self):
        self.copiar_amostra("Recebimentos_AeroDesign.xlsx")
        self.copiar_amostra("Recebimentos_AeroDesign (1).xlsx")
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual((len(cons.pix), total(cons), cons.repetidas), (20, Decimal("3146.01"), 20))
        self.assertEqual(avisos.de("conflito"), [])

    def test_extrato_que_repete_parte_da_amostra_e_traz_dois_novos(self):
        self.copiar_amostra()
        grade = grade_da_planilha(v.ler_xlsx(AMOSTRA))
        repetidas = grade[4:14]  # os 10 primeiros Pix da amostra
        novos = [[d, f"Pix recebido {n}", r, Decimal(str(val))] for d, n, r, val in PIX_NOVOS]
        sintetico = grade[:4] + repetidas + novos
        sintetico[1][1] = sintetico[1][3] = sum((l[3] for l in repetidas + novos), Decimal("0"))
        escrever_xlsx(os.path.join(self.extratos, "Recebimentos_dia_seguinte.xlsx"), sintetico)
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(len(cons.pix), 22)
        self.assertEqual(cons.repetidas, 10)
        self.assertEqual(total(cons), Decimal("3146.01") + Decimal("1275.25"))
        self.assertEqual(avisos.de("conflito"), [])

    def test_mesmo_id_com_valor_diferente(self):
        self.copiar_amostra()
        pl = v.ler_xlsx(AMOSTRA)
        ref = pl.texto(5, 3)
        novo = str(Decimal(pl.texto(5, 4)) + 1)
        trocar_no_xlsx(AMOSTRA, os.path.join(self.extratos, "z_alterado.xlsx"), pl.parte,
                       r'(<c r="D5"[^>]*><v>)[^<]*(</v>)', rf"\g<1>{novo}\g<2>")
        cons, avisos = ler_pasta(self.extratos)
        self.assertEqual(total(cons), Decimal("3146.01"))
        conflitos = avisos.de("conflito")
        self.assertEqual(len(conflitos), 1)
        self.assertIn(ref, conflitos[0])
        self.assertIn("valor", conflitos[0])

    def test_cabecalho_alterado(self):
        trocar_no_xlsx(AMOSTRA, os.path.join(self.extratos, "a.xlsx"), "xl/sharedStrings.xml",
                       r"<t>Valor</t>", "<t>Valor (R$)</t>")
        with self.assertRaises(v.ErroVaquinha) as ctx:
            ler_pasta(self.extratos)
        self.assertIn("cabeçalho da linha 4 mudou", str(ctx.exception))

    def test_total_geral_com_por_fora_semeado(self):
        self.copiar_amostra()
        escrever_csv(os.path.join(self.tmp, "por-fora.csv"), CAB_POR_FORA, POR_FORA_SEMEADO)
        escrever_csv(os.path.join(self.tmp, "turmas.csv"), list(v.COLS_TURMAS), [])
        saida = self.rodar()
        self.assertIn("R$ 23.106,01", saida)
        site = self.json_site()
        self.assertEqual(site["arrecadado"], 23106.01)
        self.assertEqual(site["pix"], {"valor": 3146.01, "doacoes": 20, "doadores": 19,
                                       "de": "2026-12-16", "ate": "2026-12-19"})
        texto = json.dumps(site, ensure_ascii=False).upper()
        for p in ler_pasta(self.extratos)[0].pix:
            self.assertNotIn(p.pagador.upper(), texto)

    def test_planilha_itaex_da_amostra(self):
        self.copiar_amostra()
        cons, _ = ler_pasta(self.extratos)
        contagem = {}
        for p in cons.pix:
            contagem[v.chave_nome(p.pagador)] = contagem.get(v.chave_nome(p.pagador), 0) + 1
        recorrente = next(p.pagador for p in cons.pix if contagem[v.chave_nome(p.pagador)] == 2)
        primeiro = cons.pix[0]
        escrever_csv(os.path.join(self.tmp, "turmas.csv"), list(v.COLS_TURMAS),
                     [[primeiro.ref, "", "", "", "T01", ""], ["", "", "", recorrente, "T02", ""]])
        self.rodar()
        destino = os.path.join(self.tmp, "saida", "itaex", "Recebimentos_AeroDesign_TURMA.xlsx")
        orig, nova = v.ler_xlsx(AMOSTRA), v.ler_xlsx(destino)
        diff = {k: c.texto for k, c in nova.celulas.items() if orig.celulas.get(k) != c}
        linhas_recorrente = [p.linha for p in cons.pix if p.pagador == recorrente]
        esperado = {(primeiro.linha, 7): "T01", **{(l, 7): "T02" for l in linhas_recorrente}}
        self.assertEqual(diff, esperado)
        self.assertEqual(set(orig.celulas) - set(nova.celulas), set())
        with zipfile.ZipFile(AMOSTRA) as za, zipfile.ZipFile(destino) as zb:
            self.assertEqual(za.namelist(), zb.namelist())
            for nome in za.namelist():
                if nome != orig.parte:
                    self.assertEqual(za.read(nome), zb.read(nome), nome)

        site_packages = os.environ.get("VAQUINHA_OPENPYXL")
        if site_packages:
            sys.path.append(site_packages)
            import openpyxl
            ws = openpyxl.load_workbook(destino).active
            self.assertEqual(ws.title, "sheet0")
            self.assertEqual(ws.cell(4, 7).value, "TURMA")
            self.assertEqual(ws.cell(primeiro.linha, 7).value, "T01")
            self.assertEqual(ws.cell(primeiro.linha, 4).value, float(primeiro.valor))

    def test_nomes_da_amostra_por_extenso_casam(self):
        """Se a lista de alunos tivesse os pagadores da amostra com o nome inteiro (aqui, cada
        inicial vira um nome inventado), todo Pix casaria como 'certo' ou 'provável'."""
        self.copiar_amostra()
        cons, _ = ler_pasta(self.extratos)
        alunos, turmas = [], {}
        for p in cons.pix:
            k = v.chave_nome(p.pagador)
            if k in turmas:
                continue
            turmas[k] = f"T{len(turmas) + 10:02d}"
            extenso = " ".join(t + "XYZ" if len(t) == 1 else t for t in v.tokens_nome(p.pagador))
            alunos.append([extenso, turmas[k]])
        caminho = os.path.join(self.tmp, "alunos.csv")
        escrever_csv(caminho, ["nome", "turma"], alunos)
        sug = v.sugerir_para_sem_turma(cons.pix, {}, v.ler_alunos(caminho, v.Avisos()))
        niveis = [s.nivel for s in sug.values()]
        self.assertEqual(len(niveis), 20)
        self.assertEqual(niveis.count("ambíguo") + niveis.count("sem par"), 0)
        for ref, s in sug.items():
            pagador = next(p.pagador for p in cons.pix if p.ref == ref)
            self.assertEqual(s.candidatos[0].turma, turmas[v.chave_nome(pagador)])


if __name__ == "__main__":
    unittest.main()
