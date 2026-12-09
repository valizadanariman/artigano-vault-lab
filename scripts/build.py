"""Build a platform-specific browser launcher and archive for distribution."""
from pathlib import Path
import os, platform, shutil, subprocess, sys, tarfile, zipfile
root=Path(__file__).resolve().parents[1]
platform_name={'Windows':'windows','Linux':'linux','Darwin':'macos'}[platform.system()]
arch={'AMD64':'x64','x86_64':'x64','arm64':'arm64','aarch64':'arm64','ARM64':'arm64'}[platform.machine()]
name='ArtiganoVaultLab'; version='1.0.0'; base=f'{name}-{version}-{platform_name}-{arch}'
assets=root/'release';assets.mkdir(exist_ok=True)
# Use one-file console launcher: window displays local URL and shutdown instruction.
shutil.copy2(root/"LICENSE",root/"web/LICENSE")
args=[sys.executable,'-m','PyInstaller','--noconfirm','--clean','--onefile','--name',name,'--add-data',f'{root / "web"}{os.pathsep}web']
if platform_name=='windows': args+=['--icon',str(root/'web/assets/icon.ico')]
subprocess.run(args+[str(root/'launcher.py')],cwd=root,check=True)
exe=root/'dist'/(name+('.exe' if platform_name=='windows' else ''))
if platform_name=='windows': shutil.copy2(exe,assets/(base+'.exe'))
# Accompany all builds with the license notices; Windows users can choose EXE directly.
files=[(exe,exe.name),(root/'LICENSE','LICENSE'),(root/'web/vendor/THREE-LICENSE.txt','THREE-LICENSE.txt'),(root/'docs/QUICKSTART.md','QUICKSTART.md')]
if platform_name=='linux':
    with tarfile.open(assets/(base+'.tar.gz'),'w:gz') as t:
        for path,arc in files:t.add(path,arcname=arc)
else:
    with zipfile.ZipFile(assets/(base+'.zip'),'w',zipfile.ZIP_DEFLATED) as z:
        for path,arc in files:z.write(path,arc)
