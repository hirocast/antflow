#!/usr/bin/env node
// Antflow Web 版 統合チェックスクリプト
// 使い方: node scripts/check.mjs  (または npm run check)

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0;
let warnings = 0;

function ok(msg) {
  console.log(`[OK] ${msg}`);
}
function warn(msg) {
  warnings++;
  console.warn(`[WARN] ${msg}`);
}
function fail(msg) {
  errors++;
  console.error(`[ERR] ${msg}`);
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// 1. JS / MJS 構文チェック
const jsTargets = [];
for (const entry of fs.readdirSync(ROOT, { withFileTypes: true })) {
  if (entry.isFile() && /\.(js|mjs)$/.test(entry.name)) {
    jsTargets.push(entry.name);
  }
}
for (const sub of ['scripts', 'worker']) {
  const dir = path.join(ROOT, sub);
  if (!fs.existsSync(dir)) continue;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && /\.(js|mjs)$/.test(entry.name)) {
      jsTargets.push(path.join(sub, entry.name));
    }
  }
}
jsTargets.sort();

let syntaxOk = 0;
for (const rel of jsTargets) {
  try {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
    syntaxOk++;
  } catch (err) {
    fail(`構文エラー (${rel}): ${err.stderr?.toString().trim() || err.message}`);
  }
}
if (syntaxOk === jsTargets.length) {
  ok(`JS/MJS 構文チェック (${syntaxOk} ファイル)`);
}

// 2. JSON パースチェック (version.json, manifest.json)
let versionData = null;
try {
  versionData = JSON.parse(readText('version.json'));
  const required = ['version', 'date', 'headline', 'notes', 'history'];
  const missing = required.filter((k) => !(k in versionData));
  if (missing.length) {
    fail(`version.json に必須キーが不足: ${missing.join(', ')}`);
  } else if (!Array.isArray(versionData.history) || versionData.history.length === 0) {
    fail('version.json の history が空です');
  } else {
    ok(`version.json 形式OK (version=${versionData.version}, history=${versionData.history.length}件)`);
  }
} catch (err) {
  fail(`version.json パースエラー: ${err.message}`);
}

try {
  const manifest = JSON.parse(readText('manifest.json'));
  if (!manifest.name || !manifest.start_url) {
    warn('manifest.json に name または start_url がありません');
  } else {
    ok('manifest.json 形式OK');
  }
} catch (err) {
  fail(`manifest.json パースエラー: ${err.message}`);
}

// 3. boot.js と index.html のバージョン・スクリプト整合性
const bootSrc = readText('boot.js');
const verMatch = bootSrc.match(/window\.AF_APP_VER\s*=\s*['"]([^'"]+)['"]/);
const bootVer = verMatch ? verMatch[1] : null;
if (!bootVer) {
  fail('boot.js から window.AF_APP_VER を取得できません');
}

const filesMatch = bootSrc.match(/window\.AF_FILES\s*=\s*\[([^\]]+)\]/s);
let afFiles = [];
if (!filesMatch) {
  fail('boot.js から window.AF_FILES を取得できません');
} else {
  afFiles = [...filesMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
}

const htmlSrc = readText('index.html');
const cssMatch = htmlSrc.match(/href="style\.css\?v=([^"]+)"/);
const cssVer = cssMatch ? cssMatch[1] : null;
if (!cssVer) {
  fail('index.html の style.css に ?v=... がありません');
} else if (bootVer && cssVer !== bootVer) {
  fail(`バージョン不一致: boot.js=${bootVer} vs index.html style.css=${cssVer}`);
}

if (versionData && bootVer) {
  if (versionData.version !== bootVer) {
    fail(`バージョン不一致: boot.js=${bootVer} vs version.json=${versionData.version}`);
  }
  if (versionData.history?.[0]?.version !== bootVer) {
    fail(`バージョン不一致: boot.js=${bootVer} vs version.json history[0]=${versionData.history?.[0]?.version}`);
  }
}

const scriptTags = [...htmlSrc.matchAll(/<script\s+src="([^"]+?)(?:\?v=([^"]+))?"><\/script>/g)];
const htmlScripts = [];
for (const [, file, ver] of scriptTags) {
  if (file !== 'boot.js' && file !== 'boot_check.js') {
    htmlScripts.push(file);
  }
  if (!ver) {
    fail(`index.html の <script src="${file}"> に ?v=... がありません`);
  } else if (bootVer && ver !== bootVer) {
    fail(`バージョン不一致: index.html ${file}?v=${ver} (期待: ${bootVer})`);
  }
}

if (afFiles.length && htmlScripts.length) {
  const sameOrder =
    afFiles.length === htmlScripts.length &&
    afFiles.every((f, i) => f === htmlScripts[i]);
  if (!sameOrder) {
    fail(`boot.js の AF_FILES と index.html の <script> 順が一致しません\n  AF_FILES: ${afFiles.join(', ')}\n  HTML:     ${htmlScripts.join(', ')}`);
  } else {
    ok(`バージョン・スクリプト整合性OK (v=${bootVer}, ${afFiles.length}本)`);
  }
}

// 4. AF_FILES 各ファイルの存在 & AF_LOADED 登録確認
let loadedOk = 0;
for (const f of afFiles) {
  const full = path.join(ROOT, f);
  if (!fs.existsSync(full)) {
    fail(`AF_FILES に登録されたファイルが存在しません: ${f}`);
    continue;
  }
  const tail = fs.readFileSync(full, 'utf8').split(/\r?\n/).slice(-30).join('\n');
  if (!tail.includes(`'${f}'`) && !tail.includes(`"${f}"`)) {
    fail(`${f} の末尾付近に AF_LOADED への '${f}' 登録が見当たりません`);
  } else {
    loadedOk++;
  }
}
if (loadedOk === afFiles.length && afFiles.length > 0) {
  ok(`AF_LOADED 登録チェック (${loadedOk}/${afFiles.length})`);
}

// 5. ORDER / ARTS 整合性チェック
try {
  const sandbox = { window: {}, AF_LOADED: [] };
  vm.runInNewContext(readText('base.js') + '\nwindow.__ORDER = ORDER;', sandbox);
  vm.runInNewContext(readText('arts.js') + '\nwindow.__ARTS = ARTS;', sandbox);
  const order = sandbox.window.__ORDER;
  const arts = sandbox.window.__ARTS;

  if (!Array.isArray(order) || !Array.isArray(arts)) {
    fail('ORDER または ARTS が配列として読み込めませんでした');
  } else {
    const seen = new Set();
    const dupes = [];
    const missingArts = [];
    for (const id of order) {
      if (seen.has(id)) dupes.push(id);
      seen.add(id);
      if (!Number.isInteger(id) || id < 1 || !arts[id - 1]) missingArts.push(id);
    }
    if (dupes.length) fail(`ORDER に重複ステージIDがあります: ${dupes.join(', ')}`);
    if (missingArts.length) fail(`ORDER のステージIDが ARTS に存在しません: ${missingArts.join(', ')}`);
    if (!dupes.length && !missingArts.length) {
      ok(`ステージデータ整合性OK (ORDER=${order.length}ステージ)`);
    }
  }
} catch (err) {
  fail(`ステージデータ評価エラー: ${err.message}`);
}

// 6. BGM 検証スクリプト実行
try {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/verify_bgm.mjs')], { stdio: 'pipe' });
  ok('BGM 検証 (scripts/verify_bgm.mjs) エラーなし');
} catch (err) {
  fail(`BGM 検証エラー:\n${err.stdout?.toString() || ''}\n${err.stderr?.toString() || err.message}`);
}

console.log('');
if (errors > 0) {
  console.error(`❌ チェック失敗: ${errors}件のエラー, ${warnings}件の警告`);
  process.exit(1);
} else {
  console.log(`✅ 全チェック合格！(0エラー, ${warnings}件の警告)`);
}
