#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'src', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

/* 生成する断片：src/js/55-phys-samples.js ＝ src/phys/samples/*.json（物理の実験のサンプル。台帳Z-173）を1つの配列にしたもの。
   サンプルを足す・直す時は、JSONを編集して `node tools/build.js`。生成物を手で直さない（--check は、ずれていると失敗する）。 */
function genSamples() {
  const dir = path.join(root, 'src', 'phys', 'samples');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : [];
  const items = files.map(f => {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    const obj = JSON.parse(text);
    const s = JSON.stringify(obj);
    if (s.includes('</')) throw new Error(f + ': "</" は使えません（HTMLの<script>を閉じてしまうため）');
    return s;
  });
  return '/* ===== 物理の実験のサンプル（生成物。台帳Z-173）=====\n' +
    '   src/phys/samples/*.json から `node tools/build.js` が作る。直接は編集しない。形式は PHYSICS_SAMPLES.md と src/js/52-phys-scenario.js の KEYS。 */\n' +
    'const PHYS_SAMPLES=[\n' + items.join(',\n') + '\n];\n';
}
const samplesPath = path.join(root, 'src', 'js', '55-phys-samples.js');
const samplesText = genSamples();
const samplesStale = !fs.existsSync(samplesPath) || fs.readFileSync(samplesPath, 'utf8') !== samplesText;
if (samplesStale && !process.argv.includes('--check')) fs.writeFileSync(samplesPath, samplesText);
/* 別リポジトリの部品（ビジュアルプログラミングなど）の差し込み口：マニフェストの「?」つきの断片は、ファイルがあれば入れ、無ければ飛ばす
   （例：`?ext/vp.js`。別リポジトリが作った `dist/vp.js` を `src/ext/vp.js` に置くと、次のビルドから入る。無ければ本体だけのHTMLになる）。
   `--base` は、「?」つきの断片を中身の代わりに印（行頭の `/*@EXT ファイル名` と閉じ記号）にした本体だけのHTMLを `dist/index.base.html` に出す（別リポジトリが、この印へ自分の断片を差し込んで試す土台）。 */
const baseMode = process.argv.includes('--base');
const assemble = base => manifest.fragments
  .map(fragment => {
    if (!fragment.startsWith('?')) return fs.readFileSync(path.join(root, 'src', fragment), 'utf8');
    const rel = fragment.slice(1), p = path.join(root, 'src', rel);
    if (base) return `/*@EXT ${rel}*/\n`;
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  })
  .join('');
const content = assemble(baseMode);
const basePath = path.join(root, 'dist', 'index.base.html');
const outputPath = baseMode ? basePath : path.join(root, manifest.output);
if (baseMode) fs.mkdirSync(path.dirname(outputPath), { recursive: true });

if (process.argv.includes('--check') && baseMode) { console.error('--check と --base は一緒に使えません'); process.exitCode = 1; }
else if (process.argv.includes('--check')) {
  if (samplesStale) {
    console.error('OUT_OF_DATE: src/js/55-phys-samples.js does not match src/phys/samples/*.json (run node tools/build.js)');
    process.exitCode = 1;
  } else if (!fs.existsSync(outputPath) || !Buffer.from(content).equals(fs.readFileSync(outputPath))) {
    console.error(`OUT_OF_DATE: ${manifest.output} does not match src fragments`);
    process.exitCode = 1;
  } else if (!fs.existsSync(basePath) || !Buffer.from(assemble(true)).equals(fs.readFileSync(basePath))) {
    console.error('OUT_OF_DATE: dist/index.base.html（VPへ渡す土台）が src の断片と一致しません（node tools/build.js --base）');
    process.exitCode = 1;
  } else {
    console.log(`BUILD_MATCH: ${manifest.output}, dist/index.base.html`);
  }
} else {
  fs.writeFileSync(outputPath, content);
  console.log(`BUILT: ${baseMode ? 'dist/index.base.html' : manifest.output}`);
}
