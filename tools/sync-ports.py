"""Refresh local browser builds. See PORTS.md for sources and review steps."""
import argparse
from hashlib import sha256
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
EXTRAS = ROOT / 'tools' / 'chimpillion'
PORTS = ROOT / 'public' / 'ports'
LICENSES = ['three', 'lucide', '@fontsource/barlow-condensed',
            '@fontsource/ibm-plex-mono', '@fontsource/manrope']


def chimpillion(source, dest):
    # The standalone export includes the fonts, credits and full prompt bank.
    html = source.read_text(encoding='utf-8')
    if '<title>Chimpillion' not in html:
        raise ValueError('Expected a Chimpillion export')
    head, rest = html.split('<style>')
    css, rest = rest.split('</style>')
    body, rest = rest.split('<script>')
    js, end = rest.split('</script>')
    names = 'forest chimp logo audio quiz bank room ui scene'.split()
    # A single release key invalidates the entire frame, including the bank
    # whose answer indices must match the multiplayer protocol.
    version = sha256(html.encode() + (EXTRAS/'room.js').read_bytes() + (EXTRAS/'team.patch').read_bytes()).hexdigest()[:12]
    scripts = '\n'.join(f'<script src="./{name}.js?v={version}"></script>' for name in names)
    page = head + f'<link rel="stylesheet" href="./style.css?v={version}">' + body + scripts + end
    (dest / 'index.html').write_bytes((page.rstrip() + '\n').encode())
    (dest / 'style.css').write_bytes((css + '\n').encode())

    # Split only outer modules. Retain all question files between nature and ui.
    prefix = "'use strict';\n"
    sections = {}
    for name in reversed(names):
        if name == 'room':
            continue
        marker = '// ' + ('nature' if name == 'bank' else name) + '.js\n'
        js, part = js.split(marker)
        if not part.endswith(('\n;\n', '\n;\n\n')):
            raise ValueError(f'Unexpected separator after {name}')
        code = '\n' + marker + part.rstrip() if name == 'bank' else part.rstrip()[:-1].rstrip()
        sections[name] = prefix + code + '\n'
    if js.strip() != prefix.strip():
        raise ValueError('Unexpected Chimpillion script preamble')
    for name, code in sections.items():
        (dest / (name + '.js')).write_bytes(code.encode())
    room = (EXTRAS / 'room.js').read_bytes()
    (dest / 'room.js').write_bytes(room)
    # The original room script and its startup call share a final line ending.
    line_end = b'\r\n' if room.endswith(b'\r\n') else b'\n'
    with (dest / 'scene.js').open('ab') as scene:
        scene.write(b'trekRoom.init();' + line_end)
    if "const party=typeof trekRoom===" not in sections['ui']:
        subprocess.run(['git', 'apply', '--no-index', '--whitespace=nowarn', '-'],
                       cwd=dest, input=(EXTRAS / 'team.patch').read_bytes(), check=True)


def build(game, source, dest):
    if game == 'chimpillion':
        return chimpillion(source, dest)
    if game == 'joyshift':
        notice = 'Third-party notices.txt'
        (dest / notice).write_bytes((source / notice).read_bytes())
        source = source / 'index.html'
    html = source.read_bytes()
    if b'<title>' + game.encode() not in html.lower():
        raise ValueError(f'Expected a {game} export')
    if game == 'sunward':
        anchor = b'.flight{text-align:center;text-shadow:2px 2px var(--ink)'
        if html.count(anchor) != 1 or b'.stage > ' + anchor in html:
            raise ValueError('Review Sunward flight selector')
        html = html.replace(anchor, b'.stage > ' + anchor)
    if game == 'tidefall':
        anchor = b'  <style>@font-face'
        if html.count(anchor) != 1 or b'rel="icon"' in html:
            raise ValueError('Review TIDEFALL favicon')
        html = html.replace(anchor, b'  <link rel="icon" href="data:,">\n' + anchor)
        notices = []
        for package in LICENSES:
            path = source.parent / 'node_modules' / package / 'LICENSE'
            notices.append(package + '\n' + path.read_text(encoding='utf-8').strip())
        text = '\n\n\n'.join(notices) + '\n'
        (dest / 'THIRD-PARTY-NOTICES.txt').write_bytes(text.replace('\n', '\r\n').encode())
    (dest / 'index.html').write_bytes(html)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', choices=['sunward', 'joyshift', 'tidefall', 'fractle', 'chimpillion'])
    parser.add_argument('source', type=Path, help='standalone HTML or Joyshift directory')
    parser.add_argument('--install', action='store_true', help='replace changed snapshot files after staging')
    args = parser.parse_args()
    target = PORTS / args.game
    scratch = ROOT / '.tmp'
    if target.resolve() != target or scratch.resolve() != scratch:
        parser.error('Unexpected link in output path')
    scratch.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as tmp:
        stage = Path(tmp)
        build(args.game, args.source.resolve(strict=True), stage)
        expected = {f.name for f in stage.iterdir()}
        existing = {f.name for f in target.glob('*')}
        if existing - expected:
            parser.error(f'Review unexpected snapshot files first: {sorted(existing - expected)}')
        changed = []
        normalized = []
        for name in sorted(expected):
            path = target / name
            if path.resolve() != path:
                parser.error(f'Unexpected output link: {name}')
            current = path.read_bytes() if path.exists() else None
            built = (stage / name).read_bytes()
            if current == built:
                continue
            # Git checks text out as LF. Leave such files alone on refresh.
            if current == built.replace(b'\r\n', b'\n'):
                normalized.append(name)
            else:
                changed.append(name)
        if normalized:
            print(args.game, 'matches after Git LF normalization:', ', '.join(normalized))
        if not changed:
            print(f'{args.game}: {len(expected) - len(normalized)} files byte-identical')
            return 0
        print(args.game, 'changed:', ', '.join(changed))
        if not args.install:
            return 1
        target.mkdir(parents=True, exist_ok=True)
        for name in changed:
            (stage / name).replace(target / name)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
