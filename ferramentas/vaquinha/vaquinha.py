#!/usr/bin/env python3
"""Soma da vaquinha "Rumo ao Mundial".

Lê os extratos diários da ITAEx (.xlsx), o livro-caixa das doações por fora e o mapa de
turmas, e gera o relatório no terminal, o resumo-site.json (só números) e a planilha da
ITAEx com a coluna TURMA preenchida. Como rodar: LEIAME.md, nesta pasta.

Só biblioteca padrão. Rode com `python -I -X utf8`, porque os extratos são arquivos baixados.
Este arquivo fica num repositório público: aqui entra código, nunca dado.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import os
import re
import shutil
import sys
import unicodedata
import zipfile
from collections import defaultdict
from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal, InvalidOperation
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

META_PADRAO = Decimal("128000.00")
CENTAVO = Decimal("0.01")
LIMITE_XLSX = 200 * 1024 * 1024  # soma das partes descompactadas; trava contra zip-bomba

# Formato do extrato da ITAEx. Se a ITAEx mudar o formato de propósito, é aqui que se ajusta.
SALDO = ("INITIAL_BALANCE", "CREDITS", "DEBITS", "FINAL_BALANCE")
CABECALHO = ("RELEASE_DATE", "TRANSACTION_TYPE", "REFERENCE_ID", "Valor", "", "CPF", "TURMA",
             "TELEFONE/E-MAIL")
LINHA_CABECALHO = 4
COL_DATA, COL_TIPO, COL_REF, COL_VALOR, COL_TURMA = 1, 2, 3, 4, 7
TIPO_PIX = re.compile(r"^\s*pix\s+recebido\b\s*", re.I)

COLS_POR_FORA = ("data", "descricao", "valor", "origem", "doador", "turma", "pode_divulgar",
                 "baixa")
COLS_TURMAS = ("REFERENCE_ID", "data", "valor", "nome_do_pagador", "turma", "fonte")
COLS_ALUNOS = ("nome", "turma")

NAO_EX_ALUNO = "-"  # turma de quem a equipe conferiu e não é ex-aluno: fica fora do ranking
TURMA_DO_SITE = re.compile(r"T\d{2}")
PARTICULAS = frozenset({"DE", "DA", "DO", "DAS", "DOS", "E"})
NIVEIS = ("certo", "provável", "ambíguo", "sem par")


class ErroVaquinha(Exception):
    """Para a execução com uma mensagem para a equipe; nada é gravado."""


class Avisos(list):
    """Avisos que não param a execução, por categoria."""

    TITULOS = {
        "extrato": "Extratos",
        "conflito": "Mesmo REFERENCE_ID com dados diferentes (vale o primeiro arquivo, por nome)",
        "fora_do_pix": "Linhas que não são 'Pix recebido' (ficaram fora da soma)",
        "por_fora": "Livro-caixa por fora",
        "dupla_contagem": "Possível dupla contagem entre o por fora e o Pix",
        "turmas": "turmas.csv",
        "alunos": "alunos.csv",
        "site": "resumo-site.json",
        "notion": "Tabela do Notion",
    }

    def add(self, categoria: str, mensagem: str) -> None:
        self.append((categoria, mensagem))

    def de(self, categoria: str) -> list[str]:
        return [m for c, m in self if c == categoria]


# --------------------------------------------------------------------------- texto e números

def sem_acento(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))


def tokens_nome(nome: str) -> tuple[str, ...]:
    """Maiúsculas, sem acento, sem pontuação e sem as partículas DE, DA, DO, DAS, DOS, E."""
    s = sem_acento(nome or "").upper()
    s = re.sub(r"['´`’]", "", s)
    s = re.sub(r"[^A-Z0-9]+", " ", s)
    return tuple(w for w in s.split() if w not in PARTICULAS)


def chave_nome(nome: str) -> str:
    return " ".join(tokens_nome(nome))


def chave_coluna(s: str) -> str:
    return re.sub(r"\s+", "_", sem_acento(s or "").strip().lower())


_MILHAR_BR = re.compile(r"^-?\d{1,3}(\.\d{3})+$")
_PONTO_DECIMAL = re.compile(r"^-?\d+\.\d{1,2}$")


def decimal_br(texto: str) -> Decimal | None:
    """'10.360,00', '10360,00', '10360', '9600.00' e 'R$ 9.600,00' viram Decimal.
    Ponto seguido de três dígitos é milhar ('10.360' = 10360); outros casos com ponto: None."""
    s = (texto or "").replace("R$", "").replace(" ", "").replace(" ", "").strip()
    if not s:
        return None
    if "," in s:
        s = s.replace(".", "").replace(",", ".")
    elif _MILHAR_BR.match(s):
        s = s.replace(".", "")
    elif "." in s and not _PONTO_DECIMAL.match(s):
        return None
    try:
        return Decimal(s)
    except InvalidOperation:
        return None


def brl(v: Decimal) -> str:
    v = Decimal(v).quantize(CENTAVO, ROUND_HALF_UP)
    s = f"{abs(v):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return ("-" if v < 0 else "") + "R$ " + s


def valor_br(v: Decimal) -> str:
    """Valor para CSV, com vírgula decimal e sem R$."""
    return f"{Decimal(v).quantize(CENTAVO, ROUND_HALF_UP):.2f}".replace(".", ",")


def pct_br(x: Decimal, casas: int = 2) -> str:
    return f"{x:.{casas}f}".replace(".", ",") + "%"


def data_br(d: dt.date | None, bruto: str = "") -> str:
    return d.strftime("%d/%m/%Y") if d else (bruto or "?")


def data_texto(s: str) -> dt.date | None:
    s = (s or "").strip()
    if "T" in s:
        s = s.split("T", 1)[0]
    for fmt in ("%d-%m-%Y", "%d/%m/%Y", "%Y-%m-%d"):
        try:
            return dt.datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    return None


def normalizar_turma(t: str) -> str:
    """'t 29', 'T-29', 'Turma 29', '29' e '2029' viram 'T29'. '-' ou 'nao ita': não é ex-aluno."""
    s = " ".join((t or "").split())
    if not s:
        return ""
    k = sem_acento(s).upper()
    if k in ("-", "NAO ITA"):
        return NAO_EX_ALUNO
    m = re.fullmatch(r"(?:TURMA|T)?\s*[-./]?\s*(\d{2}|\d{4})", k)
    if m:
        return "T" + m.group(1)[-2:]
    return s


# --------------------------------------------------------------------------- leitura de xlsx

@dataclass(frozen=True)
class Celula:
    tipo: str  # "texto", "numero", "bool" ou "erro"
    texto: str


@dataclass
class Planilha:
    caminho: str
    aba: str
    parte: str  # caminho da aba dentro do zip, para regravar a TURMA
    celulas: dict

    def celula(self, linha: int, col: int) -> Celula | None:
        return self.celulas.get((linha, col))

    def texto(self, linha: int, col: int) -> str:
        c = self.celulas.get((linha, col))
        return c.texto.strip() if c else ""

    def ultima_linha(self) -> int:
        return max((linha for linha, _ in self.celulas), default=0)

    def ultima_coluna(self, linha: int) -> int:
        return max((c for (l, c), cel in self.celulas.items() if l == linha and cel.texto.strip()),
                   default=0)


def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def col_num(letras: str) -> int:
    n = 0
    for ch in letras:
        n = n * 26 + ord(ch) - 64
    return n


def col_letra(n: int) -> str:
    s = ""
    while n:
        n, r = divmod(n - 1, 26)
        s = chr(65 + r) + s
    return s


_REF_CELULA = re.compile(r"^([A-Z]{1,3})(\d+)$")


def _texto_rico(el) -> str:
    """Texto de <si> ou <is>: <t> direto ou dentro de <r>; ignora a fonética <rPh>."""
    partes = []
    for c in el:
        nome = _local(c.tag)
        if nome == "t":
            partes.append(c.text or "")
        elif nome == "r":
            partes.extend(t.text or "" for t in c if _local(t.tag) == "t")
    return "".join(partes)


def _resolver(base: str, alvo: str) -> str:
    caminho = alvo[1:] if alvo.startswith("/") else f"{base}/{alvo}"
    partes: list[str] = []
    for p in caminho.split("/"):
        if p == "..":
            if partes:
                partes.pop()
        elif p and p != ".":
            partes.append(p)
    return "/".join(partes)


def _celula(c, compartilhadas: list[str]) -> Celula | None:
    t = c.get("t", "n")
    v = next((x.text for x in c if _local(x.tag) == "v"), None)
    if t == "inlineStr":
        el = next((x for x in c if _local(x.tag) == "is"), None)
        return Celula("texto", _texto_rico(el) if el is not None else "")
    if v is None:
        return None  # célula só com formatação
    if t == "s":
        return Celula("texto", compartilhadas[int(v)])
    if t in ("str", "d"):
        return Celula("texto", v)
    if t == "b":
        return Celula("bool", v)
    if t == "e":
        return Celula("erro", v)
    return Celula("numero", v.strip())


def ler_xlsx(caminho: str) -> Planilha:
    """Lê a primeira aba de um .xlsx só com zipfile e xml."""
    nome = os.path.basename(caminho)
    try:
        with zipfile.ZipFile(caminho) as z:
            if sum(i.file_size for i in z.infolist()) > LIMITE_XLSX:
                raise ErroVaquinha(f"{nome}: grande demais para um extrato; não abri.")
            wb = ET.fromstring(z.read("xl/workbook.xml"))
            abas = [el for el in wb.iter() if _local(el.tag) == "sheet"]
            if not abas:
                raise ErroVaquinha(f"{nome}: a planilha não tem aba.")
            rid = next((v for k, v in abas[0].attrib.items() if _local(k) == "id"), None)
            rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
            alvos = {r.get("Id"): r.get("Target") for r in rels}
            if rid not in alvos:
                raise ErroVaquinha(f"{nome}: não achei a primeira aba dentro do arquivo.")
            parte = _resolver("xl", alvos[rid])
            compartilhadas: list[str] = []
            for r in rels:
                if (r.get("Type") or "").endswith("/sharedStrings"):
                    sst = ET.fromstring(z.read(_resolver("xl", r.get("Target"))))
                    compartilhadas = [_texto_rico(si) for si in sst if _local(si.tag) == "si"]
            folha = ET.fromstring(z.read(parte))
    except ErroVaquinha:
        raise
    except (zipfile.BadZipFile, KeyError, ET.ParseError, OSError) as e:
        raise ErroVaquinha(f"{nome}: não consegui ler como .xlsx ({e}).") from e

    celulas: dict = {}
    dados = next((el for el in folha if _local(el.tag) == "sheetData"), None)
    linha = 0
    try:
        for row in (dados if dados is not None else []):
            if _local(row.tag) != "row":
                continue
            linha = int(row.get("r")) if row.get("r") else linha + 1
            col = 0
            for c in row:
                if _local(c.tag) != "c":
                    continue
                m = _REF_CELULA.match(c.get("r") or "")
                col = col_num(m.group(1)) if m else col + 1
                cel = _celula(c, compartilhadas)
                if cel is not None:
                    celulas[(linha, col)] = cel
    except (ValueError, IndexError) as e:
        raise ErroVaquinha(f"{nome}: célula ilegível na linha {linha} ({e}).") from e
    aba_nome = abas[0].get("name", "")
    return Planilha(caminho, aba_nome, parte, celulas)


# --------------------------------------------------------------------------- extratos

@dataclass
class Pix:
    ref: str
    data: dt.date | None
    data_bruta: str
    valor: Decimal
    pagador: str
    arquivo: str
    linha: int
    turma_extrato: str = ""  # a TURMA que já veio preenchida no extrato da ITAEx


@dataclass
class Extrato:
    caminho: str
    planilha: Planilha
    pix: list
    linhas_ref: dict  # linha -> REFERENCE_ID, para preencher a TURMA na planilha da ITAEx

    @property
    def nome(self) -> str:
        return os.path.basename(self.caminho)


def _decimal_celula(cel: Celula | None) -> Decimal | None:
    if cel is None:
        return None
    if cel.tipo == "numero":
        try:
            return Decimal(cel.texto)
        except InvalidOperation:
            return None
    return decimal_br(cel.texto) if cel.tipo == "texto" else None


def _data_celula(cel: Celula | None) -> dt.date | None:
    if cel is None:
        return None
    if cel.tipo == "numero":  # número de série do Excel
        try:
            return dt.date(1899, 12, 30) + dt.timedelta(days=int(float(cel.texto)))
        except (ValueError, OverflowError):
            return None
    return data_texto(cel.texto)


def _ref_celula(cel: Celula | None) -> str:
    if cel is None:
        return ""
    if cel.tipo == "numero":
        try:
            d = Decimal(cel.texto)
            if d == d.to_integral_value():
                return str(int(d))
        except InvalidOperation:
            pass
    return cel.texto.strip()


def _norm_cab(s: str) -> str:
    return " ".join((s or "").split()).upper()


def conferir_formato(pl: Planilha) -> None:
    nome = os.path.basename(pl.caminho)
    esperado = [_norm_cab(x) for x in CABECALHO]
    achado = [_norm_cab(pl.texto(LINHA_CABECALHO, c)) for c in range(1, len(CABECALHO) + 1)]
    sobra = pl.ultima_coluna(LINHA_CABECALHO) > len(CABECALHO)
    if achado != esperado or sobra:
        mostrar = lambda xs: " | ".join(x if x else "(vazio)" for x in xs)
        encontrado = [pl.texto(LINHA_CABECALHO, c)
                      for c in range(1, max(len(CABECALHO), pl.ultima_coluna(LINHA_CABECALHO)) + 1)]
        dica = ""
        for linha in range(1, min(pl.ultima_linha(), 30) + 1):
            if linha != LINHA_CABECALHO and _norm_cab(pl.texto(linha, 1)) == "RELEASE_DATE":
                dica = f"\n  RELEASE_DATE apareceu na linha {linha}: a ITAEx pode ter mexido nas linhas."
        raise ErroVaquinha(
            f"{nome}: o cabeçalho da linha {LINHA_CABECALHO} mudou, então o formato do extrato "
            f"pode ter mudado.\n"
            f"  esperado:   {mostrar(CABECALHO)}\n"
            f"  encontrado: {mostrar(encontrado)}{dica}\n"
            f"Nada foi somado nem gravado. Confira o arquivo com a ITAEx; se o formato novo for "
            f"de propósito, ajuste CABECALHO em vaquinha.py.")
    saldo = [_norm_cab(pl.texto(1, c)) for c in range(1, 5)]
    if saldo != list(SALDO):
        raise ErroVaquinha(
            f"{nome}: a linha 1 mudou (esperado {' | '.join(SALDO)}; encontrado "
            f"{' | '.join(x or '(vazio)' for x in saldo)}). Nada foi somado nem gravado.")


def ler_extrato(caminho: str, avisos: Avisos) -> Extrato:
    pl = ler_xlsx(caminho)
    conferir_formato(pl)
    nome = os.path.basename(caminho)
    if pl.aba != "sheet0":
        avisos.add("extrato", f"{nome}: a aba se chama '{pl.aba}', não 'sheet0'. Li a primeira aba.")
    pix: list[Pix] = []
    linhas_ref: dict[int, str] = {}
    for linha in range(LINHA_CABECALHO + 1, pl.ultima_linha() + 1):
        textos = [pl.texto(linha, c) for c in (COL_DATA, COL_TIPO, COL_REF, COL_VALOR)]
        if not any(textos):
            continue  # linha vazia ou só com formatação
        tipo = textos[1]
        ref = _ref_celula(pl.celula(linha, COL_REF))
        if ref:
            linhas_ref[linha] = ref
        if not TIPO_PIX.match(tipo):
            avisos.add("fora_do_pix", f"{nome}, linha {linha}: {textos[0] or '(sem data)'} | "
                                      f"{tipo or '(sem tipo)'} | {ref or '(sem ID)'} | {textos[3]}")
            continue
        valor = _decimal_celula(pl.celula(linha, COL_VALOR))
        if not ref:
            avisos.add("extrato", f"{nome}, linha {linha}: Pix sem REFERENCE_ID ficou fora da "
                                  f"soma (valor {textos[3] or 'vazio'}).")
            continue
        if valor is None or valor <= 0:
            avisos.add("extrato", f"{nome}, linha {linha}: Pix {ref} com valor '{textos[3]}' "
                                  f"ficou fora da soma.")
            continue
        data_cel = pl.celula(linha, COL_DATA)
        data = _data_celula(data_cel)
        if data is None:
            avisos.add("extrato", f"{nome}, linha {linha}: data '{textos[0]}' ilegível no Pix "
                                  f"{ref}; somei mesmo assim.")
        turma_bruta = pl.texto(linha, COL_TURMA)
        turma = normalizar_turma(turma_bruta)
        if turma == NAO_EX_ALUNO:
            turma = ""  # traço no extrato é célula vazia, não a conferência da equipe
        if turma and not TURMA_DO_SITE.fullmatch(turma):
            avisos.add("extrato", f"{nome}, linha {linha}: não entendi a TURMA '{turma_bruta}' do "
                                  f"Pix {ref}; ficou sem turma.")
            turma = ""
        pix.append(Pix(ref, data, textos[0], valor.quantize(CENTAVO, ROUND_HALF_UP),
                       TIPO_PIX.sub("", tipo).strip(), nome, linha, turma))
    credits = _decimal_celula(pl.celula(2, 2))
    soma = sum((p.valor for p in pix), Decimal("0"))
    if credits is None:
        avisos.add("extrato", f"{nome}: CREDITS (B2) ilegível; não deu para conferir a soma.")
    elif credits.quantize(CENTAVO) != soma:
        avisos.add("extrato", f"{nome}: os Pix recebidos somam {brl(soma)}, mas CREDITS diz "
                              f"{brl(credits)}.")
    return Extrato(caminho, pl, pix, linhas_ref)


def listar_extratos(pasta: str, avisos: Avisos) -> list[str]:
    if not os.path.isdir(pasta):
        raise ErroVaquinha(f"Pasta de extratos não encontrada: {pasta}")
    arquivos = []
    for n in sorted(os.listdir(pasta), key=str.lower):
        caminho = os.path.join(pasta, n)
        if not os.path.isfile(caminho) or n.startswith("~$") or n.startswith("."):
            continue  # ~$ é a trava que o Excel cria com o arquivo aberto
        if n.lower().endswith(".xlsx"):
            arquivos.append(caminho)
        else:
            avisos.add("extrato", f"{n}: ignorado, só leio .xlsx.")
    if not arquivos:
        raise ErroVaquinha(f"Nenhum extrato .xlsx em {pasta}")
    return arquivos


@dataclass
class Consolidado:
    extratos: list
    pix: list  # um por REFERENCE_ID, na ordem de leitura
    repetidas: int


def consolidar(extratos: list[Extrato], avisos: Avisos) -> Consolidado:
    vistos: dict[str, Pix] = {}
    unicos: list[Pix] = []
    repetidas = 0
    for ex in extratos:
        for p in ex.pix:
            ant = vistos.get(p.ref)
            if ant is None:
                vistos[p.ref] = p
                unicos.append(p)
                continue
            repetidas += 1
            ant.turma_extrato = ant.turma_extrato or p.turma_extrato
            dif = []
            if p.valor != ant.valor:
                dif.append(f"valor {brl(ant.valor)} x {brl(p.valor)}")
            if (p.data, "" if p.data else p.data_bruta) != (ant.data, "" if ant.data else ant.data_bruta):
                dif.append(f"data {data_br(ant.data, ant.data_bruta)} x {data_br(p.data, p.data_bruta)}")
            if chave_nome(p.pagador) != chave_nome(ant.pagador):
                dif.append("nome do pagador diferente")
            if dif:
                avisos.add("conflito", f"REFERENCE_ID {p.ref}: {'; '.join(dif)} "
                                       f"({ant.arquivo} linha {ant.linha} x {p.arquivo} linha {p.linha}).")
            elif p.arquivo == ant.arquivo:
                avisos.add("extrato", f"{p.arquivo}: REFERENCE_ID {p.ref} aparece duas vezes "
                                      f"(linhas {ant.linha} e {p.linha}); contei uma vez.")
    return Consolidado(extratos, unicos, repetidas)


# --------------------------------------------------------------------------- CSVs da equipe

def ler_csv(caminho: str, avisos: Avisos, categoria: str) -> tuple[list[str], list[tuple[int, list[str]]]]:
    """Devolve (cabeçalho, [(nº da linha, campos)]). UTF-8; se falhar, Windows-1252 com aviso."""
    nome = os.path.basename(caminho)
    with open(caminho, "rb") as f:
        bruto = f.read()
    try:
        texto = bruto.decode("utf-8-sig")
    except UnicodeDecodeError:
        texto = bruto.decode("cp1252")
        avisos.add(categoria, f"{nome} não está em UTF-8; li como Windows-1252, que é como o "
                              f"Excel salva o CSV comum. Ao salvar, prefira 'CSV UTF-8'.")
    linhas = list(csv.reader(io.StringIO(texto, newline=""), delimiter=";"))
    if not linhas:
        raise ErroVaquinha(f"{nome} está vazio; falta pelo menos o cabeçalho.")
    corpo = [(i, campos) for i, campos in enumerate(linhas[1:], start=2)
             if any(c.strip() for c in campos)]
    return linhas[0], corpo


def _indices(cabecalho: list[str], nome: str, obrigatorias, alguma=()) -> dict[str, int]:
    idx = {chave_coluna(c): i for i, c in enumerate(cabecalho)}
    faltam = [c for c in obrigatorias if chave_coluna(c) not in idx]
    if alguma and not any(chave_coluna(c) in idx for c in alguma):
        faltam.append(" ou ".join(alguma))
    if faltam:
        dica = " O separador tem de ser ponto e vírgula (;)." if len(cabecalho) == 1 else ""
        raise ErroVaquinha(f"{nome}: falta a coluna {', '.join(faltam)} no cabeçalho "
                           f"(veio: {';'.join(cabecalho)}).{dica}")
    return idx


def _campo(campos: list[str], idx: dict[str, int], coluna: str) -> str:
    i = idx.get(chave_coluna(coluna))
    return campos[i].strip() if i is not None and i < len(campos) else ""


@dataclass
class ItemPorFora:
    linha: int
    data: dt.date
    descricao: str
    valor: Decimal
    origem: str
    doador: str
    turma: str
    pode_divulgar: bool
    baixa: bool


def _sim_nao(texto: str, campo: str, onde: str) -> bool:
    k = sem_acento(texto).strip().lower()
    if k in ("sim", "s"):
        return True
    if k in ("nao", "n", ""):
        return False
    raise ErroVaquinha(f"{onde}: {campo} tem de ser sim ou nao (veio '{texto}').")


def ler_por_fora(caminho: str, avisos: Avisos) -> list[ItemPorFora]:
    nome = os.path.basename(caminho)
    if not os.path.isfile(caminho):
        avisos.add("por_fora", f"{caminho} não existe; o por fora entrou como zero.")
        return []
    cab, corpo = ler_csv(caminho, avisos, "por_fora")
    idx = _indices(cab, nome, COLS_POR_FORA)
    itens = []
    vistos = set()
    for n, campos in corpo:
        onde = f"{nome}, linha {n}"
        g = lambda c: _campo(campos, idx, c)
        data = data_texto(g("data"))
        if data is None:
            raise ErroVaquinha(f"{onde}: data '{g('data')}' ilegível. Use AAAA-MM-DD ou DD/MM/AAAA.")
        valor = decimal_br(g("valor"))
        if valor is None or valor <= 0:
            raise ErroVaquinha(f"{onde}: valor '{g('valor')}' ilegível. Use vírgula nos "
                               f"centavos, ex.: 10.360,00")
        item = ItemPorFora(n, data, g("descricao"), valor.quantize(CENTAVO, ROUND_HALF_UP),
                           g("origem"), g("doador"), normalizar_turma(g("turma")),
                           _sim_nao(g("pode_divulgar"), "pode_divulgar", onde),
                           _sim_nao(g("baixa"), "baixa", onde))
        chave = (item.data, chave_nome(item.descricao), item.valor)
        if chave in vistos:
            avisos.add("por_fora", f"{onde} repete data, descrição e valor de uma linha anterior. "
                                   f"Se for a mesma doação, apague uma das duas.")
        vistos.add(chave)
        itens.append(item)
    return itens


def checar_dupla_contagem(itens: list[ItemPorFora], pix: list[Pix], avisos: Avisos) -> None:
    """Doação lançada por fora que também chegou pelo Pix: mesmo valor e um nome em comum."""
    for it in itens:
        palavras = {w for w in tokens_nome(it.doador) if len(w) >= 3}
        if not it.baixa or not palavras:
            continue
        for p in pix:
            if p.valor == it.valor and palavras & set(tokens_nome(p.pagador)):
                avisos.add("dupla_contagem",
                           f"por-fora.csv linha {it.linha} ({brl(it.valor)}) tem o mesmo valor e "
                           f"parte do nome do Pix {p.ref} de {data_br(p.data, p.data_bruta)}. Se for a "
                           f"mesma doação, tire a linha do por-fora.csv: o Pix já soma.")


@dataclass
class RegrasTurma:
    por_ref: dict
    por_nome: dict  # chave_nome(nome) -> turma


_NOTACAO_CIENTIFICA = re.compile(r"^\d+([.,]\d+)?[eE][+-]?\d+$")


def _limpar_ref(texto: str) -> str:
    s = texto.strip()
    m = re.fullmatch(r'="(.*)"', s)  # truque do Excel para manter texto
    if m:
        s = m.group(1)
    return s.lstrip("'").strip()


def ler_turmas(caminho: str, avisos: Avisos) -> RegrasTurma:
    regras = RegrasTurma({}, {})
    nome = os.path.basename(caminho)
    if not os.path.isfile(caminho):
        avisos.add("turmas", f"{caminho} não existe; ninguém tem turma ainda.")
        return regras
    cab, corpo = ler_csv(caminho, avisos, "turmas")
    idx = _indices(cab, nome, ("turma",), alguma=("REFERENCE_ID", "nome_do_pagador"))
    for n, campos in corpo:
        turma = normalizar_turma(_campo(campos, idx, "turma"))
        if not turma:
            continue  # linha copiada do sem-turma.csv e ainda não preenchida
        ref = _limpar_ref(_campo(campos, idx, "REFERENCE_ID"))
        pagador = _campo(campos, idx, "nome_do_pagador")
        if ref and _NOTACAO_CIENTIFICA.match(ref):
            avisos.add("turmas", f"{nome}, linha {n}: o REFERENCE_ID virou '{ref}' (o Excel salvou "
                                 f"em notação científica e perdeu dígitos). Linha ignorada; corrija "
                                 f"o número num editor de texto ou formate a coluna como Texto.")
            continue
        if ref:
            destino, chave, rotulo = regras.por_ref, ref, f"REFERENCE_ID {ref}"
        elif chave_nome(pagador):
            destino, chave, rotulo = regras.por_nome, chave_nome(pagador), f"o nome da linha {n}"
        else:
            avisos.add("turmas", f"{nome}, linha {n}: tem turma mas não tem REFERENCE_ID nem nome.")
            continue
        if chave in destino and destino[chave] != turma:
            avisos.add("turmas", f"{nome}, linha {n}: {rotulo} já tinha a turma {destino[chave]}; "
                                 f"mantive a primeira e ignorei {turma}.")
            continue
        destino.setdefault(chave, turma)
    return regras


def atribuir_turmas(pix: list[Pix], regras: RegrasTurma) -> dict[str, str]:
    """REFERENCE_ID -> turma. Vale a linha por REFERENCE_ID, depois a linha por nome e, por
    último, a TURMA que veio no extrato."""
    return {p.ref: regras.por_ref.get(p.ref) or regras.por_nome.get(chave_nome(p.pagador))
            or p.turma_extrato for p in pix}


def conferir_regras_sem_uso(regras: RegrasTurma, pix: list[Pix], avisos: Avisos) -> None:
    refs = {p.ref for p in pix}
    nomes = {chave_nome(p.pagador) for p in pix}
    for ref in regras.por_ref:
        if ref not in refs:
            avisos.add("turmas", f"REFERENCE_ID {ref} não está em nenhum extrato da pasta "
                                 f"(erro de digitação ou extrato que saiu da pasta?).")
    sem_par = sum(1 for k in regras.por_nome if k not in nomes)
    if sem_par:
        avisos.add("turmas", f"{sem_par} linha(s) por nome não casam com nenhum pagador dos extratos.")


# --------------------------------------------------------------------------- sugestão pela lista de alunos

@dataclass(frozen=True)
class Aluno:
    nome: str
    tokens: tuple
    turma: str


@dataclass
class Sugestao:
    nivel: str  # um de NIVEIS
    candidatos: tuple = ()

    def texto_candidatos(self) -> str:
        return " | ".join(f"{a.turma}: {a.nome}" for a in self.candidatos)


def ler_alunos(caminho: str, avisos: Avisos) -> list[Aluno] | None:
    """None quando não há alunos.csv: a sugestão por nome fica desligada."""
    if not caminho or not os.path.isfile(caminho):
        return None
    nome = os.path.basename(caminho)
    cab, corpo = ler_csv(caminho, avisos, "alunos")
    idx = _indices(cab, nome, COLS_ALUNOS)
    vistos = set()
    alunos = []
    for n, campos in corpo:
        nome_aluno = _campo(campos, idx, "nome")
        turma = normalizar_turma(_campo(campos, idx, "turma"))
        toks = tokens_nome(nome_aluno)
        if len(toks) < 2 or not TURMA_DO_SITE.fullmatch(turma):
            avisos.add("alunos", f"{nome}, linha {n}: precisa de nome e sobrenome e de turma no "
                                 f"formato T29; linha ignorada.")
            continue
        if (toks, turma) in vistos:
            continue  # a mesma pessoa listada duas vezes
        vistos.add((toks, turma))
        alunos.append(Aluno(" ".join(nome_aluno.split()), toks, turma))
    return alunos


def casar_nomes(pagador: tuple, aluno: tuple) -> str | None:
    """'exato', 'iniciais' ou None. Primeiro e último nome por extenso; no meio, uma inicial
    casa com qualquer nome que comece com aquela letra, na mesma ordem."""
    if len(pagador) < 2 or len(pagador) != len(aluno):
        return None
    if pagador == aluno:
        return "exato"
    if pagador[0] != aluno[0] or pagador[-1] != aluno[-1]:
        return None
    if len(pagador[0]) < 2 or len(pagador[-1]) < 2:
        return None
    for a, b in zip(pagador[1:-1], aluno[1:-1]):
        if a == b or (len(a) == 1 and b.startswith(a)) or (len(b) == 1 and a.startswith(b)):
            continue
        return None
    return "iniciais"


def indexar_alunos(alunos: list[Aluno]) -> dict:
    indice = defaultdict(list)
    for a in alunos:
        indice[(a.tokens[0], a.tokens[-1], len(a.tokens))].append(a)
    return indice


def sugerir_turma(nome_pagador: str, indice: dict) -> Sugestao:
    """Nunca escolhe entre homônimos: mais de um aluno casando é 'ambíguo'."""
    tp = tokens_nome(nome_pagador)
    if len(tp) < 2:
        return Sugestao("sem par")
    casos = [(a, k) for a in indice.get((tp[0], tp[-1], len(tp)), ())
             if (k := casar_nomes(tp, a.tokens))]
    if not casos:
        return Sugestao("sem par")
    if len(casos) > 1:
        return Sugestao("ambíguo", tuple(a for a, _ in casos))
    aluno, tipo = casos[0]
    return Sugestao("certo" if tipo == "exato" else "provável", (aluno,))


def sugerir_para_sem_turma(pix: list[Pix], turma_de: dict, alunos: list[Aluno]) -> dict[str, Sugestao]:
    """REFERENCE_ID -> Sugestao, só para os Pix ainda sem turma."""
    indice = indexar_alunos(alunos)
    por_nome: dict[str, Sugestao] = {}
    saida = {}
    for p in pix:
        if turma_de.get(p.ref):
            continue
        k = chave_nome(p.pagador)
        if k not in por_nome:
            por_nome[k] = sugerir_turma(p.pagador, indice)
        saida[p.ref] = por_nome[k]
    return saida


# --------------------------------------------------------------------------- Notion

# A tabela "Doações da vaquinha" do Notion é de onde o site lê. A ferramenta não fala com o
# Notion: recebe uma cópia das linhas de lá e devolve as que faltam lançar.
TURMA_VALE_NO_SITE = ("Confirmada", "Nome igual")


def ler_notion(caminhos: list[str]) -> list[dict]:
    """Cópia em JSON das linhas da tabela, um arquivo por página da consulta: cada um é uma lista
    ou {"results": [...], "has_more": ...}. Cópia incompleta para com erro, porque o Pix que falta
    nela pareceria novo e seria lançado de novo."""
    linhas, com_mais = [], 0
    for caminho in caminhos:
        nome = os.path.basename(caminho)
        try:
            with open(caminho, encoding="utf-8-sig") as f:
                dados = json.load(f)
        except (OSError, ValueError) as e:
            raise ErroVaquinha(f"Não consegui ler {nome}: {e}") from e
        pagina = dados.get("results") if isinstance(dados, dict) else dados
        if not isinstance(pagina, list) or not all(isinstance(x, dict) for x in pagina):
            raise ErroVaquinha(f"{nome}: esperava uma lista de linhas da tabela do Notion.")
        com_mais += bool(isinstance(dados, dict) and dados.get("has_more"))
        linhas += pagina
    if com_mais >= len(caminhos):
        raise ErroVaquinha("A cópia do Notion está incompleta: falta a última página da consulta.")
    for coluna in ("ID do Pix", "Valor", "Baixa"):
        if not any(x.get(coluna) for x in linhas):
            raise ErroVaquinha(f"A cópia do Notion não traz a coluna '{coluna}'.")
    return linhas


def _valor_notion(linha: dict) -> Decimal:
    return Decimal(str(linha.get("Valor") or 0)).quantize(CENTAVO, ROUND_HALF_UP)


def linhas_para_notion(pix: list[Pix], turma_de: dict, alunos: list[Aluno] | None,
                       notion: list[dict], avisos: Avisos) -> tuple[list[dict], Decimal]:
    """As linhas que faltam no Notion, no formato da tabela, e o total que o site deve mostrar
    depois de lançadas. O Pix que já está lá não é tocado: a turma confirmada lá não se perde."""
    lancados = {}
    turmas_por_nome = defaultdict(set)
    for x in notion:
        ref = _limpar_ref(str(x.get("ID do Pix") or ""))
        if ref and ref in lancados:
            avisos.add("notion", f"o Pix {ref} está em duas linhas do Notion; o site conta uma. Apague a repetida.")
        if ref:
            lancados[ref] = x
        if x.get("Turma") and x.get("Confiança") in TURMA_VALE_NO_SITE:
            turmas_por_nome[chave_nome(str(x.get("Doação") or ""))].add((x["Turma"], x["Confiança"]))

    refs = {p.ref for p in pix}
    fora = [r for r in lancados if r not in refs]
    if fora:
        avisos.add("notion", f"{len(fora)} Pix do Notion não estão em nenhum extrato da pasta: {', '.join(fora)}.")

    indice = indexar_alunos(alunos or [])
    novas = []
    for p in sorted(pix, key=lambda p: (p.data or dt.date.min, p.ref)):
        if p.ref in lancados:
            la = _valor_notion(lancados[p.ref])
            if la != p.valor:
                avisos.add("notion", f"Pix {p.ref}: {brl(la)} no Notion e {brl(p.valor)} no extrato.")
            continue
        s = sugerir_turma(p.pagador, indice)
        antes = turmas_por_nome.get(chave_nome(p.pagador), set())
        turma = turma_de.get(p.ref) or ""
        nome_igual = s.nivel == "certo"
        campos = {"Confiança": "Sem par"}
        if turma == NAO_EX_ALUNO:
            campos = {"Turma": "De fora", "Confiança": "Confirmada"}
        elif TURMA_DO_SITE.fullmatch(turma):
            so_o_nome = nome_igual and s.candidatos[0].turma == turma and p.turma_extrato != turma
            campos = {"Turma": turma, "Confiança": "Nome igual" if so_o_nome else "Confirmada"}
            if p.turma_extrato == turma:
                campos["Observação"] = "Turma veio no extrato da ITAEx."
        elif len({t for t, _ in antes}) == 1:
            t, confianca = sorted(antes)[0]  # "Confirmada" vem antes de "Nome igual"
            campos = {"Turma": t, "Confiança": confianca,
                      "Observação": "Turma de outra doação do mesmo pagador."}
        elif nome_igual:
            campos = {"Turma": s.candidatos[0].turma, "Confiança": "Nome igual"}
        elif s.nivel == "provável":
            campos = {"Confiança": "Provável", "Sugestão da varredura": s.texto_candidatos()}
        elif s.nivel == "ambíguo":
            campos = {"Confiança": "Pista",
                      "Sugestão da varredura": "Mais de um aluno com esse nome: " + s.texto_candidatos()}
        linha = {"Doação": p.pagador, "Valor": float(p.valor), "Origem": "Pix ITAEx",
                 "ID do Pix": p.ref, "Baixa": "__YES__", "Divulgar nome": "__NO__", **campos}
        if p.data:
            linha.update({"date:Data:start": p.data.isoformat(), "date:Data:is_datetime": 0})
        novas.append({"properties": linha})

    # Como o site: linha com baixa, e um Pix repetido conta uma vez.
    contam = [x for x in notion if x.get("Baixa") in ("__YES__", True)]
    unicos = {_limpar_ref(str(x.get("ID do Pix") or "")) or f"linha {i}": x for i, x in enumerate(contam)}
    ja = sum((_valor_notion(x) for x in unicos.values()), Decimal("0"))
    return novas, ja + sum((Decimal(str(n["properties"]["Valor"])) for n in novas), Decimal("0"))


# --------------------------------------------------------------------------- gravação

def _substituir(destino: str, escrever) -> None:
    """Grava num temporário e troca, para não deixar arquivo pela metade."""
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    tmp = destino + ".tmp"
    try:
        escrever(tmp)
        os.replace(tmp, destino)
    except PermissionError as e:
        if os.path.exists(tmp):
            os.remove(tmp)
        raise ErroVaquinha(f"Não consegui gravar {destino}. Se ele estiver aberto no Excel, "
                           f"feche e rode de novo.") from e


def gravar_csv(destino: str, cabecalho, linhas) -> None:
    def escrever(tmp):
        with open(tmp, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";")
            w.writerow(cabecalho)
            w.writerows(linhas)
    _substituir(destino, escrever)


def linha_turmas(p: Pix, turma: str = "", fonte: str = "") -> list[str]:
    return [p.ref, p.data.isoformat() if p.data else p.data_bruta, valor_br(p.valor), p.pagador,
            turma, fonte]


def gravar_certos(caminho_turmas: str, certos: list[tuple[Pix, Aluno]], pasta_backup: str,
                  hoje: dt.date) -> None:
    """Acrescenta ao turmas.csv uma linha por Pix com casamento 'certo'. Guarda cópia antes."""
    if os.path.isfile(caminho_turmas):
        with open(caminho_turmas, "rb") as f:
            bruto = f.read()
        try:
            texto = bruto.decode("utf-8-sig")
        except UnicodeDecodeError:
            texto = bruto.decode("cp1252")
        linhas = list(csv.reader(io.StringIO(texto, newline=""), delimiter=";"))
        os.makedirs(pasta_backup, exist_ok=True)
        shutil.copy2(caminho_turmas, os.path.join(
            pasta_backup, f"turmas-{dt.datetime.now():%Y%m%d-%H%M%S}.csv"))
    else:
        linhas = [list(COLS_TURMAS)]
    cab = linhas[0]
    idx = {chave_coluna(c): i for i, c in enumerate(cab)}
    for p, aluno in certos:
        nova = [""] * len(cab)
        valores = dict(zip(COLS_TURMAS, linha_turmas(
            p, aluno.turma, f"lista de alunos, nome idêntico ({hoje.isoformat()})")))
        for coluna, valor in valores.items():
            if chave_coluna(coluna) in idx:
                nova[idx[chave_coluna(coluna)]] = valor
        linhas.append(nova)
    gravar_csv(caminho_turmas, cab, linhas[1:])


_ROW = re.compile(r"<row\b([^>]*?)(?:/>|>(.*?)</row>)", re.S)
_CEL = re.compile(r"<c\b([^>]*?)(?:/>|>.*?</c>)", re.S)
_ATR_REF = re.compile(r'\br="([A-Z]+)(\d+)"')
_ATR_LINHA = re.compile(r'\br="(\d+)"')
_ATR_ESTILO = re.compile(r'\bs="(\d+)"')
_ATR_SPANS = re.compile(r'\bspans="(\d+):(\d+)"')


def preencher_coluna_xml(xml: str, col: int, valores: dict[int, str]) -> str:
    """Escreve texto na coluna `col` das linhas dadas, mexendo só nessas células do XML."""
    letra = col_letra(col)
    faltam = dict(valores)

    def trocar_linha(m):
        attrs, miolo = m.group(1), m.group(2) or ""
        ml = _ATR_LINHA.search(attrs)
        if not ml or int(ml.group(1)) not in faltam:
            return m.group(0)
        n = int(ml.group(1))
        texto = faltam.pop(n)
        cels = list(_CEL.finditer(miolo))
        estilo = ""
        for c in cels:
            r = _ATR_REF.search(c.group(1))
            if not r:
                raise ErroVaquinha(f"Linha {n} tem célula sem referência; não sei onde pôr a TURMA.")
            if r.group(1) == letra:
                s = _ATR_ESTILO.search(c.group(1))
                estilo = f' s="{s.group(1)}"' if s else ""
        nova = f'<c r="{letra}{n}"{estilo} t="inlineStr"><is><t>{escape(texto)}</t></is></c>'
        partes, fim, posta = [], 0, False
        for c in cels:
            ccol = col_num(_ATR_REF.search(c.group(1)).group(1))
            partes.append(miolo[fim:c.start()])
            if ccol == col:
                partes.append(nova)
                posta = True
            else:
                if ccol > col and not posta:
                    partes.append(nova)
                    posta = True
                partes.append(c.group(0))
            fim = c.end()
        if not posta:
            partes.append(nova)
        partes.append(miolo[fim:])
        s = _ATR_SPANS.search(attrs)
        if s:
            a, b = int(s.group(1)), int(s.group(2))
            attrs = f'{attrs[:s.start()]}spans="{min(a, col)}:{max(b, col)}"{attrs[s.end():]}'
        return f"<row{attrs.rstrip()}>{''.join(partes)}</row>"

    ini, fim = xml.find("<sheetData"), xml.find("</sheetData>")
    if ini < 0 or fim < 0:
        raise ErroVaquinha("Não achei <sheetData> na aba; não sei preencher a TURMA neste arquivo.")
    meio = _ROW.sub(trocar_linha, xml[ini:fim])
    if faltam:
        raise ErroVaquinha(f"Linhas {sorted(faltam)} não existem na aba; nada gravado.")
    xml = xml[:ini] + meio + xml[fim:]
    md = re.search(r'(<dimension\b[^>]*\bref=")([A-Z]+)(\d+):([A-Z]+)(\d+)(")', xml)
    if md and col_num(md.group(4)) < col:
        xml = (xml[:md.start()] + f"{md.group(1)}{md.group(2)}{md.group(3)}:{letra}{md.group(5)}"
               f"{md.group(6)}" + xml[md.end():])
    return xml


def gravar_planilha_itaex(extrato: Extrato, turma_de: dict[str, str], destino: str) -> int:
    """Cópia do extrato com a TURMA preenchida; o resto do arquivo fica byte a byte igual.
    Devolve quantas linhas ganharam turma."""
    valores = {}
    for linha, ref in extrato.linhas_ref.items():
        t = turma_de.get(ref, "")
        if t and t != NAO_EX_ALUNO:
            valores[linha] = t
    with zipfile.ZipFile(extrato.caminho) as zin:
        infos = zin.infolist()
        conteudo = {i.filename: zin.read(i.filename) for i in infos}
    parte = extrato.planilha.parte
    conteudo[parte] = preencher_coluna_xml(conteudo[parte].decode("utf-8"), COL_TURMA,
                                           valores).encode("utf-8")

    def escrever(tmp):
        with zipfile.ZipFile(tmp, "w") as zout:
            for i in infos:
                zi = zipfile.ZipInfo(i.filename, date_time=i.date_time)
                zi.compress_type = i.compress_type
                zi.external_attr = i.external_attr
                zout.writestr(zi, conteudo[i.filename])
    _substituir(destino, escrever)
    return len(valores)


# --------------------------------------------------------------------------- resumo

@dataclass
class LinhaRanking:
    turma: str
    valor: Decimal
    doacoes: int
    doadores: int


@dataclass
class Resumo:
    meta: Decimal
    pix_valor: Decimal
    pix_doacoes: int
    pix_doadores: int
    pix_de: dt.date | None
    pix_ate: dt.date | None
    fora: list
    pendentes: list
    ranking: list
    sem_turma: list  # Pix sem turma
    nao_ex_alunos: list  # Pix com turma "-"

    @property
    def fora_valor(self) -> Decimal:
        return sum((i.valor for i in self.fora), Decimal("0"))

    @property
    def pendente_valor(self) -> Decimal:
        return sum((i.valor for i in self.pendentes), Decimal("0"))

    @property
    def total(self) -> Decimal:
        return self.pix_valor + self.fora_valor

    @property
    def percentual(self) -> Decimal:
        return (self.total * 100 / self.meta) if self.meta else Decimal("0")


def montar_ranking(pix: list[Pix], turma_de: dict, itens: list[ItemPorFora]) -> list[LinhaRanking]:
    acc = defaultdict(lambda: [Decimal("0"), 0, set()])
    for p in pix:
        t = turma_de.get(p.ref, "")
        if t and t != NAO_EX_ALUNO:
            acc[t][0] += p.valor
            acc[t][1] += 1
            acc[t][2].add(chave_nome(p.pagador))
    for it in itens:
        if it.baixa and it.turma and it.turma != NAO_EX_ALUNO:
            acc[it.turma][0] += it.valor
            acc[it.turma][1] += 1
            acc[it.turma][2].add(chave_nome(it.doador) or f"por fora, linha {it.linha}")
    linhas = [LinhaRanking(t, v, n, len(d)) for t, (v, n, d) in acc.items()]
    return sorted(linhas, key=lambda r: (-r.valor, -r.doacoes, r.turma))


def calcular_resumo(pix: list[Pix], turma_de: dict, itens: list[ItemPorFora],
                    meta: Decimal) -> Resumo:
    datas = [p.data for p in pix if p.data]
    return Resumo(
        meta=meta,
        pix_valor=sum((p.valor for p in pix), Decimal("0")),
        pix_doacoes=len(pix),
        pix_doadores=len({chave_nome(p.pagador) for p in pix}),
        pix_de=min(datas, default=None),
        pix_ate=max(datas, default=None),
        fora=[i for i in itens if i.baixa],
        pendentes=[i for i in itens if not i.baixa],
        ranking=montar_ranking(pix, turma_de, itens),
        sem_turma=[p for p in pix if not turma_de.get(p.ref)],
        nao_ex_alunos=[p for p in pix if turma_de.get(p.ref) == NAO_EX_ALUNO],
    )


def _num(v: Decimal) -> float:
    return float(Decimal(v).quantize(CENTAVO, ROUND_HALF_UP))


def resumo_site(r: Resumo, hoje: dt.date, avisos: Avisos) -> dict:
    """Só números agregados, datas e códigos de turma no formato T29. Nenhum nome."""
    turmas, outras = [], [Decimal("0"), 0]
    for linha in r.ranking:
        if TURMA_DO_SITE.fullmatch(linha.turma):
            turmas.append({"turma": linha.turma, "valor": _num(linha.valor),
                           "doadores": linha.doadores, "doacoes": linha.doacoes})
        else:
            outras[0] += linha.valor
            outras[1] += linha.doacoes
            avisos.add("site", f"turma '{linha.turma}' não tem o formato T29; no JSON ela entra "
                               f"somada em ranking.outras.")
    return {
        "atualizadoEm": hoje.isoformat(),
        "meta": _num(r.meta),
        "arrecadado": _num(r.total),
        "percentualDaMeta": float(r.percentual.quantize(CENTAVO, ROUND_HALF_UP)),
        "pix": {"valor": _num(r.pix_valor), "doacoes": r.pix_doacoes, "doadores": r.pix_doadores,
                "de": r.pix_de.isoformat() if r.pix_de else None,
                "ate": r.pix_ate.isoformat() if r.pix_ate else None},
        "porFora": {"valor": _num(r.fora_valor), "itens": len(r.fora)},
        "ranking": {
            "atualizadoEm": hoje.isoformat(),
            "turmas": turmas,
            "outras": {"valor": _num(outras[0]), "doacoes": outras[1]},
            "semTurma": {"valor": _num(sum((p.valor for p in r.sem_turma), Decimal("0"))),
                         "doacoes": len(r.sem_turma)},
            "naoExAlunos": {"valor": _num(sum((p.valor for p in r.nao_ex_alunos), Decimal("0"))),
                            "doacoes": len(r.nao_ex_alunos)},
        },
    }


def relatorio(r: Resumo, cons: Consolidado, sugestoes: dict | None, alunos_n: int | None,
              avisos: Avisos, gerados: list[str], saida: str, hoje: dt.date) -> str:
    L = []
    w = L.append
    w(f'VAQUINHA "RUMO AO MUNDIAL", situação em {data_br(hoje)}')
    w("")
    w(f"Extratos lidos: {len(cons.extratos)}")
    for ex in cons.extratos:
        datas = [p.data for p in ex.pix if p.data]
        periodo = (f"{data_br(min(datas))} a {data_br(max(datas))}" if datas else "sem datas")
        w(f"  {ex.nome}: {len(ex.pix)} Pix, {brl(sum((p.valor for p in ex.pix), Decimal('0')))}, "
          f"{periodo}")
    w(f"  Linhas repetidas entre extratos, contadas uma vez: {cons.repetidas}")
    w("")
    def total(rotulo, detalhe, valor):
        w(f"{rotulo:<22}{detalhe:<28}{brl(valor):>15}")

    total("Pix", f"{r.pix_doacoes} doações, {r.pix_doadores} pagadores", r.pix_valor)
    if r.pix_de:
        w(f"  de {data_br(r.pix_de)} a {data_br(r.pix_ate)}")
    total("Por fora, com baixa", f"{len(r.fora)} itens", r.fora_valor)
    for i in r.fora:
        divulga = "" if i.pode_divulgar else " (não divulgar)"
        w(f"  {data_br(i.data)}  {i.descricao} [{i.origem or 'sem origem'}]{divulga}: {brl(i.valor)}")
    total("Por fora, pendente", f"{len(r.pendentes)} itens (fora do total)", r.pendente_valor)
    for i in r.pendentes:
        w(f"  {data_br(i.data)}  {i.descricao} [{i.origem or 'sem origem'}]: {brl(i.valor)}")
    total("TOTAL GERAL", "Pix + por fora com baixa", r.total)
    falta = r.meta - r.total
    w(f"Meta {brl(r.meta)}: {pct_br(r.percentual)} atingidos"
      + (f", faltam {brl(falta)}" if falta > 0 else ", meta batida"))
    w("")
    w("Ranking por turma (Pix e por fora com baixa)")
    if not r.ranking:
        w("  nenhuma turma preenchida ainda")
    for pos, lr in enumerate(r.ranking, start=1):
        w(f"  {pos:>2}. {lr.turma:<8}{brl(lr.valor):>14}  {lr.doacoes} doações, {lr.doadores} doadores")
    sem_valor = sum((p.valor for p in r.sem_turma), Decimal("0"))
    parte = (sem_valor * 100 / r.pix_valor) if r.pix_valor else Decimal("0")
    w(f"Pix sem turma: {len(r.sem_turma)} de {r.pix_doacoes}, {brl(sem_valor)} "
      f"({pct_br(parte, 1)} do valor do Pix). Lista em sem-turma.csv")
    if r.nao_ex_alunos:
        w(f"Pix de quem não é ex-aluno (turma '-'): {len(r.nao_ex_alunos)}, "
          f"{brl(sum((p.valor for p in r.nao_ex_alunos), Decimal('0')))}")
    w("")
    if sugestoes is None:
        w("Sugestão de turma pela lista de alunos: sem alunos.csv, etapa pulada.")
    else:
        w(f"Sugestão de turma pela lista de alunos ({alunos_n} nomes), para os Pix sem turma")
        pix_por_ref = {p.ref: p for p in cons.pix}
        for nivel in NIVEIS:
            refs = [ref for ref, s in sugestoes.items() if s.nivel == nivel]
            pagadores = {chave_nome(pix_por_ref[ref].pagador) for ref in refs}
            valor = sum((pix_por_ref[ref].valor for ref in refs), Decimal("0"))
            w(f"  {nivel:<9}{len(pagadores):>4} pagadores, {len(refs):>4} Pix, {brl(valor)}")
        if any(s.nivel == "certo" for s in sugestoes.values()):
            w("  Os 'certo' só entram no ranking depois de ir para o turmas.csv: rode com "
              "--gravar-certos.")
        w("  'provável' e 'ambíguo' estão em turmas-para-conferir.csv, para a equipe decidir.")
    w("")
    if avisos:
        w(f"AVISOS ({len(avisos)})")
        for cat, titulo in Avisos.TITULOS.items():
            msgs = avisos.de(cat)
            if msgs:
                w(f"  {titulo}:")
                w("\n".join(f"    - {m}" for m in msgs))
    else:
        w("Avisos: nenhum.")
    w("")
    w(f"Gravado em {saida}")
    w("\n".join(f"  {os.path.relpath(g, saida)}" for g in gerados))
    if avisos:
        w("")
        w(f"ATENÇÃO: {len(avisos)} aviso(s) acima. Confira antes de usar os números.")
    return "\n".join(L)


# --------------------------------------------------------------------------- linha de comando

def _raiz_git(caminho: str) -> str | None:
    p = os.path.abspath(caminho)
    while True:
        if os.path.exists(os.path.join(p, ".git")):
            return p
        pai = os.path.dirname(p)
        if pai == p:
            return None
        p = pai


def _dentro(filho: str, pai: str) -> bool:
    f = os.path.normcase(os.path.realpath(filho))
    p = os.path.normcase(os.path.realpath(pai)).rstrip("\\/")
    return f == p or f.startswith(p + os.sep)


def conferir_fora_do_repo(*pastas: str) -> None:
    raiz = _raiz_git(os.path.dirname(os.path.abspath(__file__)))
    if not raiz:
        return
    for p in pastas:
        if _dentro(p, raiz):
            raise ErroVaquinha(f"{p} fica dentro do repositório {raiz}, que é público. Os dados "
                               f"da vaquinha têm de ficar fora dele (use --dados).")


def pasta_dados_padrao() -> str:
    # ferramentas/vaquinha/vaquinha.py -> ../../../vaquinha-dados (ao lado do repositório)
    aqui = os.path.dirname(os.path.abspath(__file__))
    return os.path.normpath(os.path.join(aqui, "..", "..", "..", "vaquinha-dados"))


def _args(argv):
    ap = argparse.ArgumentParser(
        prog="vaquinha.py",
        description="Soma os extratos da ITAEx e o por fora da vaquinha. Ver LEIAME.md.")
    ap.add_argument("--dados", default=pasta_dados_padrao(),
                    help="pasta com extratos\\, por-fora.csv e turmas.csv (padrão: %(default)s)")
    ap.add_argument("--extratos", help="pasta dos extratos (padrão: DADOS\\extratos)")
    ap.add_argument("--por-fora", dest="por_fora", help="padrão: DADOS\\por-fora.csv")
    ap.add_argument("--turmas", help="padrão: DADOS\\turmas.csv")
    ap.add_argument("--alunos", help="lista nome;turma de ex-alunos (padrão: DADOS\\alunos.csv)")
    ap.add_argument("--saida", help="padrão: DADOS\\saida")
    ap.add_argument("--meta", default="128000", help="meta em reais (padrão: %(default)s)")
    ap.add_argument("--gravar-certos", action="store_true",
                    help="acrescenta ao turmas.csv os casamentos 'certo' da lista de alunos")
    ap.add_argument("--notion", nargs="+",
                    help="cópia em JSON das linhas da tabela 'Doações da vaquinha', um arquivo por página; "
                                     "grava em SAIDA\\notion-novas.json as que faltam lançar")
    return ap.parse_args(argv)


def executar(argv=None, hoje: dt.date | None = None) -> str:
    """Roda tudo e devolve o relatório. Erro de formato vira ErroVaquinha, antes de gravar."""
    a = _args(argv)
    hoje = hoje or dt.date.today()
    dados = os.path.abspath(a.dados)
    extratos_dir = a.extratos or os.path.join(dados, "extratos")
    por_fora = a.por_fora or os.path.join(dados, "por-fora.csv")
    turmas = a.turmas or os.path.join(dados, "turmas.csv")
    alunos_csv = a.alunos or os.path.join(dados, "alunos.csv")
    saida = os.path.abspath(a.saida or os.path.join(dados, "saida"))
    meta = decimal_br(a.meta)
    if meta is None or meta <= 0:
        raise ErroVaquinha(f"--meta '{a.meta}' ilegível.")
    conferir_fora_do_repo(dados, extratos_dir, por_fora, turmas, alunos_csv, saida,
                          *(a.notion or []))
    notion = ler_notion(a.notion) if a.notion else None

    avisos = Avisos()
    extratos = [ler_extrato(c, avisos) for c in listar_extratos(extratos_dir, avisos)]
    cons = consolidar(extratos, avisos)
    itens = ler_por_fora(por_fora, avisos)
    checar_dupla_contagem(itens, cons.pix, avisos)
    regras = ler_turmas(turmas, Avisos())  # os avisos valem na leitura final, mais abaixo
    alunos = ler_alunos(alunos_csv, avisos)
    turma_de = atribuir_turmas(cons.pix, regras)
    sugestoes = sugerir_para_sem_turma(cons.pix, turma_de, alunos) if alunos is not None else None

    gerados = []
    if a.gravar_certos and sugestoes:
        pix_por_ref = {p.ref: p for p in cons.pix}
        certos = [(pix_por_ref[ref], s.candidatos[0]) for ref, s in sugestoes.items()
                  if s.nivel == "certo"]
        if certos:
            gravar_certos(turmas, certos, os.path.join(saida, "backup"), hoje)
            gerados.append(turmas)
    regras = ler_turmas(turmas, avisos)
    turma_de = atribuir_turmas(cons.pix, regras)
    if alunos is not None:
        sugestoes = sugerir_para_sem_turma(cons.pix, turma_de, alunos)
    conferir_regras_sem_uso(regras, cons.pix, avisos)

    r = calcular_resumo(cons.pix, turma_de, itens, meta)
    site = resumo_site(r, hoje, avisos)

    def escrever_json(tmp):
        with open(tmp, "w", encoding="utf-8") as f:
            f.write(json.dumps(site, ensure_ascii=False, indent=2) + "\n")

    destino = os.path.join(saida, "resumo-site.json")
    _substituir(destino, escrever_json)
    gerados.append(destino)

    def com_sugestao(p):
        s = (sugestoes or {}).get(p.ref)
        return linha_turmas(p) + ([s.nivel, s.texto_candidatos()] if s else ["", ""])

    cab = list(COLS_TURMAS) + ["nivel", "candidatos"]
    ordem = lambda p: (p.data or dt.date.min, p.ref)
    destino = os.path.join(saida, "sem-turma.csv")
    gravar_csv(destino, cab, [com_sugestao(p) for p in sorted(r.sem_turma, key=ordem)])
    gerados.append(destino)
    destino = os.path.join(saida, "turmas-para-conferir.csv")
    conferir = [p for p in r.sem_turma
                if (sugestoes or {}).get(p.ref) and sugestoes[p.ref].nivel in ("provável", "ambíguo")]
    gravar_csv(destino, cab, [com_sugestao(p) for p in sorted(conferir, key=ordem)])
    gerados.append(destino)

    for ex in extratos:
        destino = os.path.join(saida, "itaex", os.path.splitext(ex.nome)[0] + "_TURMA.xlsx")
        gravar_planilha_itaex(ex, turma_de, destino)
        gerados.append(destino)

    fim = ""
    if notion is not None:
        novas, total = linhas_para_notion(cons.pix, turma_de, alunos, notion, avisos)
        destino = os.path.join(saida, "notion-novas.json")

        def escrever_novas(tmp):
            with open(tmp, "w", encoding="utf-8") as f:
                f.write(json.dumps(novas, ensure_ascii=False, indent=2) + "\n")

        _substituir(destino, escrever_novas)
        gerados.append(destino)
        soma = sum((Decimal(str(n["properties"]["Valor"])) for n in novas), Decimal("0"))
        fim = (f"\n\nNotion: {len(novas)} Pix para lançar, {brl(soma)}. "
               f"Com eles, o site deve mostrar {brl(total)}.")
        conhecidas = {x.get("Turma") for x in notion}
        sem_opcao = sorted({n["properties"].get("Turma") for n in novas} - conhecidas - {None})
        if sem_opcao:
            fim += f"\nTurmas que ainda não aparecem na tabela: {', '.join(sem_opcao)}."

    return relatorio(r, cons, sugestoes, len(alunos) if alunos is not None else None, avisos,
                     gerados, saida, hoje) + fim


def main(argv=None) -> int:
    try:
        sys.stdout.reconfigure(errors="replace")
    except AttributeError:
        pass
    try:
        print(executar(argv))
        return 0
    except ErroVaquinha as e:
        print(f"ERRO: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
