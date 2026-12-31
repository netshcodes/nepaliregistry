"""Build the reverse-address lookup from the two World Bank CSVs."""
import csv
import json
import sys
from pathlib import Path

out = Path("public/map")
source = json.loads(Path("src/data/mapSource.json").read_text())
places = json.loads((out / 'places.json').read_text())['data']
years = {'2011': {}, '2014': {}}


def rows(year):
    with (Path(sys.argv[1]) / f'old_wards_{year}_to_new_wards_2018.csv').open() as f:
        yield from csv.DictReader(f)


def add(year, district, area, ward, code, number):
    if not 1 <= int(ward) <= 35:
        return
    district = district.replace('Nawalparasi East', 'Nawalparasi').replace('Nawalparasi West', 'Nawalparasi')
    district = district.replace('Rukum East', 'Rukum').replace('Rukum West', 'Rukum')
    area = ' '.join(area.replace('Village Development Committee', 'VDC').split())
    dest = years[year].setdefault(district, {}).setdefault(area, {}).setdefault(ward, [])
    # Tingla moved, and the 2011 file labels Rajkut as ward 9.
    if (code, number) == ('10306', '6'):
        code, number = '10307', '11'
    if (code, number) == ('41106', '9'):
        number = '7'
    # Keep a visible unresolved record for designated areas or invalid destinations.
    target = code + number.zfill(2) if code and 1 <= int(number) <= places[code]['wards'] else None
    if target not in dest:
        dest.append(target)


codes = {}
for r in rows(2014):
    codes[r['LU HLCIT Code']] = r['LU CBS Code']
    add('2014', r['District'], r['VDC/Municipality Name'], r['OLD_WARD_NO'],
        r['LU CBS Code'], r['NEW_WARD_NO'])

for r in rows(2011):
    add('2011', r['OLD_DISTRICT_NAME'], r['OLD_VDCMUN_NAME'], r['OLD_WARD_NO'],
        codes.get(r['NEW_HLCIT_LU_CODE']), r['NEW_WARD'])

for year, records in years.items():
    print(year, len(records), sum(map(len, records.values())))
(out / 'history.json').write_text(json.dumps({"source": source, "data": years}, ensure_ascii=False, separators=(',', ':')) + '\n')
