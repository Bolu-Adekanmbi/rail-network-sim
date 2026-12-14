"""Optional wider OSM extract for display context and footprint advice, not routing.

The checked-in region.json instead comes from convert_osm.py and a bounded campus
XML extract, because these Overpass endpoints were unavailable during setup.
Running this optional script replaces that file with a different coverage area.
"""
import json, urllib.request, urllib.parse, pathlib
query='''[out:json][timeout:90];(way["highway"~"^(primary|secondary|tertiary|residential|unclassified|service|primary_link|secondary_link|tertiary_link)$"](37.12,-80.46,37.255,-80.375);way["building"](around:500,37.2296,-80.4139);way["building"](around:500,37.2302,-80.4237);way["building"](around:500,37.2075,-80.4078);way["building"](around:500,37.1411,-80.4095););out geom;'''
body=urllib.parse.urlencode({'data':query}).encode()
for endpoint in ['https://overpass.kumi.systems/api/interpreter','https://overpass-api.de/api/interpreter']:
    try:
        request=urllib.request.Request(endpoint+'?'+body.decode(),headers={'User-Agent':'RailNetworkSimCourseProject/0.1'})
        with urllib.request.urlopen(request,timeout=120) as response:data=json.load(response)
        break
    except Exception:
        if endpoint.endswith('overpass-api.de/api/interpreter'):raise
features=[]
for element in data['elements']:
    if not element.get('geometry'):continue
    tags=element.get('tags',{}); building='building' in tags
    coords=[[round(p['lon'],6),round(p['lat'],6)] for p in element['geometry']]
    if building and coords[0]!=coords[-1]:coords.append(coords[0])
    features.append({'type':'Feature','properties':{'id':element['id'],'kind':'building' if building else 'road','name':tags.get('name',''),'highway':tags.get('highway','')},'geometry':{'type':'Polygon' if building else 'LineString','coordinates':[coords] if building else coords}})
dest=pathlib.Path(__file__).resolve().parents[1]/'public/data/region.json';dest.parent.mkdir(parents=True,exist_ok=True)
dest.write_text(json.dumps({'type':'FeatureCollection','source':'OpenStreetMap contributors, ODbL 1.0; Overpass API','retrieved':'2026-12-14','features':features},separators=(',',':')),encoding='utf-8')
print(len(features),'features',dest.stat().st_size,'bytes')
