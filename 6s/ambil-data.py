#!/usr/bin/env python3
"""Ambil data dashboard 6S Warehouse dari Excel ke data.js.
Pakai: KUNCI_PORTAL=... python3 ambil-data.py "Persentase Penaatan 6S Warehouse Dashboard.xlsx"
Nama dan email PIC, nama pemeriksa, dan nama orang di dalam uraian SENGAJA tidak diambil karena halaman ini terbuka untuk umum."""
import json, re, sys, os, warnings, datetime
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
kode = {q['k']: q for q in area}; nama = {q['n'].lower(): q for q in area}
bersih = lambda v: re.sub(r'\s*\((?:Pak|Bapak|Bu|Ibu|Mas|Mbak)\b[^)]*\)', '', teks(v)).lstrip('- ').strip()
item, lewat, tua, lain, akhir = {}, 0, 0, [], (None, None)
for q in area: q['f'] = []
for v in adv.iter_rows(min_row=2, values_only=True):
    if not teks(v[3]) or teks(v[8]).lower() != 'open': continue
    n, k, a, orang = teks(v[3]), teks(v[1]).strip('`'), teks(v[2]), teks(v[5])
    q = nama.get(a.lower()) or kode.get(k)                                # nama area yang persis sama lebih dipercaya daripada kode
    if q and k in kode and q is not kode[k]: print('  kode tidak cocok dengan nama:', k, a, '-> dipakai', q['k'], q['n'])
    if not q and not k and not a and orang and orang == akhir[1]: q = akhir[0]; print('  baris tanpa area, pemeriksanya sama dengan baris di atasnya:', n, '->', q['n'])
    if q: akhir = (q, orang)
    d = v[6].date() if isinstance(v[6], datetime.datetime) else None
    if d and d < per: lewat += 1; tua = max(tua, (per - d).days)
    item[n] = item.get(n, 0) + 1
    if n not in peta: print('  item belum punya pilar 6S:', n)
    x = [n, bersih(v[4]), bersih(v[9]), d.isoformat() if d else '']
    if q: q['f'].append(x)
    else: lain.append(k + ' ' + a); print('  area temuan tidak terdaftar:', k, a, '|', n)
for q in area: q['t'] = len(q['f'])
tarik = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date()          # tanggal WIB, tampil sebagai "Tarikan data terakhir"
data = dict(per=per.isoformat(), tarik=tarik.isoformat(), bulan=[bulan[i] for i in sudah], target=.9, area=area,
            item=sorted(([n, peta.get(n, 'Lainnya'), j] for n, j in item.items()), key=lambda q: -q[2]), lewat=lewat, tua=tua, lain=lain)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.dont_write_bytecode = True
from sandi import sandi
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.js')
open(out, 'w', encoding='utf-8').write("window.DATA6S_SANDI='" + sandi(data) + "';\n")
if '--lihat' in sys.argv: print(json.dumps(data, ensure_ascii=False, indent=1))          # untuk diperiksa, jangan disimpan ke repo
print(len(area), 'area,', len(set(a['u'] for a in area)), 'tautan unik,', sum(item.values()), 'temuan open, data per', per)
