"""Lê tools/exercicios_novos.txt e gera o SQL de inserção (tools/exercicios_novos.sql).
Recusa nomes repetidos dentro do arquivo; a checagem contra a base atual é feita no próprio SQL
(norm(nome) não pode existir em exercises nem em exercise_aliases)."""
import re, json, sys, unicodedata
def norm(s): return re.sub(r'\s+', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).strip()
def slug(s): return re.sub(r'[^a-z0-9]+', '-', norm(s)).strip('-')
grp, rows, vistos = None, [], {}
for ln in open('tools/exercicios_novos.txt', encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln.startswith('#'): continue
    if ln.startswith('@'): grp = ln[1:].strip(); continue
    p = [x.strip() for x in ln.split('|')]
    if len(p) < 3: sys.exit('linha ruim: ' + ln)
    nome, ref, how = p[0], p[1], p[2]
    al = [a.strip() for a in (p[3] if len(p) > 3 else '').split(';') if a.strip()]
    k = norm(nome)
    if k in vistos: sys.exit('repetido no arquivo: ' + nome)
    vistos[k] = 1
    sem_par = re.sub(r'\s*\([^)]*\)', '', nome).strip()
    alias = [nome] + ([sem_par] if norm(sem_par) != k else []) + al
    rows.append({'nome': nome, 'grupo': grp, 'ref': ref, 'how': how, 'slug': 'x-' + slug(nome), 'alias': alias})
# apelido repetido entre os novos: fica só no primeiro
usados = set()
for r in rows:
    r['alias'] = [a for a in r['alias'] if not (norm(a) in usados or usados.add(norm(a)))]
json.dump(rows, open('tools/exercicios_novos.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(rows), 'exercícios;', sum(len(r['alias']) for r in rows), 'apelidos')
