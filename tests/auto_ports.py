"""End-to-end tests on an isolated checkout. Run python tests/auto_ports.py."""
from pathlib import Path
import json
import runpy
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class AutoPorts(unittest.TestCase):
    def setUp(self):
        (ROOT/'.tmp').mkdir(exist_ok=True)
        scratch = tempfile.TemporaryDirectory(dir=ROOT/'.tmp')
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        (self.root/'tools').mkdir()
        for name in ['sync-drive.py', 'sync-ports.py', 'auto-ports.py', 'auto-ports.js']:
            shutil.copyfile(ROOT/'tools'/name, self.root/'tools'/name)
        self.source = self.root/'export.html'
        self.target = self.root/'public/ports/fractle/index.html'
        self.target.parent.mkdir(parents=True)
        self.old = '<html><title>Fractle Island</title><canvas id="scene"></canvas><script>document.title="old"</script></html>'
        self.new = self.old.replace('old', 'new')
        self.target.write_text(self.old)
        self.source.write_text(self.new)
        (self.root/'.env.ports.local').write_text(json.dumps({'fractle':'export.html'}))
        for args in [['init', '-q'], ['add', 'public'], ['-c','user.name=Test','-c','user.email=test@example.invalid',
                                                         'commit','-qm','fixture']]:
            subprocess.run(['git', *args], cwd=self.root, check=True)

    def invoke(self, *args, expected=0):
        result = subprocess.run(['node', 'tools/auto-ports.js', *args], cwd=self.root,
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, expected, result.stdout + result.stderr)
        return result.stdout + result.stderr

    def test_preview_refresh_skip_and_local_edits(self):
        self.assertIn('changed', self.invoke('--check', expected=1))
        self.assertEqual(self.target.read_text(), self.old)
        self.assertIn('refreshed', self.invoke())
        self.assertEqual(self.target.read_text(), self.new)
        timestamp = self.target.stat().st_mtime_ns
        self.invoke()
        self.assertEqual(self.target.stat().st_mtime_ns, timestamp)
        self.source.write_text(self.old)
        self.invoke()
        self.assertEqual(self.target.read_text(), self.old)
        self.target.write_text('my edits')
        self.assertIn('Preserving local edits', self.invoke(expected=2))
        self.assertEqual(self.target.read_text(), 'my edits')

    def test_bad_exports_and_extra_files(self):
        self.source.unlink()
        self.invoke(expected=2)
        self.source.write_text(self.new[:-8])
        self.assertIn('Incomplete HTML', self.invoke(expected=2))
        self.source.write_text(self.new)
        extra = self.target.parent/'personal.txt'
        extra.write_text('keep')
        self.invoke(expected=2)
        self.assertEqual(extra.read_text(), 'keep')
        self.assertEqual(self.target.read_text(), self.old)

    def test_no_empty_games_or_unbundled_scripts(self):
        for html in ['<html><title>Fractle Island</title></html>',
                     self.new.replace('<script>', '<script src="missing.js">'),
                     self.new.replace('document.title="new"', ''),
                     self.new.replace('id="scene"', 'id="unfinished"')]:
            self.source.write_text(html)
            self.invoke(expected=2)
            self.assertEqual(self.target.read_text(), self.old)

    def test_swap_rolls_back_on_failed_rename(self):
        swap = runpy.run_path(str(self.root/'tools/auto-ports.py'))['swap']
        with self.assertRaises(OSError):
            swap(self.root/'nonexistent', self.target.parent, self.root/'backup')
        self.assertEqual(self.target.read_text(), self.old)

    def test_dev_watches_completed_changes(self):
        subprocess.run(['node', '--input-type=module', '-e', """
          import { autoPorts } from './tools/auto-ports.js'
          import { readFileSync, writeFileSync } from 'node:fs'
          import { setTimeout as wait } from 'node:timers/promises'
          import { createServer } from 'vite'
          delete process.env.TANDEM_PORTS
          const server = await createServer({ configFile:false, plugins:[autoPorts()],
            server:{middlewareMode:true, hmr:false}, optimizeDeps:{noDiscovery:true} })
          try {
            const read = () => readFileSync('public/ports/fractle/index.html','utf8')
            if (!read().includes('new')) throw new Error('startup refresh missing')
            await wait(200)
            writeFileSync('export.html', read().replace('new','finished'))
            for (let i = 0; i < 60 && !read().includes('finished'); i++) await wait(150)
            if (!read().includes('finished')) throw new Error('watch refresh missing')
          } finally { await server.close() }
        """], cwd=self.root, check=True, timeout=20)


if __name__ == '__main__':
    unittest.main()
