// Writes docs/rewards.html: every reward and price of the game, read from the code itself, so the page can never say something else than the game.
// Usage: node tests/_rewards.js      Run it after every change of a reward or a price. It fails when a reward is no longer where it was.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(root, 'packs')).filter(x => /\.js$/.test(x)).sort()) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const L = ctx.L, bad = [];
function get(name, re) { const m = re.exec(html); if (!m) { bad.push(name); return []; } return m.slice(1).map(Number); }
const ex = get('exercise of a bridge or a race', /if \(pays\) \{ state\.coins \+= res\.firstTry \? (\d+) : (\d+); state\.xp \+= (\d+); if \(res\.firstTry\) state\.ss = L\.succStars\(state\) \+ (\d+)/);
const boss = get('bridge', /state\.coins \+= (\d+); state\.rounds\+\+;/);
const gift = get('daily gift', /var bonus = (\d+) \+ (\d+) \* Math\.min\((\d+), state\.streak\)/);
const enp = get('English page', /coins = was \? (\d+) : (\d+); T\.done/), enx = get('English page points', /state\.xp \+= was \? (\d+) : (\d+);/);
const X = r => L.examPay(Math.round(r * 40), 40), P = L.PAY, E = P.EFFORT.map(x => x[1]);
const size = get('round size', /ROUND_SIZE = (\d+)/)[0], hair = /HAIR_REQ = \[([\d, ]+)\]/.exec(html);
const hold = /HAIR_OLD = \[([\d, ]+)\]/.exec(html);
if (!hair || !hold) bad.push('hair');
if (bad.length) { console.log('REWARDS FAIL: not found: ' + bad.join(', ')); process.exit(1); }
const T3 = [1, .6, 0], QP = r => L.quizPay(Math.round(r * L.QUIZ.SIZE[4]), L.QUIZ.SIZE[4]), old = hold[1].split(',').map(Number);
const req = hair[1].split(',').map(Number), Q = L.QUIZ, n = Q.SIZE[4], R = L.RACE, perfect = P.COINS[8];
const mx = k => L.mixPay(Array.from({ length: 10 }, (_, i) => i < k), null, 0).coins, mixTop = mx(10), mixLow = mx(0);
const stage = k => L.stagePay(Array.from({ length: size }, (_, i) => i < k), null, 0);
const houses = [1, 2, 3, 4].map(g => L.TOPICS.filter(t => t.g === g && t.sub !== 'gift').reduce((a, t) => a + t.levels.length, 0));
const SLOT = { hand: 'חפצים ליד', hat: 'כובעים', pet: 'חיות', face: 'פנים', acc: 'אביזרים', move: 'תנועות ניצחון', party: 'חגיגות', home: 'בתים' }, by = {};
L.ITEMS.forEach(i => (by[i.slot] = by[i.slot] || []).push(i.price));
const tr = (a, t) => '<tr>' + a.map(x => '<' + (t || 'td') + '>' + x + '</' + (t || 'td') + '>').join('') + '</tr>';
const table = (h, rows) => '<table>' + tr(h, 'th') + rows.map(r => tr(r)).join('') + '</table>';
const one = x => (Math.round(x * 10) / 10).toString();
const out = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><title>rewards - עולם הטרולים: ניקוד ומחירים</title>
<style>body{font:17px/1.5 system-ui,Arial;max-width:860px;margin:24px auto;padding:0 16px;color:#222;background:#fff}h1{font-size:26px;margin:0}h2{font-size:20px;margin:28px 0 8px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:7px 10px;text-align:right}th{background:#f1eef8}.n{color:#666;font-size:15px}.hot td{background:#fff3cd}</style>
<h1>ניקוד ומחירים</h1><p class="n">נוצר מהקוד עצמו, גרסה ${/<meta name="version" content="([^"]+)"/.exec(html)?.[1] || '?'} (עותק העבודה). עדכון: <bdi>node tests/_rewards.js</bdi></p>
<h2>שלושת הסמלים</h2>${table(['סמל', 'מה הוא סופר', 'איך מקבלים', 'למה משמש'], [
  ['⚡ ברק', 'שימוש בלומדה', 'אחד על כל תרגיל שנעשה', 'דרגה'],
  ['⭐ כוכב', 'הצלחות', 'אחד על כל תשובה נכונה בניסיון ראשון', 'דרגה, ותסרוקות: ' + req.filter(x => x).join(', ')],
  ['🪙 מטבע', 'תגמול', 'בסוף שלב, במבחן, במרוץ, במתנה', 'קניות בעגלה']])}
<p class="n"><b>הדרגה = ⚡ + ⭐</b>, שני המספרים שהילד רואה למעלה. ${L.RANKS.length} דרגות, מ־0 עד ${L.RANKS[L.RANKS.length - 1].min}. מדרגה 5 ועד 13 יש בכל דרגה צעדים 1, 2, 3 במרווחים שווים.</p>
<p class="n">כלל אחד לכל סיבוב ומבחן: מ־60% הצלחה ומעלה מקבלים הכול. מתחת לזה שלושת הסמלים קטנים יחד, עד עשירית ב־0%. כך ניחוש לא מקדם.</p>
<p class="n">הכוכבים שעל בית במפה (1 עד 3) הם העיטור של הבית בלבד, ולא נספרים במונה.</p>
<h2>הדרגות</h2>${table(['דרגה', 'שם', 'מתחילה ב', 'צעד 2', 'צעד 3'], L.RANKS.map(k => [k.n, k.name, k.min, k.subs ? k.subs[1] : '', k.subs ? k.subs[2] : '']))}
<h2>שלב רגיל של ${size} תרגילים</h2>${table(['נכון בניסיון ראשון', '⚡', '⭐', '🪙 קצר', '🪙 בינוני', '🪙 ארוך'], [8, 7, 6, 5, 4, 3, 2, 1, 0].map(k => [k, stage(k).xp, stage(k).ss, ...E.map(e => Math.max(1, Math.round(P.COINS[k] * e)))]))}
<p class="n">קצר: עד ${P.EFFORT[0][0]} שניות לתרגיל בממוצע. בינוני: עד ${P.EFFORT[1][0]}. ארוך: יותר. מי שהצליח פחות מ־60% ולפחות חצי מהטעויות שלו באו תוך ${P.FAST / 1000} שניות מקבל כמו 0 נכונות. טעות מהירה נועלת את התשובות ל־${P.LOCK / 1000} שניות.</p>
<h2>מה מקבלים</h2>${table(['פעולה', '⚡', '⭐', '🪙'], [
  ['שלב של בית', 'בטבלה למעלה', 'בטבלה למעלה', 'בטבלה למעלה'], ['תרגיל בגשר או במרוץ: נכון / אחרי טעות', ex[2] + ' / ' + ex[2] + ' (ניחוש: 0)', ex[3] + ' / 0', ex[0] + ' / ' + ex[1] + ' (ניחוש: 0)'],
  ['סיבוב מעורב (10 תרגילים), טרול חדש מ־70%', 'עד 10', 'עד 10', mixLow + ' עד ' + mixTop],
  ['משימת גשר', 0, 0, boss[0]], ['מרוץ: ניצחון / השתתפות', 0, 0, R.WIN_COINS + ' / ' + R.PLAY_COINS],
  ['מתנה יומית (עולה עם הרצף)', 0, 0, gift[0] + ' עד ' + (gift[0] + gift[1] * gift[2]) + ' ופריט'],
  ['דף אנגלית: ראשון / חוזר', enx[1] + ' / ' + enx[0], 0, enp[1] + ' / ' + enp[0]],
  ['מבחן מסכם (40 שאלות): 100% / 60% / 0%', T3.map(r => X(r).xp).join(' / '), T3.map(r => X(r).ss).join(' / '), T3.map(r => X(r).coins).join(' / ')],
  ['<b>מבחן עצמי (' + n + ' שאלות): 100% / 60% / 0%</b>', T3.map(r => QP(r).xp).join(' / '), T3.map(r => QP(r).ss).join(' / '), T3.map(r => QP(r).coins).join(' / ')]])}
<p class="n">מבחן עצמי: הבונוס הוא במטבעות בלבד. מעל 70%: ${Q.COINS[2]}. מ־50%: ${Q.COINS[1]}. מתחת לזה: ${Q.COINS[0]}. הכוכבים הם מספר התשובות הנכונות, כמו בכל מקום.</p>
<h2>מתי מקבלים טרול חדש</h2>${table(['מתי', 'כמה'], [['בית שעוברים בפעם הראשונה', 1], ['סיבוב מעורב מ־70%', 1], ['מבחן עצמי מעל 70% (הבונוס הגדול)', 1], ['דרגה חדשה (לא צעד בתוך דרגה)', 1], ['גשר של נושא (טרול הגיבור)', 1]])}
<h2>תסרוקות</h2><p class="n">נפתחות לפי ⭐: ${req.filter(x => x).join(', ')}. הסולם ארוך יותר מקודם (${old.filter(x => x).join(', ')}), כי הכוכבים מצטברים עכשיו מהר יותר. תסרוקת שכבר נפתחה נשארת פתוחה.</p>
<h2>מחירים בעגלה</h2>${table(['סוג', 'כמה', 'מחיר'], Object.keys(by).map(k => [SLOT[k] || k, by[k].length, Math.min(...by[k].filter(x => x)) + ' עד ' + Math.max(...by[k])]))}
</html>`;
fs.writeFileSync(path.join(root, 'docs/rewards.html'), out); console.log('REWARDS OK', { size, perfect, houses, mixLow, mixTop, hair: req.join() });
