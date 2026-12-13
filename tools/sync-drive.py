"""Build the embedded DriveSim port from the sibling simulator checkout.

Run python tools/sync-drive.py after installing the simulator's dependencies.
Vite builds a private staged copy, leaving the simulator and Tandem's main build alone.
"""
from hashlib import sha256
from pathlib import Path
import shutil
import subprocess

tools = Path(__file__).resolve().parent
arcade = tools.parent
root = arcade.parent
port = arcade / 'public' / 'ports' / 'drivesim'


def build(stage, out, reviewed=None, modules=None):
    dest = stage / 'src'
    if any(p.resolve() != p for p in (stage, dest, out, port)):
        raise RuntimeError('Unexpected DriveSim staging or output link')
    # Input adaptation removes the desktop-only wheel service. Check the source
    # revision before applying line ranges to avoid silently breaking controls.
    source = (root/'src/input.js').read_bytes().replace(b'\r\n', b'\n')
    if sha256(source).hexdigest() != '69811f2c0e478d5ec014633a657352fb659afdd8003e23b8f1b17e5f28828468':
        raise RuntimeError('Review the wheel service edits for this version of DriveSim')
    if reviewed is not None:
        # Automatic builds only see the reviewed public file list and source modules.
        dest.mkdir()
        for path in modules:
            shutil.copyfile(path, dest/path.name)
        for name in reviewed:
            target = stage/'public'/name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(root/'public'/name, target)
    else:
        shutil.copytree(root/'src', dest, dirs_exist_ok=True)
    for name in ('index.html','package.json'):
        shutil.copyfile(root/name, stage/name)
    shutil.copyfile(tools/'sync-drive.js', dest/'tandem.js')
    (stage/'vite.config.js').write_text("""import { resolve } from 'node:path'
    const root = resolve(import.meta.dirname,'../../..')
    export default {
      cacheDir: resolve(import.meta.dirname,'cache'),
      publicDir: resolve(PUBLIC_ROOT,'public'),
      resolve: { alias: {
        'lucide': resolve(root,'node_modules/lucide/dist/esm/lucide.js'),
        '@fontsource': resolve(root,'node_modules/@fontsource')
      }},
      build: { chunkSizeWarningLimit:960, rollupOptions:{output:{
        manualChunks:{three:['three'],networking:['peerjs']}
      }}}
    }
    """.replace('PUBLIC_ROOT', 'import.meta.dirname' if reviewed is not None else 'root'), encoding='utf8')

    def replace(old, new):
        nonlocal src
        if src.count(old) != 1:
            raise RuntimeError('DriveSim source changed near ' + old)
        src = src.replace(old, new)

    for filename in ('main','input','online'):
        path=root/'src'/(filename+'.js')
        src=path.read_text(encoding='utf8')
        if filename=='input':
            rows=src.splitlines(keepends=True)
            skip={15,33,41,50,51,52,69,74,122,143,151,152,365,407,423,*range(218,288),*range(302,306),*range(344,349),*range(488,493),*range(536,540)}
            rows[487]="      ${d ? details('wheel', 'Wheel setup', help) : ''}`;\n"
            skip.remove(488)
            src=''.join(l for i,l in enumerate(rows,1) if i not in skip)
            src=src.replace("drive.inputs.v2.", "tandem.drive.inputs.v2.").replace(" || feedbackChanged","")
            src=src.replace('normalize(pad, bridge = false)', 'normalize(pad)').replace('bridge ? pad.buttons.map(value => ({ value })) : pad.buttons', 'pad.buttons').replace("bridge ? 'SDL' : 'web'","'web'").replace("mapping, bridge, profileKey","mapping, profileKey").replace("(bridge ? 'Bridge · ' : '') + id","id")
        if filename=='main':
            src=src.replace("'drivesim.", "'tandem.drivesim.")
            replace("  controls.updateSpring(input.wheel && !page && !(race?.wait>0) ? car.steeringLoad : 0)\n",'')
            replace("import { Online } from './online.js'", "import { createOnline } from './tandem.js'")
            replace('online=new Online({','online=createOnline({')
            replace("  if(online.invite)menu('online')", """  if(online.tandem) {
        online.begin('Tandem',online.driverName,online.seat===0)
        if(online.isHost)notice('Tandem party · Open Multiplayer to start a race')
        else menu('online')
      } else if(online.invite)menu('online')""")
            replace("+'Room '+online.room+", "+(online.tandem?'Tandem party':'Room '+online.room)+")
        if filename=='online':
            src=src.replace("'drivesim.driver'", "'tandem.drivesim.driver'")
            replace("    try { localStorage.setItem(", "    if (!this.tandem) try { localStorage.setItem(")
            replace('    // Same-origin tabs', '    if (this.tandem) return this.openParty()\n    // Same-origin tabs')
            replace("    for (const p of this.players.values()) p.send({...info", """    if (this.tandem) return this.broadcast(info)
        for (const p of this.players.values()) p.send({...info""")
            replace("        for (const p of this.players.values()) p.send({type:'cars',gen:this.gen,cars,fleet})",
                    """        const frame = {type:'cars',gen:this.gen,cars,fleet}
            if (this.tandem) this.broadcast(frame)
            else for (const p of this.players.values()) p.send(frame)""")
            replace('this.sendIn = 1/20', 'this.sendIn = this.tandem ? .1 : 1/20')
            replace('Math.min(0.10,(time-p.sampled)', 'Math.min(this.tandem ? .18 : .10,(time-p.sampled)')
        (dest/path.name).write_text(src,encoding='utf8')
        subprocess.run(['node','--check',dest/path.name],check=True)

    subprocess.run(['node',root/'node_modules/vite/bin/vite.js','build','--configLoader','runner',
                    *(['--logLevel','warn'] if reviewed is not None else []), '--base','./','--outDir',out,'--emptyOutDir'], cwd=stage, check=True)
    index = (out/'index.html').read_text(encoding='utf8')
    if './assets/index-' not in index or not any('drivesim-net' in f.read_text(encoding='utf8')
                                                  for f in (out/'assets').glob('index-*.js')):
        raise RuntimeError('Invalid port build')


if __name__ == '__main__':
    out = arcade / '.tmp' / 'drive-port'
    build(arcade / '.tmp' / 'drive-src', out)
    shutil.copytree(out, port, dirs_exist_ok=True)
    for old in (port/'assets').glob('index-*.js'):
        if not (out/'assets'/old.name).exists():
            old.unlink()
