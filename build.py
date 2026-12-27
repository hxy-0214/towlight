"""Produce a self-contained offline build using a verified local Kotlin/JS output."""
from pathlib import Path
import sys, base64, json, re, hashlib
from compile_engine import ROOT, OUT, run_tool

def binary(f):
    return base64.b64encode((ROOT/f).read_bytes()).decode("ascii")
def text(f):
    return (ROOT/f).read_text(encoding='utf8')
def asjs(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def assemble():
    kernel=OUT/'web'/'towlight.js'
    template=text('web/template.html')
    for key,name in [('relay','BarlowCondensed-BlackItalic.ttf'),('gauge','IBMPlexMono-Bold.ttf'),('east','Barlow-Bold.ttf')]:
        template=template.replace('@@'+key+'@@',binary('face/'+name))
    samples={f.stem:binary(f) for f in sorted((ROOT/'sound').glob('*.wav'))}
    assert set(samples)=={'tide','dip','haul','clasp','bell','knock'}
    em="data:image/svg+xml;base64,"+binary('web/mark.svg')
    notes="TOWLIGHT\n\nOriginal co-op rescue game. AI tools contributed to the design and generated the code, illustrations, effects and tests. No game server, camera or microphone required.\n\nBarlow and Barlow Condensed — The Barlow Project Authors. IBM Plex Mono — IBM Corp. Embedded font files retain their respective licenses.\nKotlin/JS standard library — JetBrains and the Kotlin contributors. The compiler removed unused library code.\nSound effects and water ambience generated for this game with Sound.\n"
    notes+="\nOriginal game code, documentation and game assets\n"+text("LICENSE")+"\n\nThird-party components retain the licenses below.\n"
    for f in sorted((ROOT/'licenses').glob('*.txt')):
        notes+='\n\n'+f.stem+'\n\n'+text(f)
    defs="const AUDIO="+asjs(samples)+";\nconst EMBLEM="+asjs(em)+";\nconst LICENSES="+asjs(notes)+";\n"
    js=defs+'\n'.join(text('web/'+nm+'.js') for nm in ('harbor','session','sound','controls'))
    html=template.replace('@@engine@@',text(kernel)).replace('@@ui@@',js)
    assert not any('@@'+tag+'@@' in html for tag in ['engine','ui','relay','gauge','east'])
    assert html.count('<script>')==1 and html.count('</script>')==1
    assert not re.search(r'''[A-Z]:[\\/]+Users|@(?:qq|gmail)\.com|gh[pousr]_[A-Za-z0-9]{12,}|\b(?:fetch\s*\(|WebSocket\s*\(|XMLHttpRequest|navigator\.mediaDevices|sendBeacon|eval\s*\()''',html)
    OUT.mkdir(exist_ok=True)
    dest=OUT/'Towlight.html'
    dest.write_bytes(html.encode('utf8'))
    print('Ready',dest.name,dest.stat().st_size,hashlib.sha256(dest.read_bytes()).hexdigest())
if __name__=='__main__':
    if '--ui-only' not in sys.argv:run_tool()
    assemble()
