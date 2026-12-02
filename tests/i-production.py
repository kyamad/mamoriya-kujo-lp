"""Check deployment isolation, CTA destinations and asset references."""
from pathlib import Path
import re, sys, json
from html.parser import HTMLParser
from urllib.parse import urlsplit
class Page(HTMLParser):
 def __init__(self,s):
  super().__init__(); self.elements=[];self.text=[];self.feed(s)
 def handle_starttag(self,tag,attrs):self.elements.append((tag,dict(attrs)))
 def handle_data(self,data):self.text.append(data)

root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])
for page in (out/'index.html',out/'privacy/index.html'):
 s=page.read_text(); soup=Page(s)
 assert s.count("'GTM-KQGQ6PK3'")==1
 assert s.count('ns.html?id=GTM-KQGQ6PK3')==1
 assert 'noindex' not in s and 'data-mode="preview"' not in s
 assert not re.search(r'house.?guard|saki[-.]?x|magokoro|ハウスガード|まごころ',s,re.I)
 assert 'gtag(' not in s
 for tag,el in soup.elements:
  if 'src' not in el and not (tag=='link' and 'href' in el):continue
  ref=el.get('src',el.get('href',''))
  if not ref.startswith(('http:','https:','data:','#')):assert (page.parent/urlsplit(ref).path).exists(),ref
 for tag,a in soup.elements:
  if tag=='a' and a.get('href','').startswith('tel:'):assert a['href']=='tel:0120880778'
 for tag,a in soup.elements:
  if tag=='a' and 'lin.ee' in a.get('href',''):assert a['href']=='https://lin.ee/5VPLA9L'
 assert any(tag=='link' and a.get('rel')=='canonical' and a['href'].startswith('https://mamoriya-kujo.com/') for tag,a in soup.elements)
s=(root/'i/index.html').read_text()
assert 'googletagmanager.com' not in s and 'data-mode="preview"' in s
text=''.join(Page(s).text)
assert not re.search(r'(?<!最長)10年',text)
assert '7,000' in text
assert ('R=503' in (out/'.htaccess').read_text()) == ('--launch-ready' not in sys.argv)
for name in ('backend.php','api.php','geolocation.php','geo-ipv4.bin','geo-ipv6.bin','areas.json'):
 assert (out/'area-admin'/name).read_bytes()==(root/'g/area-admin'/name).read_bytes()
assert len([a for p in json.loads((out/'area-admin/areas.json').read_text()) for a in p['areas']])==205
assert not list(out.rglob('state.json')) and not list(out.rglob('*credentials*'))
print('PASS: production tags, preview isolation, CTA destinations, local references, longest warranty, area compatibility, private state exclusion, selected publication mode')

assert not (out/'js/reviews.js').exists() and not (out/'js/reviews-view.js').exists()
assert [x['id'] for x in json.loads((out/'area-admin/settings-schema.json').read_text())['display']]==[]
