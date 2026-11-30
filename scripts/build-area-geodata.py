"""Extract four prefectures from DB-IP City Lite CSV (CC BY 4.0).
Usage: python3 scripts/build-area-geodata.py /path/to/dbip-city-lite-YYYY-MM.csv.gz
Download: https://db-ip.com/db/download/ip-to-city-lite
"""
import csv, gzip, ipaddress, json, sys
from pathlib import Path
source = Path(sys.argv[1])
regions = {'Tokyo':'tokyo','Kanagawa':'kanagawa','Saitama':'saitama','Chiba':'chiba'}
rows = {'4':[], '6':[]}
with gzip.open(source, 'rt', encoding='utf-8') as f:
    for row in csv.reader(f):
        if row[3] != 'JP' or row[4] not in regions: continue
        lo, hi = ipaddress.ip_address(row[0]), ipaddress.ip_address(row[1])
        rows[str(lo.version)].append([lo.packed.hex(),hi.packed.hex(),regions[row[4]]])
for version, ranges in rows.items():
    ranges.sort()
    merged=[]
    for row in ranges:
        if merged and merged[-1][2]==row[2] and int(merged[-1][1],16)+1==int(row[0],16): merged[-1][1]=row[1]
        else: merged.append(row)
    rows[version]=merged
    print('IPv'+version, len(merged), 'ranges')
if not all(any(r[2]==p for rr in rows.values() for r in rr) for p in regions.values()):
    raise SystemExit('Missing prefecture; verify source state names')
out=Path(__file__).resolve().parents[1]/'g/area-admin'
for version, ranges in rows.items():
    with (out/('geo-ipv'+version+'.bin')).open('wb') as f:
        for lo,hi,pref in ranges:
            f.write(bytes.fromhex(lo)+bytes.fromhex(hi)+bytes([list(regions.values()).index(pref)+1]))
(out/'GEO-DATA-LICENSE.txt').write_text('DB-IP City Lite, November 2026.\nSource: https://db-ip.com/db/download/ip-to-city-lite\nLicense: Creative Commons Attribution 4.0 International\nhttps://creativecommons.org/licenses/by/4.0/\nModified: extracted Tokyo, Kanagawa, Saitama and Chiba; merged adjacent ranges.\nIP Geolocation by DB-IP: https://db-ip.com\n')
