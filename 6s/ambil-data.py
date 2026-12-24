#!/usr/bin/env python3
"""Ambil data dashboard 6S Warehouse dari Excel ke data.js.
Pakai: python3 ambil-data.py "Persentase Penaatan 6S Warehouse Dashboard.xlsx"
Nama, email PIC, nama pemeriksa, dan uraian temuan SENGAJA tidak diambil karena halaman ini terbuka untuk umum."""
import json, sys, os, warnings, datetime
import openpyxl
warnings.filterwarnings('ignore')
w = openpyxl.load_workbook(sys.argv[1], data_only=True)
sc, lk, adv, calc, dsb = (w[n] for n in ('Scorecard Area', 'Link Form Disini', 'Advisory (Bahasa)', 'Calc', 'Dashboard'))
teks = lambda v: ' '.join(str(v).replace('\xa0', ' ').split()) if v is not None else ''
angka = lambda v: round(float(v), 6) if isinstance(v, (int, float)) and not isinstance(v, bool) else None

link = {}
for r in range(5, lk.max_row + 1):
    k, h = teks(lk.cell(r, 2).value), lk.cell(r, 4).hyperlink
    if not k or not h or not h.target: continue
    u = h.target.strip(); i = u.find('https://', 8)
    if i > 0: print('  tautan dobel dirapikan:', k); u = u[:i]          # alamat tertempel dua kali
    if not u.startswith('https://digitcm-my.sharepoint.com/'): sys.exit('Tautan tidak dikenal: %s %s' % (k, u))
    link[k] = u

per = dsb['L17'].value; per = per.date() if isinstance(per, datetime.datetime) else per
bulan = [teks(sc.cell(4, c).value) for c in range(4, 12)]
NM = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
sudah = [i for i, b in enumerate(bulan) if (2000 + int(b[-2:]), NM.index(b[:3]) + 1) <= (per.year, per.month)]
area = []
for r in range(5, sc.max_row + 1):
    k = teks(sc.cell(r, 2).value)
    if not k: continue
    s = [angka(sc.cell(r, c).value) for c in range(4, 12)]
    for i, v in enumerate(s):
        if v is not None and i not in sudah: print('  skor bulan yang belum berjalan diabaikan:', k, teks(sc.cell(r, 3).value), bulan[i], v)
    if k not in link: print('  TANPA TAUTAN:', k)
    area.append(dict(k=k, n=teks(sc.cell(r, 3).value), y=angka(sc.cell(r, 32).value), x=angka(sc.cell(r, 33).value),
                     s=[s[i] for i in sudah], t=int(sc.cell(r, 19).value or 0), u=link.get(k, '')))

peta = {}
for r in range(1, calc.max_row + 1):
    p = teks(calc.cell(r, 3).value)
    for c in (2, 3):
        a, b = teks(calc.cell(r, c).value), teks(calc.cell(r, c + 1).value)
        if b.endswith(')') and b.split(' (')[0] in ('Sort', 'Set in Order', 'Shine', 'Standardize', 'Sustain', 'Safety'): peta[a] = b
item, lewat, tua = {}, 0, 0
for v in adv.iter_rows(min_row=2, values_only=True):
    if not teks(v[3]) or teks(v[8]).lower() != 'open': continue
    n = teks(v[3]); item[n] = item.get(n, 0) + 1
    if isinstance(v[6], datetime.datetime) and v[6].date() < per: lewat += 1; tua = max(tua, (per - v[6].date()).days)
    if n not in peta: print('  item belum punya pilar 6S:', n)
data = dict(per=per.isoformat(), bulan=[bulan[i] for i in sudah], target=.9, area=area,
            item=sorted(([n, peta.get(n, 'Lainnya'), j] for n, j in item.items()), key=lambda q: -q[2]), lewat=lewat, tua=tua)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.js')
open(out, 'w', encoding='utf-8').write('window.DATA6S=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + ';\n')
print(len(area), 'area,', len(set(a['u'] for a in area)), 'tautan unik,', sum(item.values()), 'temuan open, data per', per)
