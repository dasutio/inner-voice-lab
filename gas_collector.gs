/**
 * Inner Voice Lab — Googleスプレッドシート自動集計スクリプト（GAS）
 *
 * 【セットアップ手順】
 * 1. 新しい Googleスプレッドシートを作成
 * 2. メニュー「拡張機能」→「Apps Script」を開く
 * 3. このコードを丸ごと貼り付けて保存
 * 4. 右上「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」
 *    - 実行するユーザー: 自分
 *    - アクセスできるユーザー: 全員
 * 5. 発行された「ウェブアプリURL（https://script.google.com/macros/s/.../exec）」を
 *    index.html の COLLECTOR_ENDPOINT_URL に貼り付けて GitHub Pages へプッシュ
 */

// 任意：Discordチャンネルにも自動で結果速報を流したい場合、Webhook URLを貼る（不要なら空文字のまま）
const DISCORD_WEBHOOK_URL = '';

const SHEET_NAME = 'Results';

const HEADERS = [
  'timestamp',
  'nickname',
  'mode',
  'device',
  'fps',
  'type_badge',
  'type_title',
  'subj_score',
  'obj_score',
  'testA_homophone_effect_pt',
  'testA_hs_miss_pct',
  'testA_hd_miss_pct',
  'testA_ns_miss_pct',
  'testA_ud_miss_pct',
  'testA_ok_acc_pct',
  'testA_med_rt_ms',
  'testB_acc_pct',
  'testB_med_rt_ms',
  'testC_tap_rt_ms',
  'testC_tap_acc_pct',
  'testC_as_rt_ms',
  'testC_as_acc_pct',
  'testC_rt_delay_pct',
  'testC_acc_drop_pt',
  'q1_irv',
  'q2_dialogic',
  'q3_condensed',
  'q4_auditory',
  'q5_consensus_pct',
  'q6_vocal_flag',
  'q7_force_read',
  'q8_cues',
  'raw_trials_json'
];

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const s = payload.summary || {};
    const a = s.testA || {};
    const b = s.testB || {};
    const c = s.testC || {};
    const sv = s.survey || {};
    const env = s.env || {};

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    const row = [
      s.timestamp || new Date().toISOString(),
      s.nickname || 'ゲスト',
      s.mode || '',
      env.isTouch ? 'touch' : 'pc',
      env.fps || '',
      s.typeBadge || '',
      s.typeTitle || '',
      s.subjScore ?? '',
      s.objScore ?? '',
      round1(a.homophoneEffect),
      round1(a.hsMiss),
      round1(a.hdMiss),
      round1(a.nsMiss),
      round1(a.udMiss),
      round1(a.okAcc),
      a.medRT ?? '',
      round1(b.acc),
      b.medRT ?? '',
      c.tapRT ?? '',
      round1(c.tapAcc),
      c.asRT ?? '',
      round1(c.asAcc),
      round1(c.rtDelayPct),
      round1(c.accDrop),
      sv.q1 ?? '',
      sv.q2 ?? '',
      sv.q3 ?? '',
      sv.q4 ?? '',
      sv.q5 ?? '',
      sv.q6 ?? '',
      sv.q7 ?? '',
      Array.isArray(sv.q8) ? sv.q8.join(' / ') : '',
      JSON.stringify(payload.trials || {})
    ];

    sheet.appendRow(row);

    if (DISCORD_WEBHOOK_URL) {
      postToDiscord(s, a, b, c, sv);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function round1(v) {
  return typeof v === 'number' && !isNaN(v) ? Math.round(v * 10) / 10 : '';
}

function postToDiscord(s, a, b, c, sv) {
  const sign = (v) => (v > 0 ? '+' : '') + Number(v || 0).toFixed(1);
  const content = [
    `**【Inner Voice Lab 自動記録】**`,
    `名前：**${s.nickname || 'ゲスト'}**`,
    `タイプ：**${s.typeTitle}**（${s.typeBadge}）`,
    `主観スコア：\`${s.subjScore}/100\` ｜ 客観音韻スコア：\`${s.objScore}/100\``,
    `・TEST A（同音トラップ）：\`${sign(a.homophoneEffect)}pt\``,
    `・TEST B（漢字→音韻）：\`${Number(b.acc || 0).toFixed(1)}%\`（${b.medRT}ms）`,
    `・TEST C（構音抑制）：読解時間 \`${sign(c.rtDelayPct)}%\`（指タップ ${c.tapRT}ms → 声出し ${c.asRT}ms）`,
    `・世間の読み上げ派予想：${sv.q5}%`
  ].join('\n');

  UrlFetchApp.fetch(DISCORD_WEBHOOK_URL, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ content })
  });
}
