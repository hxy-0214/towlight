"""Build the self-contained game with Kotlin/JS IR. No network requests."""
from pathlib import Path
import subprocess, os, sys, shutil, json, hashlib
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'dist'
def run_tool():
    kpath=os.environ.get('KOTLIN_HOME')
    if not kpath: raise SystemExit("Point KOTLIN_HOME at the Kotlin compiler in IntelliJ IDEA or a standalone copy of Kotlin 2.1.21.")
    k=Path(kpath).resolve()
    j=os.environ.get('JAVA_HOME')
    if not j or not Path(j).is_dir():raise SystemExit("Set JAVA_HOME to JDK 21 or the JetBrains Runtime first.")
    std=k/'lib/kotlin-stdlib-js.klib'
    assert std.is_file() and (k/'lib/kotlin-compiler.jar').is_file()
    java=Path(j)/'bin'/('java.exe' if os.name=='nt' else 'java')
    base=[str(java),'-Xmx1024m','-XX:ActiveProcessorCount=2','-Dfile.encoding=UTF-8','-Dkotlin.home='+str(k),'-cp',str(k/'lib/kotlin-compiler.jar'),'org.jetbrains.kotlin.cli.js.K2JSCompiler','-libraries',str(std),'-ir-output-name','towlight']
    sources=[str(f.resolve()) for f in sorted((ROOT/'engine').glob('*.kt'))]
    libdir=OUT/'lib'
    jsdir=OUT/'web'
    OUT.mkdir(exist_ok=True)
    subprocess.run(base+['-Xir-produce-klib-file','-ir-output-dir',str(libdir)]+sources,cwd=ROOT,check=True)
    subprocess.run(base+['-Xir-produce-js','-Xinclude='+str(libdir/'towlight.klib'),'-Xir-dce','-ir-output-dir',str(jsdir),'-module-kind','plain','-main','noCall','-Xgenerate-dts'],cwd=ROOT,check=True)
    target=jsdir/'towlight.js'
    print('Kotlin/JS',len(target.read_bytes()),hashlib.sha256(target.read_bytes()).hexdigest(),flush=True)
if __name__=='__main__':
    run_tool()
