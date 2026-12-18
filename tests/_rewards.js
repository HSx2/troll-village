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
if (!hair) bad.push('hair');
if (bad.length) { console.log('REWARDS FAIL: not found: ' + bad.join(', ')); process.exit(1); }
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
<h2>מה כל סמל אומר</h2>${table(['סמל', 'מה זה', 'למה משמש'], [
  ['⚡ ניסיון', 'נקודות על תרגול, לפי ההצלחה', 'דרגה'],
  ['⭐ כוכב', 'הצלחה בבית, עד 9 לבית', 'פותח תסרוקות: ' + req.filter(x => x).join(', ')],
  ['🪙 מטבע', 'כסף', 'קניות בעגלה']])}
<p class="n">הדרגה = ⚡ ועוד "כוכבי הצלחה" (מונה נפרד לתשובות נכונות בניסיון ראשון). 14 דרגות, מ־0 עד ${L.RANKS[L.RANKS.length - 1].min}. מדרגה 5 ועד 13 יש בכל דרגה צעדים 1, 2, 3 במרווחים שווים.</p>
<h2>הדרגות</h2>${table(['דרגה', 'שם', 'מתחילה ב', 'צעד 2', 'צעד 3'], L.RANKS.map(k => [k.n, k.name, k.min, k.subs ? k.subs[1] : '', k.subs ? k.subs[2] : '']))}
<h2>שלב רגיל של ${size} תרגילים</h2>${table(['נכון בניסיון ראשון', '⚡', 'כוכבי הצלחה', '🪙 קצר', '🪙 בינוני', '🪙 ארוך'], [8, 7, 6, 5, 4, 3, 2, 1, 0].map(k => [k, stage(k).xp, stage(k).ss, ...E.map(e => Math.max(1, Math.round(P.COINS[k] * e)))]))}
<p class="n">קצר: עד ${P.EFFORT[0][0]} שניות לתרגיל בממוצע. בינוני: עד ${P.EFFORT[1][0]}. ארוך: יותר. מי שהצליח פחות מ־60% ולפחות חצי מהטעויות שלו באו תוך ${P.FAST / 1000} שניות מקבל כמו 0 נכונות. טעות מהירה נועלת את התשובות ל־${P.LOCK / 1000} שניות.</p>
<h2>מה מקבלים</h2>${table(['פעולה', '⚡', '⭐', '🪙'], [
  ['סיום שלב: כוכבים לפי התוצאה', 'בטבלה למעלה', '3 / 2 / 1*', 'בטבלה למעלה'], ['תרגיל בגשר או במרוץ: נכון / אחרי טעות', ex[2], 0, ex[0] + ' / ' + ex[1] + ' (ניחוש: 0)'],
  ['סיבוב מעורב (10 תרגילים), טרול חדש מ־70%', 'עד 10', 0, mixLow + ' עד ' + mixTop],
  ['משימת גשר', 0, 0, boss[0]], ['מרוץ: ניצחון / השתתפות', 0, 0, R.WIN_COINS + ' / ' + R.PLAY_COINS],
  ['מתנה יומית (עולה עם הרצף)', 0, 0, gift[0] + ' עד ' + (gift[0] + gift[1] * gift[2]) + ' ופריט'],
  ['דף אנגלית: ראשון / חוזר', enx[1] + ' / ' + enx[0], 0, enp[1] + ' / ' + enp[0]],
  ['מבחן מסכם: 100% / 60% / 0%', [1, .6, 0].map(r => X(r).xp).join(' / '), 0, [1, .6, 0].map(r => X(r).coins).join(' / ')],
  ['<b>מבחן עצמי מעל 70%</b>', 'אחד לנכונה', 'כמו הציון, עד ' + Q.STARS, Q.COINS[2]],
  ['<b>מבחן עצמי 50% עד 70%</b>', 'אחד לנכונה', 0, Q.COINS[1]], ['<b>מבחן עצמי מתחת ל־50%</b>', 'אחד לנכונה', 0, Q.COINS[0]]])}
<p class="n">* כוכבים נוספים רק כשמשפרים תוצאה. בכל הבתים של כיתה ד' יחד יש ${houses[3] * 9} כוכבים.</p>
<h2>מחירים בעגלה</h2>${table(['סוג', 'כמה', 'מחיר'], Object.keys(by).map(k => [SLOT[k] || k, by[k].length, Math.min(...by[k].filter(x => x)) + ' עד ' + Math.max(...by[k])]))}
<h2>איך לבקר את המבחן העצמי</h2><p>משווים לשלב רגיל מושלם: ${size} תרגילים נותנים 3 כוכבים ו־${perfect} מטבעות.</p>
${table(['מבחן של ' + n + ' שאלות, הכול נכון', '⭐', '🪙'], [
  ['שווה לשלב רגיל, לפי מספר תרגילים', one(3 * n / size), Math.round(perfect * n / size)], ['כפול משלב רגיל ("בונוס גבוה")', one(6 * n / size), Math.round(2 * perfect * n / size)],
  ['<b>מה שכתוב היום בקוד</b>', Q.STARS, Q.COINS[2]]])}
<p class="n">${Q.STARS} כוכבים פותחים במבחן אחד את כל התסרוקות (הגבוהה דורשת ${Math.max(...req)}). ההצעה שלי: 10 כוכבים ו־100 מטבעות, קרוב לשורה "כפול". זו הצעה בלבד, ולא שונתה בקוד.</p></html>`;
fs.writeFileSync(path.join(root, 'docs/rewards.html'), out); console.log('REWARDS OK', { size, perfect, houses, mixLow, mixTop, hair: req.join() });
