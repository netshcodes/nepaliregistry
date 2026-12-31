# Local government map

The app loads the place index on entry to the map, the country or selected district's geometry on demand, and historical records when opening a ward or old address. It has no tile service or address lookup API. URLs use a fragment, so typing a search or selecting a former address does not send that text to a server.

## Data and attribution

The snapshot was assembled on 31 December 2026. This is a navigation aid. Confirm administrative changes and formal address questions with the local office.

- [Lalit BC, nepalboundaries](https://github.com/Lalitgis/nepalboundaries) supplied the ward polygons. The [MIT notice](../../public/map/boundaries-license.txt) accompanies the assets. Boundaries are simplified for screens and reflect that source's geographic extent. Neutral areas have no selectable ward in the source.
- [Nepali Canonical by ritushishir](https://github.com/ritushishir/nepali-canonical) supplied bilingual names and local-level types under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The registry reorganizes those fields by code and joins them to the map, historical names and local websites. Ward counts were compared with the [Department of Postal Services directory](https://gpo.gov.np/pages/postal-code-1259614658/) via [nepal-reference-data](https://github.com/Forgesaroj/nepal-reference-data).
- [Open Knowledge Nepal](https://github.com/openknowledgenp/local-level-website-details) supplied the starting list of local government sites. The curated index includes updated domains for renamed municipalities and corrections for repeated or outdated entries. All 753 distinct hosts resolved in DNS at assembly time. This check does not establish that every site serves working HTTPS pages. These records are separate from the verified central office directory.
- The [World Bank Nepal Poverty Team’s mapping tables](https://github.com/Suraj1127/nepal_wards_mapping) relate 2011 and 2014 VDC and municipal wards to the 2018 federal structure. They cannot establish every subsequent change. Old names use the source spellings, with “Village Development Committee” abbreviated to “VDC”. The map shows matching federal areas, not surveyed historical boundaries. A highlighted current ward may include only part of the old area.
- Two corrections mirror the municipalities’ own ward profiles. [Tingla](https://www.solududhkundamun.gov.np/ward-profile/11/) is Solududhkunda 11 and [Rajkut](https://nisikholamun.gov.np/ward-profile/7/) is Nisikhola 7. Both the spatial and historical layers apply these changes.

## Updating data

Each JSON object has a source record and a data field. Maintain the bilingual `public/map/places.json` index and `scripts/map/keys.tsv` joins by local-level code. Check both district and municipality when changing names or domains. The three-digit district code begins with the province number. The five-digit local code adds two digits, and wards add two more. The suffix 00 is reserved for non-selectable background shapes.

From the project root, use Python with `rdata` and Shapely 2.1 or later. Download the original [ward.rds](https://media.githubusercontent.com/media/Lalitgis/nepalboundaries/main/data/ward.rds) and both CSVs named `old_wards_YYYY_to_new_wards_2018.csv` from the World Bank repository linked above. Keep them outside the public directory.

```sh
python3 scripts/map/boundaries.py /path/to/ward.rds
python3 scripts/map/history.py /path/to/csv-directory
npm run test:map
```

Layer files store SVG path data and interior label coordinates. Each historical entry stores an array of possible destinations, preserving splits. A null marks a destination outside the published ward range or an area without a matching municipality. The UI warns even if another destination is valid. The snapshot contains 36,016 entries for 2011 and 31,504 for 2014. Of these, 80 and 74 respectively have at least one unresolved destination.

## Checking for reuse

The exact search term `nr-map-df6ea7d8a7e4` reveals the edition and source link in copies that retain the search logic. The same public edition marker appears in the rendered markup, SVG metadata and JSON. No fictitious addresses, tracking requests or clipboard interception are involved. The explicit **Copy address with source** button includes a canonical registry link.

To check a saved local file, run the following command from the project root.

```sh
npm run map:identify -- saved-map.html exported-map.svg
```

This looks for the marker and exact simplified region paths in the supplied files. It can recognize unchanged paths after someone removes the marker. It cannot find copies automatically, determine who made them, or establish whether credit was given. Inspect attribution and source context separately.
