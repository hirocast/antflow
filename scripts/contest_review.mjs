#!/usr/bin/env node
// File: scripts/contest_review.mjs
// コンテスト応募作品の集計・選考レポート生成・受賞ラベル付与・結果発表お知らせ配信ツール
//
// 使い方:
//   node scripts/contest_review.mjs                                  # 現行コンテストの選考レポートを表示
//   node scripts/contest_review.mjs --award <Issue番号> <gold|silver|join> [--praise "講評コメント"]
//   node scripts/contest_review.mjs --announce --title "🏆 結果発表..." --body "本文..."
//   node scripts/contest_review.mjs --owner-hash <AF-XXXX-XXXX>      # OWNER_PLAYER_ID_HASHES 用のSHA-256を計算

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REPO = 'hirocast/antflow';

function ghJson(args) {
  const out = execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  return JSON.parse(out);
}

function readContestConfig() {
  const src = fs.readFileSync(path.join(ROOT, 'maker.js'), 'utf8');
  const m = src.match(/const CONTEST = \{([\s\S]*?)\n  \};/);
  if (!m) throw new Error('maker.js から CONTEST 定義を読み取れませんでした');
  const block = m[1];
  const pickStr = (k) => {
    const r = block.match(new RegExp(`${k}:\\s*'([^']*)'`));
    return r ? r[1] : '';
  };
  const pickBool = (k) => {
    const r = block.match(new RegExp(`${k}:\\s*(true|false)`));
    return r ? r[1] === 'true' : false;
  };
  const pickNum = (k) => {
    const r = block.match(new RegExp(`${k}:\\s*(\\d+)`));
    return r ? Number(r[1]) : 0;
  };
  return {
    id: pickStr('id'),
    round: pickNum('round'),
    name: pickStr('name'),
    enabled: pickBool('enabled'),
    startAt: pickStr('startAt'),
    endAt: pickStr('endAt'),
    judged: pickBool('judged'),
    period: pickStr('period')
  };
}

function parseStageStats(statIssues) {
  const merged = {};
  for (const iss of statIssues) {
    const m = String(iss.body || '').match(/<!--\s*STAGE_STATS_JSON:([\s\S]*?)-->/);
    if (!m) continue;
    try {
      const obj = JSON.parse(m[1]);
      for (const [k, v] of Object.entries(obj)) {
        const cur = merged[k];
        if (!cur || (Number(v.p) || 0) >= (Number(cur.p) || 0)) merged[k] = v;
      }
    } catch (e) {}
  }
  return merged;
}

function parseEntry(iss, stats, startMs, endMs) {
  const body = String(iss.body || '');
  const labels = (iss.labels || []).map(l => typeof l === 'string' ? l : l.name);
  const nm = body.match(/^- ステージ名:\s*(.+)$/m);
  const am = body.match(/^- 作者:\s*(.+)$/m);
  const sm = body.match(/^- サイズ:\s*(.+)$/m);
  const rm = body.match(/^- アレンジ:\s*(.+)$/m);
  const om = body.match(/^- コンテスト・公式採用:\s*(.+)$/m);
  const hm = body.match(/^- 内容ID:\s*([a-f0-9]+)$/im);
  const createdMs = iss.createdAt ? Date.parse(iss.createdAt) : 0;
  const allowOfficial = !!(om && /OK/i.test(om[1]));
  const inPeriod = (!startMs || !createdMs || createdMs >= startMs - 12 * 3600 * 1000) &&
                   (!endMs || !createdMs || createdMs <= endMs + 6 * 3600 * 1000);
  const awardLabel = labels.find(l => l.startsWith('award-')) || '';
  const hash = hm ? hm[1].trim() : '';
  const stat = (hash && stats[hash]) || null;
  return {
    number: iss.number,
    name: nm ? nm[1].trim() : String(iss.title || '').replace(/^\[作品投稿\]\s*/, ''),
    author: am ? am[1].trim() : '（未記載）',
    size: sm ? sm[1].trim() : '',
    remix: rm ? rm[1].trim() : '',
    allowOfficial,
    inPeriod,
    isContestEntry: allowOfficial && inPeriod,
    hash,
    awardLabel,
    createdAt: iss.createdAt || '',
    stat
  };
}

function formatJst(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  }).format(d) + ' JST';
}

function main() {
  const args = process.argv.slice(2);

  if (args[0] === '--owner-hash') {
    const pid = String(args[1] || '').trim().toUpperCase();
    if (!pid) {
      console.error('使い方: node scripts/contest_review.mjs --owner-hash AF-XXXX-XXXX');
      process.exit(1);
    }
    const h = crypto.createHash('sha256').update('af-owner:' + pid).digest('hex');
    console.log(JSON.stringify({ playerId: pid, sha256: h }, null, 2));
    return;
  }

  const contest = readContestConfig();

  if (args[0] === '--award') {
    const issueNum = args[1];
    const tier = args[2];
    const praiseIdx = args.indexOf('--praise');
    const praise = praiseIdx >= 0 ? args[praiseIdx + 1] : '';
    const map = { gold: 'award-gold', silver: 'award-silver', join: 'award-join' };
    if (!issueNum || !map[tier]) {
      console.error('使い方: node scripts/contest_review.mjs --award <Issue番号> <gold|silver|join> [--praise "講評コメント"]');
      process.exit(1);
    }
    const label = map[tier];
    execFileSync('gh', ['issue', 'edit', String(issueNum), '-R', REPO, '--add-label', label], { stdio: 'inherit' });
    if (praise && praise.trim()) {
      execFileSync('gh', ['issue', 'comment', String(issueNum), '-R', REPO, '--body', praise.trim()], { stdio: 'inherit' });
    }
    console.log(`✓ Issue #${issueNum} に ${label} を付与しました${praise ? '（講評コメント投稿済み）' : ''}`);
    return;
  }

  if (args[0] === '--announce') {
    const tIdx = args.indexOf('--title');
    const bIdx = args.indexOf('--body');
    const title = tIdx >= 0 ? args[tIdx + 1] : '';
    const body = bIdx >= 0 ? args[bIdx + 1] : '';
    if (!title || !body) {
      console.error('使い方: node scripts/contest_review.mjs --announce --title "[お知らせ] ..." --body "本文..."');
      process.exit(1);
    }
    const marker = `<!-- CONTEST_RESULT:${contest.id} -->`;
    const fullBody = body.includes(marker) ? body : `${body.trim()}\n\n${marker}`;
    execFileSync('gh', ['issue', 'create', '-R', REPO, '--label', 'notice', '--title', title, '--body', fullBody], { stdio: 'inherit' });
    console.log(`✓ 結果発表お知らせ Issue を作成しました（${marker} 埋め込み済み）`);
    return;
  }

  // デフォルト：選考レポート出力
  const stageIssues = ghJson(['issue', 'list', '-R', REPO, '--label', 'stage-post', '--state', 'open', '--limit', '100', '--json', 'number,title,labels,createdAt,body']);
  const statIssues = ghJson(['issue', 'list', '-R', REPO, '--label', 'stage-stats', '--state', 'open', '--limit', '10', '--json', 'number,body']);
  const noticeIssues = ghJson(['issue', 'list', '-R', REPO, '--label', 'notice', '--state', 'open', '--limit', '20', '--json', 'number,title,body,createdAt']);

  const stats = parseStageStats(statIssues);
  const startMs = contest.startAt ? Date.parse(contest.startAt) : 0;
  const endMs = contest.endAt ? Date.parse(contest.endAt) : 0;
  const now = Date.now();
  const marker = `<!-- CONTEST_RESULT:${contest.id} -->`;
  const resultNotice = noticeIssues.find(n => String(n.body || '').includes(marker));

  const parsed = stageIssues.map(iss => parseEntry(iss, stats, startMs, endMs));
  const candidates = parsed.filter(e => e.isContestEntry);
  const others = parsed.filter(e => !e.isContestEntry);

  const statusTxt = (contest.judged || resultNotice)
    ? '✅ 選考・結果発表済み'
    : (endMs && now > endMs ? '⚠️ 締切超過・未選考' : '🟢 募集中');

  console.log(`# 🏆 ${contest.name} 選考レポート`);
  console.log(`- ID: \`${contest.id}\` / 状態: **${statusTxt}**`);
  console.log(`- 期間: ${formatJst(contest.startAt)} 〜 ${formatJst(contest.endAt)}`);
  if (resultNotice) console.log(`- 結果発表お知らせ: Issue #${resultNotice.number} (${resultNotice.title})`);
  console.log(`- 期間内コンテスト応募作品: **${candidates.length}件**（未受賞: **${candidates.filter(e => !e.awardLabel).length}件**）`);
  console.log('');

  if (candidates.length) {
    console.log('## 📋 応募作品一覧（選考対象）');
    console.log('| # | 作品名 | 作者 | サイズ | 投稿日時(JST) | プレイ/クリア/♥ | 受賞ラベル |');
    console.log('|---:|---|---|---|---|---|---|');
    for (const e of candidates) {
      const st = e.stat ? `${e.stat.p || 0} / ${e.stat.c || 0} / ♥${e.stat.lk || 0}` : '-';
      console.log(`| #${e.number} | ${e.name} | ${e.author} | ${e.size} | ${formatJst(e.createdAt)} | ${st} | ${e.awardLabel || '未付与'} |`);
    }
    console.log('');
  } else {
    console.log('（期間内のコンテスト応募作品はありません）\n');
  }

  if (others.length) {
    console.log('## 🗂️ 参考：対象外の投稿ステージ（期間外・応募チェック未記載・テスト投稿）');
    for (const e of others) {
      const st = e.stat ? `プレイ${e.stat.p || 0}/クリア${e.stat.c || 0}/♥${e.stat.lk || 0}` : '統計なし';
      console.log(`- #${e.number} ${e.name} (${e.size}) / 作者: ${e.author} / 採用OK: ${e.allowOfficial ? 'OK' : '未記載・不可'} / ラベル: ${e.awardLabel || 'なし'} / ${st}`);
    }
    console.log('');
  }
}

main();
