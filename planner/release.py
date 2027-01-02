"""Run before every deploy: stamps file versions so phones pick up the update as one piece."""
import hashlib,json,re,pathlib
R=pathlib.Path(__file__).parent
fonts=sorted(p.relative_to(R).as_posix() for p in (R/'fonts').iterdir())
code=['store.js','print.js','app.js','diary.js','money.js','savings.js','start.js','app.css','money.css']
rest=['manifest.webmanifest','icons/roz-192.png','icons/roz-512.png']+fonts
h=lambda b:hashlib.sha256(b).hexdigest()[:10]
page=(R/'index.html').read_text()
for c in code+['fonts/fonts.css']:
    page=re.sub(r'"'+re.escape(c)+r'(\?v=\w+)?"',f'"{c}?v={h((R/c).read_bytes())}"',page)
(R/'index.html').write_text(page)
files=['./']+[f"{c}?v={h((R/c).read_bytes())}" for c in code+['fonts/fonts.css']]+[f for f in rest if f!='fonts/fonts.css']
sw=(R/'sw.js').read_text()
body=re.sub(r"^const V=.*$",'',sw,flags=re.M)
v=h(page.encode()+body.encode()+b''.join((R/f).read_bytes() for f in rest))
(R/'sw.js').write_text(re.sub(r"^const V=.*$",lambda m:f"const V='planner-{v}', FILES={json.dumps(files)};",sw,flags=re.M))
print('version',v)
