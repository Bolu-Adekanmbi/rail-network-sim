"""Convert a main OSM API XML extract to the bounded display/footprint GeoJSON."""
import xml.etree.ElementTree as ET,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
tree=ET.parse(root/'.local/osm-campus.xml').getroot()
nodes={n.attrib['id']:[round(float(n.attrib['lon']),6),round(float(n.attrib['lat']),6)] for n in tree.findall('node')}
features=[]
for way in tree.findall('way'):
 tags={t.attrib['k']:t.attrib['v'] for t in way.findall('tag')}
 if not ('building' in tags or 'highway' in tags):continue
 coords=[nodes[n.attrib['ref']] for n in way.findall('nd') if n.attrib['ref'] in nodes]
 if len(coords)<2:continue
 building='building' in tags
 if building and coords[0]!=coords[-1]:continue
 features.append({'type':'Feature','properties':{'id':way.attrib['id'],'kind':'building' if building else 'road','name':tags.get('name',''),'highway':tags.get('highway','')},'geometry':{'type':'Polygon' if building else 'LineString','coordinates':[coords] if building else coords}})
output=root/'public/data/region.json';output.parent.mkdir(parents=True,exist_ok=True)
output.write_text(json.dumps({'type':'FeatureCollection','source':'OpenStreetMap contributors, ODbL 1.0; main OSM API','retrieved':'2026-12-14','bounds':[-80.431,37.218,-80.407,37.239],'features':features},separators=(',',':')),encoding='utf-8')
print(len(features),'features;',output.stat().st_size,'bytes')
