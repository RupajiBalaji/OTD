import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function generate(t) {
  for (const key of ['ivory', 'espresso', 'gold']) {
    if (!/^#[A-Fa-f0-9]{6}$/.test(t[key])) throw new Error('Invalid color ' + key);
  }
  if (!Number.isInteger(t.touchTarget) || t.touchTarget < 48 || !Number.isInteger(t.radius)) {
    throw new Error('Invalid Today dimensions');
  }
  if (new Set(t.occasions.map(o => o.label)).size !== t.occasions.length) {
    throw new Error('Duplicate occasion shortcut');
  }
  const quote = s => JSON.stringify(s).replaceAll('$', '\\$');
  const header = '// Generated from shared/today.json by node tool/sync-today.mjs\n';
  const dart = [
    header + "import 'package:flutter/material.dart';", '',
    'abstract final class TodayDesign {',
    ...['ivory', 'espresso', 'gold'].map(k => '  static const ' + k + ' = Color(0xFF' + t[k].slice(1) + ');'),
    '  static const radius = ' + t.radius + '.0;',
    '  static const touchTarget = ' + t.touchTarget + '.0;',
    '  static const heading = ' + quote(t.heading) + ';',
    '  static const image = ' + quote(t.image) + ';',
    '  static const shortcuts = <String, String>{',
    ...t.occasions.map(o => '    ' + quote(o.label) + ': ' + quote(o.mobile) + ','),
    '  };', '}', '',
  ].join('\n');
  const ts = header + 'export const todayDesign = ' + JSON.stringify(t, null, 2) + ' as const;\n';
  return {'app/lib/core/theme/today_design.dart': dart, 'web/src/todayDesign.ts': ts};
}

const root = new URL('../', import.meta.url);
const source = JSON.parse(readFileSync(new URL('shared/today.json', root), 'utf8'));
for (const [path, contents] of Object.entries(generate(source))) {
  const file = fileURLToPath(new URL(path, root));
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== contents) {
      throw new Error(path + ' is stale. Run node tool/sync-today.mjs');
    }
  } else {
    writeFileSync(file, contents);
  }
}
