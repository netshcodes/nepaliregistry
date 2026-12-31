"""Generate SVG layers from nepalboundaries ward.rds. Requires shapely >=2.1 and rdata."""
import csv
import json
import sys
from collections import defaultdict
from pathlib import Path
import rdata
import shapely as geo
from shapely.geometry import Polygon

out = Path("public/map")
source = json.loads(Path("src/data/mapSource.json").read_text())
codes = {(district, name): code for code, district, name in
         csv.reader(Path(__file__).with_name("keys.tsv").open(), delimiter="\t")}
districts = {district: code[:3] for (district, _), code in codes.items()}


def dissolve(groups):
    return {code: geo.union_all(parts) for code, parts in groups.items()}


def layer(shapes):
    xmin, ymin, xmax, ymax = geo.total_bounds(list(shapes.values()))
    scale = 1000 / max(xmax-xmin, ymax-ymin)

    def point(x, y):
        return round((x-xmin)*scale), round((ymax-y)*scale)

    def path(shape):
        commands = []
        for part in geo.get_parts(shape):
            for ring in geo.get_rings(part):
                pts = list(dict.fromkeys(point(x, y) for x, y in ring.coords))
                if len(pts) >= 3:
                    commands.append("M" + " ".join(f"{x},{y}" for x, y in pts) + "Z")
        return "".join(commands)

    result = {"size": point(xmax, ymin), "regions": {}}
    simplified = geo.coverage_simplify(list(shapes.values()), 2.1/scale)
    for key, shape in zip(shapes, simplified):
        center = geo.maximum_inscribed_circle(shape, tolerance=1/scale).coords[0]
        result["regions"][key] = [path(shape), *point(*center)]
    return result


def save(name, data):
    (out / (name + ".json")).write_text(json.dumps({"source": source, "data": data}, separators=(',', ':')) + '\n')


# Project using the mean latitude of Nepal, invert y in the SVG transform.
wards = defaultdict(list)
for row in rdata.read_rds(sys.argv[1]).to_dict('records'):
    district = row['District']
    code = codes.get((district, row['Name']))
    ward = int(row['Ward.Number'])
    # Tingla and Rajkut, see the ward profiles linked in README.
    if (code, ward) == ('10306', 6):
        code, ward = '10307', 11
    if (code, ward) == ('41106', 9):
        ward = 7
    # Designated areas and non-ward parts are background only.
    key = (code or districts[district] + '00') + (f'{ward:02}' if 1 <= ward <= 35 else '00')
    for rings in row['geom']:
        parts = [ring * [.88, 1] for ring in rings]
        wards[key].append(geo.set_precision(Polygon(parts[0], parts[1:]).buffer(0), 1e-7))

levels = {}
for length in (7, 5, 3, 1):
    shapes = dissolve(wards)
    levels[length] = shapes
    wards = defaultdict(list)
    for code, shape in shapes.items():
        wards[code[:-2]].append(shape)

def children(code):
    return layer({k: v for k, v in levels[len(code)+2].items() if k.startswith(code)})

save("country", {"": layer(levels[1]), **{k: children(k) for k in levels[1]}})
for district in levels[3]:
    data = {district: children(district)}
    for k in data[district]['regions']:
        if not k.endswith("00"):
            data[k] = children(k)
    save(district, data)
