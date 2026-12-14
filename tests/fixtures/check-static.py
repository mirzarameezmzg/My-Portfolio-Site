from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit,unquote
import json,re,sys
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(); self.tags=[]; self.feed(path.read_text())
    def handle_starttag(self,tag,attrs):
        self.tags.append((tag,dict(attrs)))
result={}
for root in map(Path,sys.argv[1:]):
    paths={n:Page(root/n) for n in ['index.html','work.html','samples.html','resume.html','privacy.html']}
    out={'pages':{},'bad':[],'external':set(),'links':0}
    for name,page in paths.items():
        out['pages'][name]={'h1':sum(t=='h1' for t,a in page.tags),'noindex':any(a.get('name')=='robots' and 'noindex' in a.get('content','') for t,a in page.tags),'favicon':any(a.get('rel')=='icon' for t,a in page.tags)}
        for t,a in page.tags:
            for key in ['href','src','poster']:
                addr=a.get(key,'')
                if not addr or a.get('rel')=='canonical': continue
                u=urlsplit(addr)
                if u.netloc or u.scheme:
                    if t=='a' and u.scheme=='https':out['external'].add(u._replace(query='',fragment='').geturl())
                    continue
                out['links']+=1
                dest=unquote(u.path).lstrip('/') or name
                p=root/dest
                if p.is_dir():p=p/'index.html'
                if not p.is_file():out['bad'].append((name,addr,'missing')); continue
                dest=str(p.relative_to(root))
                if u.fragment and dest in paths and not any(a.get('id')==unquote(u.fragment) for t,a in paths[dest].tags):
                    out['bad'].append((name,addr,'anchor'))
    out['external']=sorted(out['external'])
    out['whatsapp_hidden_before_js']=any(t=='button' and a.get('value')=='whatsapp' and 'hidden' in a for t,a in paths['index.html'].tags)
    result[root.name]=out
print(json.dumps(result,indent=2))
assert not any(out['bad'] for out in result.values())
