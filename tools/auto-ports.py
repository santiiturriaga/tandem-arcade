"""Stage trusted exports and refresh only clean, complete Tandem snapshots."""
import argparse
from hashlib import sha256
from html.parser import HTMLParser
import json
import os
import shutil
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
PORTS = ROOT / 'public' / 'ports'
SCRATCH = ROOT / '.tmp'
CONFIG = ROOT / '.env.ports.local'
GAMES = {'sunward', 'joyshift', 'tidefall', 'fractle', 'chimpillion', 'drivesim'}
standalone = runpy.run_path(str(TOOLS / 'sync-ports.py'))
drive = runpy.run_path(str(TOOLS / 'sync-drive.py'))['build']


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)


class InlineGame(HTMLParser):
    def __init__(self):
        super().__init__()
        self.script = self.executable = False

    def handle_starttag(self, tag, attrs):
        if tag != 'script':
            return
        attrs = dict(attrs)
        if 'src' in attrs:
            raise ValueError('Standalone export references an external script')
        self.script = attrs.get('type', '') in ('', 'module', 'text/javascript', 'application/javascript')

    def handle_endtag(self, tag):
        if tag == 'script':
            self.script = False

    def handle_data(self, data):
        if self.script and data.strip():
            self.executable = True


def validate_export(game, page):
    html = page.read_text(encoding='utf-8')
    if not html.rstrip().lower().endswith('</html>'):
        raise ValueError('Incomplete HTML export')
    if game == 'chimpillion':
        return  # The importer already verified each module and applied the room patch.
    canvas = {'sunward':'arcade', 'joyshift':'gl', 'tidefall':'minimap', 'fractle':'scene'}[game]
    parser = InlineGame()
    parser.feed(html)
    parser.close()
    if not parser.executable or f'id="{canvas}"' not in html:
        raise ValueError('Incomplete standalone game or changed canvas. Review this export.')


def inputs(game, value):
    if game == 'drivesim':
        if value is not True:
            raise ValueError('drivesim must be true for the parent checkout')
        root = ROOT.parent
        # HEAD defines the reviewed static assets. Never copy all of public/.
        prefix = 'public/ports/drivesim/'
        tracked = git('ls-tree', '-rz', '--name-only', 'HEAD', '--', prefix).decode().split('\0')
        reviewed = [Path(p[len(prefix):]) for p in tracked if p and
                    not p.startswith(prefix + 'assets/') and p != prefix + 'index.html']
        if Path('mark.svg') not in reviewed:
            raise ValueError('Missing reviewed DriveSim assets')
        if set(snapshot(root/'public')) != set(reviewed):
            raise ValueError('The DriveSim asset list changed. Review the new release before importing it.')
        modules = sorted(p for p in (root/'src').glob('*') if p.suffix in ('.js', '.css'))
        files = [root/'index.html', root/'package.json', root/'package-lock.json',
                 TOOLS/'sync-drive.js', TOOLS/'sync-drive.py', *modules,
                 *(root/'public'/name for name in reviewed)]
        return files, lambda work, out: drive(work, out, reviewed, modules)
    if game not in GAMES or not isinstance(value, str) or not value:
        raise ValueError('Expected a known standalone export path')
    source = Path(os.path.abspath(ROOT / value))
    files = [source, TOOLS/'sync-ports.py']
    if game == 'joyshift':
        files = [source/'index.html', source/'Third-party notices.txt', TOOLS/'sync-ports.py']
    elif game == 'tidefall':
        files.extend(source.parent/'node_modules'/package/'LICENSE' for package in
                     standalone['LICENSES'])
    elif game == 'chimpillion':
        files.extend([TOOLS/'chimpillion/room.js', TOOLS/'chimpillion/team.patch'])

    def build(work, out):
        out.mkdir()
        standalone['build'](game, source, out)
        validate_export(game, out/'index.html')
    return files, build


def fingerprint(files, base=None):
    digest = sha256()
    for path in sorted(files):
        if path.resolve(strict=True) != path or not path.is_file() or not path.stat().st_size:
            raise ValueError(f'Expected nonempty regular file: {path.name}')
        digest.update(str(path.relative_to(base) if base else path).encode())
        digest.update(sha256(path.read_bytes()).digest())
    return digest.hexdigest()


def snapshot(folder):
    if folder.resolve(strict=True) != folder:
        raise ValueError('Unexpected output link')
    files = {}
    for path in folder.rglob('*'):
        if path.resolve() != path:
            raise ValueError('Unexpected snapshot link')
        if path.is_file():
            files[path.relative_to(folder)] = path
    return files


def swap(stage, target, backup):
    target.rename(backup)
    try:
        stage.rename(target)
    except BaseException:
        backup.rename(target)
        raise


def refresh(game, value, check):
    files, build = inputs(game, value)
    target = PORTS / game
    previous = snapshot(target)
    before = fingerprint(previous.values(), target)
    source = fingerprint(files)
    state = SCRATCH / f'ports-{game}.json'
    if state.resolve() != state:
        raise ValueError('Unexpected cache link')
    cache = json.loads(state.read_text()) if not check and state.exists() else {}
    if not check and cache == dict(source=source, snapshot=before):
        return
    with tempfile.TemporaryDirectory(dir=SCRATCH) as tmp:
        work = Path(tmp)
        stage = work/'output'
        build(work, stage)
        built = snapshot(stage)
        staged_hash = fingerprint(built.values(), stage)
        if fingerprint(files) != source:
            raise ValueError('Export changed while staging, retry after the build finishes')
        changed = sorted(name for name in previous.keys() | built.keys()
                         if name not in built or name not in previous or
                         previous[name].read_bytes() != built[name].read_bytes())
        if not changed:
            print(f'{game}: {len(built)} files byte-identical')
        else:
            print(f'{game}: changed', ', '.join(map(str, changed)))
            if check:
                return 1
            if cache.get('snapshot') != before and git('status', '--porcelain', '--', f'public/ports/{game}'):
                raise ValueError('Preserving local edits, review the snapshot first')
            extras = previous.keys() - built.keys()
            if any(game != 'drivesim' or name.parent != Path('assets') or
                   name.suffix not in ('.js', '.css', '.woff', '.woff2') for name in extras):
                raise ValueError('Review unexpected snapshot files first')
            if fingerprint(snapshot(target).values(), target) != before:
                raise ValueError('Snapshot changed while staging')
            # Keep the backup outside the temporary build, even if rollback fails.
            backup = SCRATCH / f'ports-{game}.previous'
            if backup.exists() or backup.is_symlink():
                raise ValueError(f'Review existing backup {backup.name}')
            if len(changed) == 1 and changed[0] in previous and changed[0] in built:
                # A single-file refresh can be atomic even while a browser
                # is repeatedly fetching the current build.
                name = changed[0]
                built[name].replace(previous[name])
            else:
                swap(stage, target, backup)
                if fingerprint(snapshot(backup).values(), backup) != before:
                    raise ValueError(f'Concurrent local edit saved in {backup.name}. Review before syncing again.')
                shutil.rmtree(backup)
            print(f'{game}: refreshed')
        if not check:
            state_tmp = work/'state.json'
            # Only mark the exact staged bytes as importer-owned. A later
            # local edit must never become an auto-overwritable cache entry.
            state_tmp.write_text(json.dumps(dict(source=source, snapshot=staged_hash)))
            state_tmp.replace(state)
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--inputs', action='store_true')
    parser.add_argument('--game', choices=sorted(GAMES))
    args = parser.parse_args()
    if SCRATCH.resolve() != SCRATCH:
        raise ValueError('Unexpected scratch link')
    SCRATCH.mkdir(exist_ok=True)
    config = json.loads(CONFIG.read_text(encoding='utf-8-sig'))
    if not isinstance(config, dict) or not config or set(config) - GAMES:
        raise ValueError('Invalid game map in .env.ports.local')
    if args.game and args.game not in config:
        parser.error('Requested game is not configured')
    watched = {}
    status = 0
    for game, value in config.items():
        if args.game and args.game != game:
            continue
        try:
            if args.inputs:
                watched[game] = list(map(str, inputs(game, value)[0]))
            else:
                status = max(status, refresh(game, value, args.check) or 0)
        except Exception as error:
            print(f'{game}: {error}', file=sys.stderr)
            status = 2
    if args.inputs:
        print(json.dumps(watched))
    return status


if __name__ == '__main__':
    raise SystemExit(main())
