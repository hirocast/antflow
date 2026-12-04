#!/usr/bin/env node
// Antflow バージョン一括更新スクリプト
// 使い方:
//   node scripts/bump_version.mjs                 # 次のバージョンIDを自動採番（例: 20261203o -> 20261203p）
//   node scripts/bump_version.mjs 20261204a       # 指定バージョンIDへ更新
//   node scripts/bump_version.mjs --headline "✨ 新機能" --note "詳細1" --note "詳細2"

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  let targetVer = null;
  let headline = null;
  const notes = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--headline' && i + 1 < argv.length) {
      headline = argv[++i];
    } else if (a === '--note' && i + 1 < argv.length) {
      notes.push(argv[++i]);
    } else if (!a.startsWith('-') && !targetVer) {
      targetVer = a;
    }
  }
  return { targetVer, headline, notes };
}

function getJstNow() {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const yyyy = String(jst.getUTCFullYear());
  const mm = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(jst.getUTCDate()).padStart(2, '0');
  const hh = String(jst.getUTCHours()).padStart(2, '0');
  const mi = String(jst.getUTCMinutes()).padStart(2, '0');
  return { ymd: `${yyyy}${mm}${dd}`, date: `${yyyy}/${mm}/${dd}`, shortDate: `${mm}/${dd}`, time: `${hh}:${mi}` };
}

function nextVersionId(current, todayYmd) {
  const m = String(current || '').match(/^(\d{8})([a-z]+)$/);
  if (!m || m[1] !== todayYmd) {
    return `${todayYmd}a`;
  }
  const suffix = m[2];
  // a..z -> aa..az or increment last char
  const last = suffix.charCodeAt(suffix.length - 1);
  if (last < 122) {
    return `${todayYmd}${suffix.slice(0, -1)}${String.fromCharCode(last + 1)}`;
  }
  return `${todayYmd}${suffix}a`;
}

const { targetVer, headline, notes } = parseArgs(process.argv.slice(2));
const bootPath = path.join(ROOT, 'boot.js');
const htmlPath = path.join(ROOT, 'index.html');
const verJsonPath = path.join(ROOT, 'version.json');

const bootSrc = fs.readFileSync(bootPath, 'utf8');
const curMatch = bootSrc.match(/window\.AF_APP_VER\s*=\s*['"]([^'"]+)['"]/);
if (!curMatch) {
  console.error('boot.js から現在の AF_APP_VER が見つかりません');
  process.exit(1);
}
const currentVer = curMatch[1];
const jst = getJstNow();
const nextVer = targetVer || nextVersionId(currentVer, jst.ymd);

if (nextVer === currentVer) {
  console.error(`バージョンが現在と同じです: ${currentVer}`);
  process.exit(1);
}

// 1. boot.js 更新
const nextBoot = bootSrc.replace(
  /window\.AF_APP_VER\s*=\s*['"][^'"]+['"]/,
  `window.AF_APP_VER = '${nextVer}'`
);
fs.writeFileSync(bootPath, nextBoot, 'utf8');

// 2. index.html 更新 (?v=... を一括置換)
const htmlSrc = fs.readFileSync(htmlPath, 'utf8');
const nextHtml = htmlSrc
  .replace(/(href="style\.css\?v=)[^"]+(")/g, `$1${nextVer}$2`)
  .replace(/(<script\s+src="[^"]+\?v=)[^"]+(")/g, `$1${nextVer}$2`);
fs.writeFileSync(htmlPath, nextHtml, 'utf8');

// 3. version.json 更新
const verData = JSON.parse(fs.readFileSync(verJsonPath, 'utf8'));
verData.version = nextVer;
verData.date = jst.date;
verData.time = jst.time;
if (headline) {
  verData.headline = headline;
  verData.notes = notes.length ? notes : [headline];
  verData.history = verData.history || [];
  verData.history.unshift({
    version: nextVer,
    date: jst.shortDate,
    time: jst.time,
    title: headline,
    notes: verData.notes
  });
} else if (Array.isArray(verData.history) && verData.history.length > 0) {
  verData.history[0].version = nextVer;
  verData.history[0].date = jst.shortDate;
  verData.history[0].time = jst.time;
}
fs.writeFileSync(verJsonPath, JSON.stringify(verData, null, 2) + '\n', 'utf8');

console.log(`✅ バージョンを更新しました: ${currentVer} -> ${nextVer} (${jst.date} ${jst.time} JST)`);
if (!headline) {
  console.log('ℹ️  --headline 未指定のため、version.json の先頭履歴の version/date/time のみ更新しました。');
}
