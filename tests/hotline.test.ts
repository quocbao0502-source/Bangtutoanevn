import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync('index.html', 'utf8');
for (const blocked of [true, false]) {
  test('Hotline starts with ' + (blocked ? 'blocked storage' : 'previous configuration'), async () => {
    const errors: string[] = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', e => errors.push(e.message));
    const dom = new JSDOM(html, {
      url: 'https://example.org/', runScripts: 'dangerously', virtualConsole,
      beforeParse(window) {
        if (blocked) {
          for (const name of ['localStorage', 'sessionStorage']) {
            Object.defineProperty(window, name, { get() { throw new Error('blocked'); } });
          }
        } else {
          window.localStorage.setItem('evn_hotline_admin_saved', JSON.stringify({ badgeBlock1: '42' }));
        }
      },
    });
    try {
      await new Promise(resolve => dom.window.addEventListener('load', resolve));
      assert.deepEqual(errors, []);
      if (!blocked) assert.equal(dom.window.document.getElementById('badgeBlock1')!.innerText, '42');
      assert.ok(JSON.parse(dom.window.saveAllAdminData()).costRates);
    } finally {
      dom.window.close();
    }
  });
}
