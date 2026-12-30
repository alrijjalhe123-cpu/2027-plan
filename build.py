"""Inline src/ into one file: python3 build.py -> index.html"""
import base64,pathlib,re
d=pathlib.Path(__file__).parent;s=d/'src'
mime={'woff2':'font/woff2','webp':'image/webp'}
uri=lambda m:f"url(data:{mime[m[1].split('.')[-1]]};base64,{base64.b64encode((s/m[1]).read_bytes()).decode()})"
css=re.sub(r'url\((\w+\.(?:woff2|webp))\)',uri,(s/'style.css').read_text())
h=(s/'index.html').read_text()
h=h.replace('<link rel="stylesheet" href="style.css">','<style>\n'+css+'</style>').replace('<script src="app.js"></script>','<script>\n'+(s/'app.js').read_text()+'</script>')
(d/'index.html').write_text(h);print(len(h)//1024,'KB')
