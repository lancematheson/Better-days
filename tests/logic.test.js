// Math and logic checks for Better Days. Run: node tests/logic.test.js
// Loads src/app.js with a tiny stand-in for the browser runtime and checks scoring, grades,
// colors, deltas, charts, tips, to-dos, settings history and CSV export against hand-worked answers.
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.js'), 'utf8');
const ctx = { console, setTimeout, clearTimeout, setInterval, Date, Math, JSON, Promise, URL: { createObjectURL: () => 'blob:x' }, Blob: function () {}, File: function () {} };
ctx.window = { addEventListener() {}, removeEventListener() {} };
vm.createContext(ctx);
vm.runInContext(`class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { this.state = Object.assign({}, this.state, typeof o === 'function' ? o(this.state) : o); } forceUpdate() {} }`, ctx);
vm.runInContext(src + `\n;globalThis.__x = { Component, parseBack, backFor, cashEvents, projectBalance, amtFor, budgetDates, budgetEvents, paycheckPeriods, monthlyAmt, migrateBudget, exPool, parseRecipeText, syncMine, recipeGroup, planDinners, suggestDinners, groceryList, fmtAmt, DINNER_BOOK, PREP_BOOK, haveMatch, migrateFood, freshFood, generateWorkout, EXERCISES, HOW, WORKOUT_PLAN, workoutMinutes, parseWeight, logLift, lastLift, migrateNotes, defaultNotes, parsePrice, fmtMoney, scoreWord, trendWord, mostlyWord, swipeDir, parseScan, fmtTime, focusOk, migrateTask, tipPosFromSeen, carryOver, repeatsOn, repeatLabel, scoreDay, letter, rgbOf, badge, delta, dR, prevWord, prevLine, prevLogged, rings, buildChart, makeData, makeTasks, weekKey, addDays, wFor, focusFor, FACTORS, TIPLIB, DEF_IMP, getToday: () => TODAY };`, ctx);
vm.runInContext("TODAY = '2026-11-02'; START = '2026-09-03';", ctx); // fixed dates so results are the same every day
const L = ctx.__x;

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL', m); } };
const near = (a, b, t = 1e-6) => Math.abs(a - b) < t;
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();

// Scoring: all 5.0, Medium; Sleep 10.0 High. Focus is Sleep, Mood, Saving (×1.2).
// Physical = (10×3.6 + 4×(5×2)) / (3.6 + 4×2) = 76 / 11.6 = 6.5517 -> 65.517%.
// Emotional = (5×2.4 + 4×(5×2)) / (2.4 + 8) = 52 / 10.4 = 5 -> 50%. Financial likewise 50%.
const e = { date: '2026-11-02', score: {}, imp: {}, exp: {} };
L.FACTORS.forEach((f) => { e.score[f.id] = 5; e.imp[f.id] = 'M'; e.exp[f.id] = 5; });
e.score.sleep = 10; e.imp.sleep = 'H';
let sd = L.scoreDay(e, 'score');
ok(near(sd.pillars.physical, 760 / 11.6), 'physical weighted 65.5%');
ok(near(sd.pillars.emotional, 50) && near(sd.pillars.financial, 50), 'emotional and financial 50%');
ok(near(sd.overall, (760 / 11.6) * 0.40 + 50 * 0.35 + 50 * 0.25), 'overall = 65.52*0.40 + 50*0.35 + 50*0.25 = 56.21');
const e2 = JSON.parse(JSON.stringify(e)); L.FACTORS.filter((f) => f.p === 'financial').forEach((f) => { e2.score[f.id] = null; });
sd = L.scoreDay(e2, 'score');
ok(sd.pillars.financial === null && near(sd.overall, ((760 / 11.6) * 40 + 50 * 35) / 75), 'all-N/A pillar skipped, others re-normalize');

// Grades use the shown (rounded) percent.
[[90, 'A'], [89.6, 'A'], [89.4, 'B'], [80, 'B'], [69.7, 'C'], [69.4, 'D'], [60, 'D'], [59.4, 'F'], [0, 'F']].forEach(([p, g]) => ok(L.letter(p) === g, `letter(${p}) = ${g}`));
ok(L.badge(72).missed === '28%', 'left on the table');

// Colors.
ok(hex(L.rgbOf(30)) === '#E0201B' && hex(L.rgbOf(50)) === '#E0201B', '<=50 full red');
ok(hex(L.rgbOf(60)) !== '#E0201B' && hex(L.rgbOf(60)) !== '#FFD60A', '50-70 fades red to yellow');
ok(hex(L.rgbOf(70)) === '#FFD60A' && hex(L.rgbOf(75)) === '#FFD60A', '70-75 yellow');
ok(hex(L.rgbOf(80)) !== '#FFD60A' && hex(L.rgbOf(80)) !== '#1FA34A', 'green starts showing after 75');
ok(hex(L.rgbOf(85)) === '#1FA34A' && hex(L.rgbOf(100)) === '#1FA34A', 'full green from 85');

// Deltas match the displayed numbers.
ok(L.dR(75.4, 76.6) === 2, '75% -> 77% shows +2');
ok(L.delta(5).txt === '▲ 5' && L.delta(-0.4).txt === '0', 'delta arrows');
ok(L.prevLine(69.6, 71.4, 'the day before').txt === '▲ Better than the day before' && L.prevLine(76.08, 73.3, 'Nov 3').txt === '▼ Worse than Nov 3', 'day-before line: better / worse');
ok(L.prevLine(69.6, 70.4, 'the day before').txt === 'Same as the day before' && L.prevLine(null, 70, 'x').txt === '', 'same shown % counts as same; no earlier day -> no text');
ok(L.prevWord(80.4, 79.6).txt === 'Same' && L.prevWord(70, 75).txt === '▲ Up' && L.prevWord(75, 70).txt === '▼ Down', 'up / down / same from the shown %');
ok(L.prevLogged({ '2026-11-01': 1, '2026-11-03': 1, '2026-11-05': 1 }, '2026-11-05') === '2026-11-03' && L.prevLogged({ '2026-11-05': 1 }, '2026-11-05') === null, 'previous check-in day');

// Rings and charts.
const r = L.rings({ pillars: { physical: 50, emotional: 100, financial: null } }, true);
ok(near(parseFloat(r[0].dash), Math.PI * 62, 0.1) && near(parseFloat(r[1].dash), 2 * Math.PI * 45, 0.1) && parseFloat(r[2].dash) === 0, 'ring fill fractions');
const ch = L.buildChart(['a', 'b', 'c'], (k) => ({ a: 30, b: 100, c: 65 })[k], 326, 96, true, 3);
ok(ch.dots[0].cy === '90.0' && ch.dots[1].cy === '6.0', 'chart y mapping');
const ch2 = L.buildChart(['a', 'b'], (k) => ({ a: 20, b: 100 })[k], 326, 96, false, 3);
ok(ch2.dots[0].cy === '90.0', 'very low days are not hidden');
const ch3 = L.buildChart(['a', 'b', 'c', 'd'], (k) => ({ a: 40, b: null, c: 60, d: 70 })[k], 326, 96, true, 3);
ok((ch3.path.match(/M/g) || []).length === 2, 'missed days break the line');

// App flow with sample data (makeData/makeTasks are test fixtures only).
const C = new L.Component({});
C.state.days = L.makeData(); C.state.tasks = L.makeTasks(); C.state.setup = null; C.state.setupDone = true;
let v = C.renderVals();
ok(v.hasData && v.vdb.show, 'sample data loads');
ok(v.latRecs.items.every((x) => parseFloat(x.score) < 7), 'recommendations only below 7.0');
const ids = Object.values(L.TIPLIB).flat().map((x) => x.id);
ok(new Set(ids).size === ids.length, 'tip ids unique');
const stress = () => C.renderVals().latRecs.items.find((x) => x.name === 'Stress');
if (stress()) { const first = stress().tip; stress().next(); ok(stress().tip !== first, 'New tip shows a different tip'); }
Object.keys(L.TIPLIB).forEach((k) => ok(L.TIPLIB[k].length >= 10, k + ' has at least 10 tips'));
// Tips never run out: 5 full rounds, every round shows every tip once, never the same tip twice in a row.
{
  const T = new L.Component({}); T.state.tipPos = {};
  const n = L.TIPLIB.sleep.length; const shown = [];
  for (let i = 0; i < n * 5; i++) { const t = T.tipFor('sleep'); ok(!!t, 'tip always available'); shown.push(t.id); T.newTip('sleep'); }
  for (let r = 0; r < 5; r++) ok(new Set(shown.slice(r * n, (r + 1) * n)).size === n, 'round ' + r + ' shows every tip once');
  ok(shown.every((id, i) => i === 0 || id !== shown[i - 1]), 'never the same tip twice in a row');
  ok(shown.slice(0, n).join() === L.TIPLIB.sleep.map((t) => t.id).join(), 'first round in library order');
  ok(shown.slice(n, 2 * n).join() !== shown.slice(0, n).join(), 'later rounds are shuffled');
}
// Old saves: tips already seen are skipped once; a fully seen old library starts a new round.
{
  const pos = L.tipPosFromSeen({ 'sleep-0': true, 'sleep-1': true, 'mood-0': true, 'mood-1': true });
  ok(pos.sleep.r === 0 && pos.sleep.i === 2 && !pos.stress, 'seen tips map to the next tip');
}
// To-dos: old factor links move to that factor's pillar; new ones need a pillar.
ok(L.migrateTask({ text: 'x', factor: 'saving' }).pillar === 'financial' && L.migrateTask({ text: 'y', factor: '' }).pillar === '', 'factor links become pillars');
{
  const T = new L.Component({}); T.state.tasks = []; T.state.nextId = 1;
  ok(!T.addTask('No pillar', L.getToday(), null, ''), 'pillar required');
  ok(T.addTask('Walk', L.getToday(), null, 'physical') && T.state.tasks[0].pillar === 'physical', 'to-do saved with pillar');
  T.state.tab = 'summary'; T.startInput(L.getToday()); ok(T.state.tab === 'input' && T.state.inp.phase === 'q' && T.state.inp.from === 'summary', 'check-in opens straight on the first card');
  T.back(); ok(T.state.tab === 'summary' && !T.state.inp, 'Back on the first card returns to Summary'); T.startInput(L.getToday());
  T.patchInp({ phase: 'q', fi: 0 }); const pt = T.renderVals().iv.pt;
  ok(pt.has && /Physical to-dos · 0 of 1 done/.test(pt.head), 'pillar to-dos shown on its factor pages');
  T.patchInp({ fi: 5 }); ok(!T.renderVals().iv.pt.has, 'not shown on other pillars');
}
// Work list: day by day, separate from personal to-dos.
{
  const T = new L.Component({}); T.state.tasks = []; T.state.work = []; T.state.workNextId = 1; T.state.series = [];
  const today = L.getToday(); T.state.wDate = today;
  T.state.workText = '  Send proposal '; T.addWork(); T.state.workText = 'Call client'; T.addWork();
  ok(T.state.work.length === 2 && T.state.work[0].text === 'Send proposal' && T.state.work[0].date === today && T.state.tasks.length === 0, 'work to-dos kept separate, on the shown day');
  T.toggleWork(T.state.work[0]); let w = T.renderVals().wk;
  ok(w.items.length === 2 && w.items[1].text === 'Send proposal' && w.items[1].done && w.count === '1 of 2 done', 'done work sinks to the bottom');
  w.next(); ok(T.renderVals().wk.empty, 'other days have their own list');
}
// Planner switches between personal and work.
{
  const T = new L.Component({}); T.state.tasks = []; T.state.work = []; T.state.series = []; T.state.journal = {};
  let r = T.renderVals(); ok(r.pm.isPersonal && !r.pm.isWork, 'planner opens on Personal');
  r.pm.toWork(); r = T.renderVals(); ok(r.pm.isWork && r.pm.addAria === 'Add work to-do with options', 'switch to Work');
  r.pm.add(); ok(T.state.add.kind === 'work', '+ adds a work to-do in Work mode');
}
// Pop-up calendar in Planner jumps to a date.
{
  const T = new L.Component({}); T.state.tasks = []; T.state.work = []; T.state.series = []; T.state.pView = 'week'; T.state.pDate = '2026-11-03'; T.state.pWeek = '2026-11-02';
  T.addTask('Dentist', '2026-11-20', null, 'physical');
  T.renderVals().openPick(); let pk = T.renderVals().pk;
  ok(pk.open && pk.title === 'November 2026' && pk.cells.filter((c) => c.real).length === 30, 'calendar opens on the shown month');
  const c20 = pk.cells.filter((c) => c.real)[19]; ok(c20.dot !== 'transparent' && /1 to-do/.test(c20.aria), 'dot on days with to-dos');
  c20.pick(); ok(!T.state.pick && T.state.pView === 'day' && T.state.pDate === '2026-11-20', 'picking a date opens that day');
  T.renderVals().pm.toWork(); T.renderVals().openPick(); T.renderVals().pk.next(); ok(T.renderVals().pk.title === 'December 2026', 'next month');
  T.renderVals().pk.cells.filter((c) => c.real)[4].pick(); ok(T.state.wDate === '2026-12-05' && T.state.pMode === 'work', 'work list jumps too');
}
// No reminders anywhere: setup has 5 steps and none is about reminders.
{
  const T = new L.Component({}); T.state.setup = { step: 0 }; const su = T.renderVals().su;
  ok(su.total === 5, 'setup has 5 steps');
  let titles = []; for (let i = 0; i < 5; i++) { T.state.setup = { step: i }; titles.push(T.renderVals().su.title); }
  ok(!titles.some((t) => /remind/i.test(t)) && !('reminder' in T.state), 'no reminder step or setting');
}
// Optional times: shown as 6:00 AM, timed to-dos first in time order, kept on repeats and work.
{
  ok(L.fmtTime('06:00') === '6:00 AM' && L.fmtTime('17:30') === '5:30 PM' && L.fmtTime('00:15') === '12:15 AM' && L.fmtTime('12:00') === '12:00 PM' && L.fmtTime('') === '', 'time format');
  const T = new L.Component({}); T.state.tasks = []; T.state.series = []; T.state.seriesNextId = 1; T.state.work = []; T.state.nextId = 1;
  const d = '2026-11-10';
  T.addTask('No time', d, null, 'physical'); T.addTask('Late', d, null, 'physical', '18:00'); T.addTask('Early', d, null, 'emotional', '07:15');
  T.addSeries('personal', 'Leg day', 'physical', { type: 'weekly', days: [1] }, '2026-11-03', '17:30');
  const order = T.tasksForDay(d, true).map((t) => t.text); ok(order.join() === 'Early,Leg day,Late,No time', 'sorted by time, untimed last');
  ok(T.taskRow(T.tasksForDay(d, true)[1], false).sub === '5:30 PM · ↻ Every Tue', 'time shown on the row');
  T.state.wDate = d; T.openAdd('work'); T.patchAdd({ text: 'Standup', time: '09:00' }); T.submitAdd();
  ok(T.state.work[0].time === '09:00', 'work to-do keeps its time');
  T.state.pView = 'week'; T.state.pWeek = '2026-11-09'; T.openAdd('personal'); T.patchAdd({ text: 'Anytime', pillar: 'physical', time: '10:00' }); T.submitAdd();
  ok(T.state.tasks[T.state.tasks.length - 1].time === '', 'no time on anytime-this-week to-dos');
  ok(L.carryOver([{ id: 9, date: '2026-11-01', time: '08:00', done: false }], '2026-11-03')[0].time === '08:00', 'carried to-dos keep their time');
}
// History day sections start collapsed (the note starts open).
{
  const T = new L.Component({}); T.state.tasks = []; T.state.work = []; T.state.series = []; T.state.days = L.makeData();
  T.state.sel = '2026-10-20'; let sh = T.renderVals().sheet;
  ok(sh.groups.every((g) => !g.open) && !sh.taskSec.open && sh.noteSec.open, 'note starts open, other sections collapsed');
  sh.groups[1].toggle(); sh = T.renderVals().sheet; ok(sh.groups[1].open && !sh.groups[0].open, 'tap opens one section');
  sh.groups[1].toggle(); ok(!T.renderVals().sheet.groups[1].open, 'tap again closes it');
  T.renderVals().sheet.noteSec.toggle(); ok(!T.renderVals().sheet.noteSec.open, 'note can be closed');
  T.renderVals().sheet.taskSec.toggle(); T.state.sel = '2026-10-21'; ok(T.renderVals().sheet.noteSec.open && !T.renderVals().sheet.taskSec.open, 'another day starts fresh');
}
// Focus: one factor per pillar.
{
  ok(L.focusOk(['sleep', 'mood', 'saving']) && !L.focusOk(['sleep', 'exercise', 'saving']) && !L.focusOk(['sleep', 'mood']), 'one per pillar rule');
  const T = new L.Component({}); T.state.set = T.freshDraft(); T.state.set.focus = ['sleep', 'exercise', 'saving'];
  let st = T.renderVals().st; ok(st.focusNote === 'Still need: Emotional.', 'tells you which pillar is missing');
  st.save(); ok(/one Focus factor from each pillar/.test(T.state.msg), 'cannot save without one per pillar');
  T.renderVals().st.focusGroups[1].opts[1].pick(); ok(T.state.set.focus.join() === 'sleep,stress,saving', 'pick fills the missing pillar');
  T.renderVals().st.focusGroups[0].opts[1].pick(); ok(T.state.set.focus.join() === 'exercise,stress,saving', 'tapping another in a pillar swaps it');
  T.state.setup = { step: 3 }; T.state.set.focus = ['exercise', 'saving']; let su = T.renderVals().su;
  ok(su.nextLabel === 'Pick Emotional' && /background: #2C2C2E/.test(su.nextStyle), 'setup waits for one per pillar');
}
// Scan: reading lines of a list (today is Mon Nov 2 2026 in these tests).
{
  const P = (line) => L.parseScan(line, '2026-11-02')[0];
  let r = P('- Dentist Tue 3pm'); ok(r.text === 'Dentist' && r.date === '2026-11-03' && r.time === '15:00' && r.pillar === 'physical', 'bullet, weekday, 3pm, pillar guess');
  r = P('☐ Pay rent Nov 14'); ok(r.text === 'Pay rent' && r.date === '2026-11-14' && r.pillar === 'financial', 'checkbox, month day');
  r = P('2. Call Mom tomorrow at 6:30 pm'); ok(r.text === 'Call Mom' && r.date === '2026-11-03' && r.time === '18:30' && r.pillar === 'emotional', 'numbered, tomorrow, at 6:30 pm');
  r = P('Team lunch 12/1 noon'); ok(r.text === 'Team lunch' && r.date === '2026-12-01' && r.time === '12:00', 'numeric date and noon');
  r = P('Haircut 3:30'); ok(r.time === '15:30' && r.date === null, 'bare 3:30 means afternoon; no date stays empty');
  r = P('Standup 9:15'); ok(r.time === '09:15', 'bare 9:15 means morning');
  r = P('Renew passport 14th of January'); ok(r.text === 'Renew passport' && r.date === '2027-01-14', 'day-of-month, rolls to next year');
  r = P('Oct 30 budget review'); ok(r.date === '2026-10-30', 'recent past date stays this year');
  r = P('Leg day every Tuesday 5:30pm'); ok(r.text === 'Leg day' && r.rep === 'weekly' && r.days.join() === '1' && r.time === '17:30', 'every Tuesday becomes a weekly repeat');
  r = P('Vitamins daily'); ok(r.rep === 'daily' && r.text === 'Vitamins', 'daily repeat');
  r = P('Sunday - meal prep'); ok(r.text === 'meal prep' && r.date === '2026-11-08', 'weekday first, dash removed');
  r = P('Buy milk'); ok(r.text === 'Buy milk' && r.date === null && r.time === '' && r.pillar === '', 'plain line, no guess');
  const many = L.parseScan('Groceries\n\n  ~~ \n12\nGroceries\n• Gym 6am', '2026-11-02');
  ok(many.length === 2 && many[1].time === '06:00', 'skips blanks, noise and repeats');
  ok(!P('Feb 30 thing').date, 'impossible dates are ignored');
  ok(L.parseScan('To Do:\nTo-do list\nTasks\nWalk dog', '2026-11-02').length === 1, 'list headings skipped');

  // Review sheet adds to the right list and day.
  const T = new L.Component({}); T.state.tasks = []; T.state.work = []; T.state.series = []; T.state.seriesNextId = 1; T.state.nextId = 1; T.state.workNextId = 1;
  T.state.pMode = 'personal'; T.state.pDate = '2026-11-05';
  T.state.scan = { step: 'reading', kind: 'personal', def: '2026-11-05', rows: [] };
  T.showScan('Dentist Tue 3pm\nBuy milk\nLeg day every Tuesday\nPay rent Nov 14');
  let sv = T.renderVals().scv; ok(sv.review && sv.rows.length === 4 && sv.rows[1].date === '2026-11-05' && sv.rows[1].needPillar, 'review: undated lines use the shown day; missing pillar flagged');
  ok(sv.addLabel === 'Add 3 to-dos', 'rows without a pillar are not added yet');
  sv.rows[1].pillars[0].pick(); sv = T.renderVals().scv; ok(sv.addLabel === 'Add 4 to-dos', 'picking a pillar includes it');
  sv.rows[3].toggle(); T.renderVals().scv.add();
  ok(!T.state.scan && T.state.tasks.length === 2 && T.state.series.length === 1 && !T.state.tasks.some((t) => t.text === 'Pay rent'), 'adds checked rows; unticked skipped');
  ok(T.state.tasks[0].date === '2026-11-03' && T.state.tasks[0].time === '15:00' && T.state.series[0].rule.type === 'weekly', 'dates, times and repeats kept');
  T.state.scan = { step: 'reading', kind: 'work', def: '2026-11-05', rows: [] }; T.showScan('Send proposal Fri'); T.renderVals().scv.add();
  ok(T.state.work.length === 1 && T.state.work[0].date === '2026-11-06' && T.state.tasks.length === 2, 'work scans go to the Work list');
  T.state.scan = { step: 'reading', kind: 'work', def: '2026-11-05', rows: [] }; T.showScan('@@ 12 ~~'); ok(T.renderVals().scv.error, 'nothing readable shows a message');
}
// Swipe check-in: up = Good 9, right = Okay 7, down = Bad 4, left = back. Importance comes from Settings.
{
  ok(L.swipeDir(0, -90, 70) === 'good' && L.swipeDir(0, 90, 70) === 'bad' && L.swipeDir(90, 10, 70) === 'okay' && L.swipeDir(-90, 0, 70) === 'back' && L.swipeDir(30, -40, 70) === null, 'swipe directions');
  const T = new L.Component({}); T.state.days = {}; T.state.plans = {}; T.state.tasks = []; T.state.series = [];
  const d = L.getToday(); T.startInput(d);
  let iv = T.renderVals().iv; ok(iv.askLabel === 'How was it today?' && iv.fnum === 1 && iv.impName === 'High' && iv.prog === 0, 'first card asks about today; importance from Settings');
  iv.good(); iv = T.renderVals().iv; ok(T.state.inp.fi === 1 && T.state.inp.a.score.sleep === 9 && iv.backLabel === 'Sleep' && !('expTom' in T.state.inp.a), 'good = 9, one swipe moves to the next card (no tomorrow prediction)');
  iv.goBack(); ok(T.state.inp.fi === 0, 'Back returns to the previous card');
  T.renderVals().iv.okay(); ok(T.state.inp.fi === 1 && T.state.inp.a.score.sleep === 7, 'okay = 7');
  T.renderVals().iv.na(); ok(T.state.inp.a.score.exercise === 'NA' && T.state.inp.fi === 2, 'N/A skips');
  T.renderVals().iv.bad(); ok(T.state.inp.a.score.nutrition === 4, 'bad = 4');
  for (let i = 3; i < 15; i++) T.renderVals().iv.good();
  ok(T.state.inp.phase === 'plan', 'after 15 swipes, plan tomorrow’s to-dos');
  T.back(); ok(T.state.inp.phase === 'q' && T.state.inp.fi === 14, 'Back from planning returns to the last card'); T.renderVals().iv.good();
  T.save(); const e = T.state.days[d];
  ok(e.score.sleep === 7 && e.score.exercise === null && e.score.mood === 9 && e.imp.sleep === 'H' && e.imp.hydration === 'L', 'saved with Settings importance');
  ok(Object.keys(T.state.plans).length === 0 && L.FACTORS.every((f) => e.exp[f.id] == null), 'no predictions are saved');
  ok(e.scale === 9, 'swipe days are scored out of Good (9)');
  // Points earned ÷ points possible, weights kept: all Good = 100%, all Okay = 7/9, all Bad = 4/9.
  const all = (v, sc) => { const x = { date: d, score: {}, imp: {}, exp: {}, scale: sc }; L.FACTORS.forEach((f) => { x.score[f.id] = v; x.imp[f.id] = L.DEF_IMP[f.id]; }); return L.scoreDay(x, 'score').overall; };
  ok(near(all(9, 9), 100) && near(all(7, 9), 700 / 9) && near(all(4, 9), 400 / 9), 'all Good 100, all Okay 77.8, all Bad 44.4');
  ok(near(all(9), 90), 'older typed days keep their out-of-10 scale');
  // Hand-worked: Sleep Good (High, Focus: 3.6), every other factor Okay.
  // Physical = (9×3.6 + 7×3 + 7×2 + 7×1 + 7×2) / ((3.6+3+2+1+2) × 9) = 88.4 / 104.4 = 84.67%; Emotional and Financial 77.78%.
  // Overall = 84.67×0.40 + 77.78×0.35 + 77.78×0.25 = 80.54%.
  const mx = { date: d, score: {}, imp: {}, exp: {}, scale: 9 }; L.FACTORS.forEach((f) => { mx.score[f.id] = 7; mx.imp[f.id] = L.DEF_IMP[f.id]; }); mx.score.sleep = 9;
  const ms = L.scoreDay(mx, 'score'); ok(near(ms.pillars.physical, 8840 / 104.4) && near(ms.pillars.emotional, 700 / 9) && near(ms.overall, (8840 / 104.4) * 0.4 + (700 / 9) * 0.6), 'mixed day: points over possible with weights');
  // Settings importance applies from today on; earlier days keep theirs.
  T.state.days[L.addDays(d, -1)] = Object.assign({}, e, { date: L.addDays(d, -1), imp: Object.assign({}, e.imp) });
  T.state.set = T.freshDraft(); T.renderVals().st.factors[0].opts[2].pick(); T.renderVals().st.save();
  ok(T.state.days[d].imp.sleep === 'L' && T.state.days[L.addDays(d, -1)].imp.sleep === 'H' && L.DEF_IMP.sleep === 'L', 'importance change: today on, past kept');
  L.DEF_IMP.sleep = 'H';
}
// Card importance picker: changes that one day only.
{
  ok(L.FACTORS.every((f) => f.mid && f.lo && f.hi), 'every factor has Good / Okay / Bad meanings');
  const T = new L.Component({}); T.state.days = {}; T.state.plans = {}; T.state.tasks = []; T.state.series = [];
  const d = L.getToday(); T.startInput(d);
  T.renderVals().iv.onImp({ target: { value: 'L' } }); let iv = T.renderVals().iv;
  ok(iv.impName === 'Low', 'picker shows the new value');
  for (let i = 0; i < 15; i++) T.renderVals().iv.good();
  T.save(); ok(T.state.days[d].imp.sleep === 'L' && L.DEF_IMP.sleep === 'H', 'saved for that day; Settings unchanged');
  T.startInput(L.addDays(d, 1)); ok(T.renderVals().iv.impName === 'High', 'next day back to Settings');
  ok(!('expToday' in T.renderVals().iv), 'cards no longer show a prediction');
  ok(L.scoreWord(7.5) === 'Okay' && L.scoreWord(8.5) === 'Good' && L.scoreWord(5.5) === 'Okay' && L.scoreWord(5.4) === 'Bad', 'number-to-word midpoints');
}
// Card chart: this factor's last 7 days as colored dots (green Good, yellow Okay, red Bad), nothing for missed or N/A.
{
  const T = new L.Component({}); T.state.tasks = []; T.state.series = []; T.state.plans = {};
  const mk = (k, v) => { const e = { date: k, score: {}, imp: {}, exp: {}, scale: 9 }; L.FACTORS.forEach((f) => { e.score[f.id] = 7; e.imp[f.id] = 'M'; }); e.score.sleep = v; return e; };
  T.state.days = { '2026-11-09': mk('2026-11-09', 9), '2026-11-08': mk('2026-11-08', 4), '2026-11-07': mk('2026-11-07', 7), '2026-11-06': mk('2026-11-06', null), '2026-11-05': mk('2026-11-05', 8.5) };
  T.startInput('2026-11-10'); const h = T.renderVals().iv.hist; const on = (x) => x.slots.map((c) => c.aOp).join('');
  ok(h.length === 7 && on(h[6]) === '100' && h[6].slots[0].fill === '#30D158', 'Good dot is green, in the top row');
  ok(on(h[5]) === '001' && h[5].slots[2].fill === '#FF6961' && on(h[4]) === '010' && h[4].slots[1].fill === '#FFD60A', 'Bad red at the bottom, Okay yellow in the middle');
  ok(on(h[3]) === '000' && on(h[2]) === '100' && on(h[0]) === '000', 'N/A empty, older 8.5 counts as Good, missed days empty');
  ok(h[6].wd === 'M' && /Mon, Nov 9 Good$/.test(T.renderVals().iv.histAria) && !/expected/.test(T.renderVals().iv.histAria), 'weekday letters and spoken summary (no expected)');
}
// Needs Attention: only factors swiped Bad.
{
  const T = new L.Component({}); const d = L.getToday();
  const x = { date: d, score: {}, imp: {}, exp: {}, scale: 9 }; L.FACTORS.forEach((f) => { x.score[f.id] = 7; x.imp[f.id] = L.DEF_IMP[f.id]; });
  x.score.mood = 4; x.score.saving = 4; ['sleep', 'exercise', 'nutrition', 'hydration', 'energy'].forEach((k) => { x.score[k] = 4; }); x.score.sleep = 7;
  const r = T.recsFor(x); const names = r.items.map((i) => i.name);
  ok(r.count === 6 && names.indexOf('Mood') >= 0 && names.indexOf('Sleep') < 0 && !('pillars' in r), 'only Bad factors; Okay and low pillar % add nothing');
  ok(r.items.every((i) => i.score === 'Bad'), 'shown as Bad');
}
// Trends in words.
{
  ok(L.trendWord(70, 80).txt === '▲ Up' && L.trendWord(80, 70).txt === '▼ Down' && L.trendWord(80, 81).txt === 'Steady', 'trend words');
  ok(L.mostlyWord(95) === 'Mostly Good' && L.mostlyWord(78) === 'Mostly Okay' && L.mostlyWord(44) === 'Mostly Bad', 'mostly words');
  const hv = C.renderVals(); ok(hv.highlights.every((h) => !/ is (up|down) \d/.test(h.txt)) && hv.big3.every((b) => /^Mostly|^–/.test(b.avg)), 'highlights and Big Three use words');
}
// Renamed factors: old default names switch to the new ones; custom names are kept.
{
  const c2 = { console, setTimeout, clearTimeout, setInterval, Date, Math, JSON, Promise };
  c2.window = { addEventListener() {}, removeEventListener() {} };
  c2.localStorage = { getItem: () => JSON.stringify({ names: { energy: 'Body / Energy', saving: 'Saving', earning: 'Side Hustle', sleep: 'Sleep' } }), setItem() {} };
  vm.createContext(c2);
  vm.runInContext(`class DCLogic { constructor(p) { this.state = {}; } setState(o) { Object.assign(this.state, o); } }`, c2);
  vm.runInContext(src + `\n;globalThis.__n = FACTORS.map((f) => f.name);`, c2);
  const n = c2.__n; ok(n[4] === 'Health' && n[11] === 'Money Goals' && n[12] === 'Side Hustle' && n[0] === 'Sleep', 'old default names updated, custom names kept');
}
// History calendar: to-do counts for Personal or Work, future days tappable, to-dos in day details.
{
  const T = new L.Component({}); T.state.days = {}; T.state.tasks = []; T.state.series = []; T.state.work = []; T.state.nextId = 1; T.state.workNextId = 1;
  const today = L.getToday(); const fut = L.addDays(today, 3); const past = L.addDays(today, -2);
  T.addTask('Walk', past, null, 'physical'); T.toggleTask(T.state.tasks[0]); T.addTask('Call', past, null, 'emotional');
  T.addTask('Dentist', fut, null, 'physical'); T.addWorkItem('Send deck', fut);
  const y = +today.slice(0, 4), m = +today.slice(5, 7) - 1; T.state.month = { y: y, m: m };
  const cell = (k) => T.renderVals().cal.cells.filter((c) => c.real)[+k.slice(8) - 1];
  if (past.slice(0, 7) === today.slice(0, 7)) ok(cell(past).cnt === '1/2', 'past day shows done/total');
  if (fut.slice(0, 7) === today.slice(0, 7)) {
    ok(cell(fut).cnt === '1', 'future day shows planned count');
    T.renderVals().cal.toWork(); ok(cell(fut).cnt === '1' && T.renderVals().cal.isWork, 'Work switch counts work to-dos');
    cell(fut).pick(); let sh = T.renderVals().sheet;
    ok(sh.open && sh.isFuture && !sh.canFill && sh.tasks[0].text === 'Send deck' && sh.taskCount === '1 planned' && sh.taskTitle === 'Work to-dos', 'future day opens with its work to-dos');
    T.renderVals().cal.toPersonal(); sh = T.renderVals().sheet; ok(sh.tasks[0].text === 'Dentist' && sh.edited === 'Upcoming', 'Personal switch shows personal to-dos');
    sh.addHere(); ok(T.state.tab === 'planner' && T.state.add.open && T.state.add.day === fut && T.state.add.kind === 'personal' && !T.state.sel, 'Add a To-Do opens the add sheet on that day');
  }
  T.addSeries('personal', 'Vitamins', 'physical', { type: 'daily', days: [] }, past); T.addTask('This week', null, L.weekKey(today), 'physical');
  T.state.month = { y: y, m: m }; T.state.hMode = 'personal';
  if (fut.slice(0, 7) === today.slice(0, 7)) ok(cell(fut).cnt === '1', 'repeating and anytime-this-week to-dos are not counted');
  T.state.sel = fut; ok(T.renderVals().sheet.tasks.length === 1, 'and not listed in the day details'); T.state.sel = null;
  T.state.month = { y: y, m: m }; for (let i = 0; i < 14; i++) T.shiftMonth(1);
  ok(T.state.month.y * 12 + T.state.month.m === y * 12 + m + 12, 'next-month arrow goes up to a year ahead, then stops');
}
// Notes: sections of long-term checklists; Gift Ideas groups by person with prices.
{
  const T = new L.Component({}); T.state.notes = L.defaultNotes(); T.state.tab = 'planner'; T.state.pMode = 'notes';
  let n = T.renderVals().nt; ok(n.home && n.sections.map((x) => x.name).join() === 'Gift Ideas,Bucket List,General', 'starter sections');
  n.sections[2].open(); T.state.nDraft.text = '  Eggs '; T.state.nDraft.detail = 'dozen'; T.addNoteItem(); T.state.nDraft.text = 'Milk'; T.addNoteItem();
  n = T.renderVals().nt; ok(n.inSec && n.title === 'General' && n.open.length === 2 && n.open[0].text === 'Eggs' && n.open[0].detail === 'dozen' && n.count === '2 open', 'add items with optional detail');
  n.open[0].toggle(); n = T.renderVals().nt; ok(n.open.length === 1 && n.doneList.length === 1 && n.doneHead === 'Done (1)', 'checked items move to Done');
  n.clearDone(); ok(T.state.notes.items.length === 1, 'clear done');
  n.back(); T.renderVals().nt.sections[0].open();
  const add = (text, who, price) => { Object.assign(T.state.nDraft, { text, who, price }); T.addNoteItem(); };
  add('Scarf', 'Mom', '$35'); add('Cookbook', 'mom', '28.50'); add('Watch', '', '199'); add('Game', 'Sarah', 'cheap');
  n = T.renderVals().nt; const by = Object.fromEntries(n.people.map((g) => [g.who, g]));
  ok(n.people[0].who === 'Me' && by.Me.items[0].text === 'Watch' && by.Me.items[0].price === '$199', 'blank For = Me, listed first, price shown');
  ok(by.Mom.sub === '1 gift · $35' && by.mom && by.Sarah.items[0].hasPrice === false, 'grouped by person with a total; unreadable price left blank');
  by.Mom.items[0].toggle(); ok(/1 bought/.test(T.renderVals().nt.people.find((g) => g.who === 'Mom').sub), 'checking a gift marks it bought');
  ok(L.parsePrice('$1,250') === 1250 && L.parsePrice('12.5') === 12.5 && L.fmtMoney(28.5) === '$28.50' && L.fmtMoney(35) === '$35', 'price reading and display');
  T.renderVals().nt.back(); T.renderVals().nt.startNew(); T.state.nNew = 'Movies to watch'; T.renderVals().nt.saveNew();
  n = T.renderVals().nt; ok(n.sections.length === 4 && n.sections[3].name === 'Movies to watch', 'add a section');
  n.sections[3].open(); T.renderVals().nt.startRename(); T.state.nRename = 'Movies'; T.renderVals().nt.saveRename(); ok(T.renderVals().nt.title === 'Movies', 'rename a section');
  T.state.nDraft.text = 'Dune'; T.addNoteItem(); T.renderVals().nt.del(); ok(T.state.notes.sections.length === 4, 'delete needs a second tap');
  T.renderVals().nt.del(); ok(T.state.notes.sections.length === 3 && !T.state.notes.items.some((x) => x.text === 'Dune') && T.renderVals().nt.home, 'deleted with its items');
  const g0 = { sections: [{ id: 1, name: 'Gift Ideas', kind: 'gift' }, { id: 3, name: 'Grocery List', kind: 'list' }], items: [], nextId: 5 };
  const g1 = { sections: g0.sections, items: [{ id: 9, sid: 3, text: 'Milk' }], nextId: 10 };
  ok(L.migrateNotes(g0).sections.map((x) => x.name).join() === 'Gift Ideas' && L.migrateNotes(g1) === g1, 'empty Grocery List note is dropped (groceries live in Food); one with items is kept');
}
// Workout tab: 1-hour mobility + strength. Warm-up, 5 strength, then a finisher (heavy bag or short run); no repeats.
{
  const plans = { Back: ['backHinge', 'backPull', 'backRow', 'backUni', 'backIso'], Chest: ['chestFlat', 'chestIncline', 'chestFly', 'chestBw', 'chestPress'], Legs: ['legSquat', 'legHinge', 'legSingle', 'legGlute', 'legCalf'], 'Arms/Shoulders': ['press', 'armSide', 'armRear', 'biceps', 'triceps'] };
  const big = ['backHinge', 'backPull', 'backRow', 'chestFlat', 'chestIncline', 'legSquat', 'legHinge', 'press'];
  let allOk = true, minM = 99, maxM = 0, why = '';
  for (const area of Object.keys(plans)) for (let r = 0; r < 200; r++) {
    const fin = r % 2 === 0 ? 'run' : 'bag'; const w = L.generateWorkout(area, fin); const names = w.items.map((x) => x.name);
    const warm = w.items.filter((x) => x.block === 'warm'), str = w.items.filter((x) => x.block === 'strength'), end = w.items.filter((x) => x.block === 'finish');
    const bad = [
      [w.items.length !== 11, 'count'], [warm.length !== 5 || warm[0].group !== 'cardio', 'warm-up'], [str.length !== 5, 'strength'],
      [end.length !== 1 || w.items[10] !== end[0] || end[0].name !== (fin === 'run' ? 'Short run' : 'Heavy bag'), 'finisher'],
      [w.items.some((x) => x.block === 'cool'), 'no stretches'], [w.items.slice(0, 5).some((x) => x.block !== 'warm'), 'order'],
      [new Set(names).size !== names.length, 'repeat'], [w.items.some((x) => !x.name || !x.scheme), 'blank'],
      [str.some((x, i) => x.group !== plans[area][i]), 'plan'],
      [str.some((x) => x.rest !== (big.includes(x.group) ? 'rest 2–3 min' : 'rest 90 s–2 min')), 'rest'], [warm.concat(end).some((x) => x.rest), 'no rest on warm-up']
    ].filter((x) => x[0]);
    if (bad.length) { allOk = false; why = why || area + ': ' + bad.map((x) => x[1]).join(); }
    const m = L.workoutMinutes(w); minM = Math.min(minM, m); maxM = Math.max(maxM, m);
  }
  // every area: 5 different jobs, each job's pool is separate (no exercise can fill two jobs in the same area),
  // so a workout always covers the whole muscle group and never doubles up
  const jobs = Object.entries(plans).map(([a, js]) => { const seen = {}; let clash = ''; js.forEach((j) => L.EXERCISES[j].forEach((x) => { if (seen[x[0]] && seen[x[0]] !== j) clash = x[0]; seen[x[0]] = j; })); return [a, new Set(js).size, clash]; });
  ok(jobs.every((j) => j[1] === 5 && !j[2]), 'each area has 5 separate jobs with no shared exercises ' + jobs.filter((j) => j[2]).map((j) => j.join(':')).join());
  ok(allOk, '800 workouts: warm-up, strength, finisher in order; ACSM rest; no repeats; bag or run ' + why);
  ok(minM >= 50 && maxM <= 66, 'every workout is about an hour (' + minM + '–' + maxM + ' min)');
  const missing = Object.values(L.EXERCISES).flat().map((x) => x[0]).concat(['Easy cardio', 'Heavy bag', 'Short run']).filter((n) => !L.HOW[n] || L.HOW[n].length < 30);
  ok(missing.length === 0, 'every exercise has a how-to ' + missing.join());
  const per = Object.entries(L.WORKOUT_PLAN).map(([a, pl]) => [a, new Set(pl.str.flatMap((g) => L.EXERCISES[g].map((x) => x[0]))).size]);
  ok(per.every((x) => x[1] >= 15), 'at least 15 strength exercises per area: ' + per.map((x) => x.join(' ')).join(', '));
  const names = Object.values(L.EXERCISES).flat().map((x) => x[0].toLowerCase()).join('|') + '|' + L.generateWorkout('Back').items[0].scheme.toLowerCase();
  ok(!/leg press|leg curl|leg extension|bike|preacher|back extension|machine/.test(names), 'only home-gym equipment: no leg machines, no bike');
  const T = new L.Component({}); T.state.notes = L.defaultNotes(); T.state.tasks = []; T.state.nextId = 1; T.state.workout = null; T.state.tab = 'workout';
  let v = T.renderVals(); ok(v.show.workout && !v.show.notes && v.wv.none && v.wv.genLabel === 'Generate Back Workout' && v.wv.fins[0].selStr === 'true', 'Workout is its own tab, starts empty, heavy bag picked');
  ok(!T.renderVals().nt.sections.some((x) => x.name === 'Workout'), 'no Workout section in Notes');
  v.wv.areas[2].pick(); T.renderVals().wv.fins[1].pick(); T.renderVals().wv.generate(); v = T.renderVals().wv;
  ok(v.title === 'Legs workout' && v.blocks.map((b) => b.title + ':' + b.rows.length).join() === 'Warm-up & mobility:5,Strength:5,Finisher:1' && v.blocks[2].rows[0].name === 'Short run' && /^≈ \d+ min · 0 of 11 done$/.test(v.sub), 'generate Legs with a run finisher');
  ok(!v.blocks[0].rows[0].canSwap && v.blocks[2].rows[0].canSwap && v.blocks[2].rows[0].swapAria === 'Switch to heavy bag' && !v.blocks[2].rows[0].hasLift, 'cardio fixed; finisher switch; no weight box on finisher');
  v.blocks[2].rows[0].swap(); ok(T.renderVals().wv.blocks[2].rows[0].name === 'Heavy bag' && T.state.wFinisher === 'bag', '↻ switches run to heavy bag');
  ok(/rest 2–3 min$/.test(v.blocks[1].rows[0].scheme) && /rest 90 s–2 min$/.test(v.blocks[1].rows[2].scheme), 'rest times shown on strength rows');
  const r0 = () => T.renderVals().wv.blocks[1].rows[0];
  ok(!r0().open && r0().how.length > 30, 'how-to hidden at first'); r0().info(); ok(r0().open && r0().openStr === 'true' && /^Hide how-to/.test(r0().infoAria), 'tap shows the how-to');
  T.renderVals().wv.blocks[1].rows[1].info(); ok(!r0().open && T.renderVals().wv.blocks[1].rows[1].open, 'one open at a time'); T.renderVals().wv.blocks[1].rows[1].info(); ok(!T.renderVals().wv.blocks[1].rows[1].open, 'tap again hides it');
  const all = (x) => x.blocks.flatMap((b) => b.rows.map((r) => r.name));
  const before = all(T.renderVals().wv); T.renderVals().wv.blocks[1].rows[2].swap(); const after = all(T.renderVals().wv);
  ok(after[7] !== before[7] && after.filter((x, i) => i !== 7).join() === before.filter((x, i) => i !== 7).join() && new Set(after).size === 11 && T.state.workout.items[7].block === 'strength', 'swap changes only that exercise, same block, no repeats');
  T.renderVals().wv.blocks[1].rows[0].toggle(); ok(/1 of 11 done$/.test(T.renderVals().wv.sub), 'check off exercises');
  T.renderVals().wv.toToday(); ok(T.state.tasks.length === 1 && T.state.tasks[0].text === 'Legs workout' && T.state.tasks[0].pillar === 'physical' && T.state.tasks[0].date === L.getToday(), 'add to today as a Physical to-do');
  T.renderVals().wv.toToday(); ok(T.state.tasks.length === 1 && /Already/.test(T.state.wMsg), 'not added twice');
  // Weights: saved per exercise name per day; next time it shows last weight and up/down/same.
  ok(L.parseWeight('135') === 135 && L.parseWeight('52.5 lb') === 52.5 && L.parseWeight('47,5') === 47.5 && L.parseWeight('') === null && L.parseWeight('abc') === null && L.parseWeight('0') === null, 'weight reading');
  let lf = L.logLift({}, 'Back squat', '2026-10-20', 185); lf = L.logLift(lf, 'Back squat', '2026-10-27', 195); lf = L.logLift(lf, 'Back squat', '2026-10-27', 200);
  ok(lf['Back squat'].length === 2 && lf['Back squat'][1].w === 200 && L.lastLift(lf, 'Back squat', '2026-11-02').w === 200 && L.lastLift(lf, 'Back squat', '2026-10-27').w === 185 && !L.lastLift(lf, 'Back squat', '2026-10-20'), 'one entry per day; last time is before today');
  ok(!L.logLift(lf, 'Back squat', '2026-10-27', null)['Back squat'].some((x) => x.date === '2026-10-27') && !('X' in L.logLift({ X: [{ date: '2026-10-27', w: 5 }] }, 'X', '2026-10-27', null)), 'clearing a weight removes that day');
  {
    const si = T.state.workout.items.findIndex((x) => x.block === 'strength'); const nm = T.state.workout.items[si].name;
    T.state.lifts = { [nm]: [{ date: L.addDays(L.getToday(), -7), w: 100 }] };
    const row = () => T.renderVals().wv.blocks[1].rows[0];
    ok(row().hasLift && row().liftPh === '100' && /^Last time: 100 lb on /.test(row().lastTxt) && !row().hasCmp, 'shows last weight before typing');
    row().onLift({ target: { value: '110' } }); ok(row().cmp === '▲ Up 10 lb from last time' && T.state.lifts[nm].length === 2 && T.state.lifts[nm][1].w === 110 && T.state.lifts[nm][1].date === L.getToday(), 'typing saves today and compares up');
    row().onLift({ target: { value: '95' } }); ok(row().cmp === '▼ Down 5 lb from last time' && T.state.lifts[nm].length === 2, 'down, still one entry today');
    row().onLift({ target: { value: '100' } }); ok(row().cmp === 'Same as last time', 'same');
    row().onLift({ target: { value: '' } }); ok(T.state.lifts[nm].length === 1 && !row().hasCmp, 'clearing removes today');
    const other = T.renderVals().wv.blocks[1].rows[1]; ok(other.hasLift && other.lastTxt === 'First time logging this one', 'new exercise has no history');
    ok(!T.renderVals().wv.blocks[0].rows.some((r) => r.hasLift) && !T.renderVals().wv.blocks[2].rows.some((r) => r.hasLift) && T.renderVals().wv.blocks[1].rows.every((r) => r.hasLift), 'weight box on every strength row only');
  }
  const old = { sections: [{ id: 1, name: 'Gift Ideas', kind: 'gift' }, { id: 5, name: 'Workout', kind: 'workout' }, { id: 2, name: 'General', kind: 'list' }], items: [], nextId: 9, workout: { area: 'Back' } };
  const m = L.migrateNotes(old); ok(m.sections.map((x) => x.name).join() === 'Gift Ideas,General' && m.nextId === 9 && !('workout' in m) && L.migrateNotes(m) === m, 'old preview Workout section is removed');
  const U = new L.Component({}); ok(!U.state.notes.sections.some((x) => x.kind === 'workout'), 'fresh start has no Workout note section');
}
// Cardio day: warm-up, main cardio + short piece, easy walk; about an hour; no strength, no weights, no finisher choice.
{
  let ok1 = true, lo = 99, hi = 0, why = '';
  for (let r = 0; r < 300; r++) {
    const w = L.generateWorkout('Cardio'); const names = w.items.map((x) => x.name); const b = w.items.map((x) => x.block).join();
    if (b !== 'warm,warm,warm,warm,warm,cardio,cardio,cool' || new Set(names).size !== names.length || w.items.some((x) => !L.HOW[x.name]) || w.items[5].group !== 'cardioMain' || w.items[6].group !== 'cardioShort') { ok1 = false; why = why || b; }
    const m = L.workoutMinutes(w); lo = Math.min(lo, m); hi = Math.max(hi, m);
  }
  ok(ok1, '300 cardio days: right blocks, no repeats, all have how-tos ' + why); ok(lo >= 45 && hi <= 62, 'cardio day is about an hour (' + lo + '–' + hi + ' min)');
  const T = new L.Component({}); T.state.workout = null; T.state.wlog = []; T.state.tasks = []; T.state.nextId = 1; T.state.tab = 'workout';
  let v = T.renderVals().wv; ok(v.areas.length === 5 && v.areas[4].name === 'Cardio' && /grid-column/.test(v.areas[4].style), 'Cardio is a fifth choice, full width');
  v.areas[4].pick(); v = T.renderVals().wv; ok(!v.notCardio && v.genLabel === 'Generate Cardio Day', 'no finisher choice on cardio day');
  v.generate(); v = T.renderVals().wv;
  ok(v.title === 'Cardio day' && v.blocks.map((b) => b.title + ':' + b.rows.length).join() === 'Warm-up & mobility:5,Cardio:2,Cool-down:1', 'cardio day blocks: ' + v.blocks.map((b) => b.title).join());
  ok(v.blocks[1].rows.every((r) => r.canSwap && !r.hasLift) && !v.blocks[2].rows[0].canSwap, 'cardio pieces swap, walk fixed, no weight boxes');
  const g0 = T.state.workout.items[5].group; v.blocks[1].rows[0].swap(); ok(T.state.workout.items[5].group === g0 && T.state.workout.items[5].block === 'cardio', 'swap keeps it a main session');
  T.renderVals().wv.blocks[1].rows[0].toggle(); T.renderVals().wv.finish(); ok(T.state.wlog[0].area === 'Cardio' && /Cardio 1$/.test(T.renderVals().wv.week), 'cardio day logs and counts this week');
  T.renderVals().wv.toToday(); ok(T.state.tasks[0].text === 'Cardio day' && T.state.tasks[0].pillar === 'physical', 'adds "Cardio day" to today');
}
// Food: meal prep + dinners both come from Lance's recipe references; empty until added. Dinners share ingredients,
// use what you have, and everything adds up to one grocery list.
{
  // the real cookbook: 60 Stealth Health meals (pp. 23-88) without the 6 burritos; every one usable on the grocery list
  const PB = L.PREP_BOOK; const AIS = ['Produce', 'Meat & seafood', 'Dairy & eggs', 'Bread & grains', 'Canned & dry', 'Frozen', 'Pantry'];
  ok(PB.length === 60 && !PB.some((r) => /burrito(?!\s*bowl)/i.test(r.name)) && PB.some((r) => /Burrito Bowls/.test(r.name)), 'cookbook: 60 meals, burritos left out (burrito bowls kept)');
  ok(PB.every((r) => r.page >= 23 && r.page <= 88 && r.serves >= 5 && r.cal > 300 && r.protein >= 30 && r.ing.length >= 4), 'every recipe has page, servings, calories and protein');
  ok(PB.every((r) => r.ing.some((g) => g[3] === 'Meat & seafood' || /Greek yogurt|cottage/i.test(g[0])) && r.ing.every((g) => AIS.indexOf(g[3]) >= 0 && (g[2] === '' ? g[1] === 0 : g[1] > 0))), 'every recipe has a protein; every item has an aisle and an amount (or none for pantry)');
  ok(new Set(PB.map((r) => r.id)).size === 60 && PB.every((r) => new Set(r.ing.map((g) => g[0])).size === r.ing.length), 'ids unique; no item listed twice in a recipe');
  const qm = PB.find((r) => r.page === 23); const gq = (n) => qm.ing.find((x) => x[0] === n);
  ok(qm.name === 'Queso Chicken Mac N’ Cheese' && qm.serves === 10 && qm.cal === 540 && gq('Chicken breast')[1] === 32 && gq('Pasta (any shape)')[1] === 24 && gq('Bell peppers')[1] === 4 && gq('Diced fire-roasted tomatoes (14 oz can)')[2] === 'can', 'p. 23 matches the book (32 oz chicken, 24 oz pasta, 4 peppers, 1 can tomatoes)');
  const ib = PB.find((r) => r.page === 73); ok(ib.ing.find((x) => x[0] === 'Hoagie rolls')[1] === 10 && ib.ing.find((x) => x[0] === 'Provolone')[1] === 10, 'per-sandwich items scaled to the 10 servings');
  // the dinner book: 75 recipes from The Original Stealth Health Cookbook, no breakfasts/desserts/burritos
  const DB = L.DINNER_BOOK;
  ok(DB.length === 74 && !DB.some((r) => r.page === 88) && !DB.some((r) => /burrito(?!\s*bowl)|breakfast|oats|frosting|cheesecake|dip\b|ranch$/i.test(r.name)), 'dinner book: 74 meals, no burritos, breakfasts, dips or desserts');
  ok(DB.every((r) => r.page >= 9 && r.page <= 107 && r.serves >= 1 && r.cal >= 250 && r.protein >= 20 && r.ing.length >= 4 && r.source === 'Stealth Health Cookbook'), 'every dinner has page, servings, calories (250+) and protein (20g+)');
  ok(DB.every((r) => r.ing.every((g) => AIS.indexOf(g[3]) >= 0 && (g[2] === '' ? g[1] === 0 : g[1] > 0)) && new Set(r.ing.map((g) => g[0])).size === r.ing.length), 'every dinner item has an aisle and an amount; no duplicates');
  const an = {}; let clash = ''; DB.concat(PB).forEach((r) => r.ing.forEach((g) => { if (an[g[0]] && an[g[0]] !== g[3]) clash = g[0]; an[g[0]] = g[3]; }));
  ok(!clash, 'an item is always in the same aisle across both books ' + clash);
  const cs = DB.find((r) => r.page === 9); ok(cs.name === 'Crispy Chicken Sandwiches' && cs.serves === 2 && cs.cal === 440 && cs.ing[0][0] === 'Chicken breast' && cs.ing[0][1] === 12, 'p. 9 matches the book (12 oz chicken, 2 sandwiches, 440 cal)');
  const tc = DB.find((r) => r.page === 40); ok(tc.serves === 3 && tc.cal === 684, 'tacos: 6 at 342 cal = 3 dinners of 684');
  // every spice, sauce and oil the book measures carries its amount (in tbsp); only "to taste" items are left blank
  const cm = DB.find((r) => r.page === 65); const gc = (n) => cm.ing.find((x) => x[0] === n) || [];
  ok(gc('Olive oil')[1] === 1.33 && gc('Red wine vinegar')[1] === 3 && gc('Soy sauce')[1] === 0.67 && gc('Worcestershire')[1] === 0.33 && gc('Oregano')[1] === 0.25 && gc('Salt')[2] === 'tbsp' && gc('Honey')[1] === 0.5, 'p. 65 chimichurri: oil, vinegar, soy, Worcestershire, oregano, salt and honey all measured');
  const meas = (B) => B.reduce((a, r) => a + r.ing.filter((g) => g[3] === 'Pantry' && g[2]).length, 0);
  ok(meas(DB) > 200 && meas(PB) > 350, 'pantry items measured: ' + meas(DB) + ' in dinners, ' + meas(PB) + ' in meal prep');
  ok(L.fmtAmt(0.17, 'tbsp') === '½ tsp' && L.fmtAmt(0.33, 'tbsp') === '1 tsp' && L.fmtAmt(0.67, 'tbsp') === '2 tsp' && L.fmtAmt(1.33, 'tbsp') === '1½ Tbsp' && L.fmtAmt(3, 'tbsp') === '3 Tbsp' && L.fmtAmt(6, 'tbsp') === '½ cup' && L.fmtAmt(0.04, 'tbsp') === '¼ tsp' && L.fmtAmt(0.0625, 'cup') === '1 Tbsp' && L.fmtAmt(0.125, 'cup') === '2 Tbsp' && L.fmtAmt(0.063, 'cup') === '1 Tbsp', 'spoon amounts: tsp under 1 Tbsp, Tbsp under ¼ cup (small cup amounts too), then cups');
  { let bad = ''; for (let i = 1; i < 2000; i++) { for (const u of ['tbsp', 'cup']) { const q = i / 400; try { const t = L.fmtAmt(q, u); if (!/\d|[¼½¾]/.test(t)) bad = u + q; } catch (e) { bad = u + q + ' ' + e.message; } } }
    ok(!bad, 'every spoon/cup amount from ¼ tsp to 5 cups formats without error ' + bad); }
  { const mk = (B, pg, n) => (B.find((r) => r.page === pg).ing.find((g) => g[0] === n) || []);
    ok(mk(PB, 77, 'Milk (1% or fat-free)')[1] === 1 && mk(PB, 77, 'Milk (1% or fat-free)')[2] === 'cup', 'p. 77 meal prep: 240 ml milk = 1 cup');
    ok([25, 38, 87].every((pg) => mk(PB, pg, 'Milk (1% or fat-free)')[1] === 0.125) && [9, 20, 31].every((pg) => mk(DB, pg, 'Egg whites (carton)')[1] === 0.25) && mk(DB, 94, 'Egg whites (carton)')[1] === 0.5, 'a splash of milk = 2 Tbsp; egg whites for dipping: ¼ cup (½ cup for 24 oz of tenders)'); }
  { const mk = (B, pg, n) => (B.find((r) => r.page === pg).ing.find((g) => g[0] === n) || []);
    ok([30, 48, 103].every((pg) => mk(DB, pg, 'Worcestershire')[1] === 0.333) && mk(DB, 42, 'Soy sauce')[1] === 0.167 && mk(PB, 83, 'Soy sauce')[1] === 0.167 && mk(DB, 94, 'Cornstarch')[1] === 5, 'splash of Worcestershire = 1 tsp, dash of soy = ½ tsp, tenders cornstarch 5 Tbsp'); }
  const qp = PB.find((r) => r.page === 23).ing.find((x) => x[0] === 'Salt'); ok(qp && qp[1] === 1 && qp[2] === 'tbsp', 'p. 23 meal prep: 1 Tbsp salt is counted');
  { const sp = { people: 2, dinner: ['og65', 'og74'], prep: [], have: {} }; const gl = L.groceryList(sp); const salt = gl.filter((x) => x.name === 'Salt');
    // 65: 1 tsp salt for 2; 74: ¾ Tbsp for 2 (serves 2) -> 1 tsp + 2¼ tsp = 3¼ tsp -> rounds up to 1½ Tbsp
    ok(salt.length === 1 && L.fmtAmt(salt[0].qty, salt[0].unit) === '1½ Tbsp', 'salt from two dinners is one line: ' + salt.map((x) => L.fmtAmt(x.qty, x.unit)).join(' + ')); }
  // store packages: cooking for 1, the list buys whole packs and says what's left; suggestions use up leftovers
  { const f1 = { people: 1, dinner: ['og74'], prep: [], have: {}, hidden: {} }; const gl = L.groceryList(f1); const beef = gl.find((x) => x.name === 'Lean ground beef (93–96%)');
    ok(beef.qty === 2 && beef.packs === 1 && beef.packLabel === '1 lb pack' && beef.left === 14 && beef.lots, 'p. 74 for 1 person: needs 2 oz beef, buys a 1 lb pack, 14 oz left');
    const pasta = gl.find((x) => x.name === 'Pasta (any shape)'); ok(pasta.packs === 1 && pasta.packLabel === '1 lb box', 'pasta bought as a 1 lb box');
    const sg = L.suggestDinners(f1, 5); ok(sg[0].uses.length > 0 && sg.slice(0, 3).some((o) => o.uses.indexOf('Lean ground beef (93–96%)') >= 0), 'top suggestions use up leftovers (beef in the top 3): ' + sg.slice(0, 3).map((o) => o.m.name + ' [' + o.uses.join(', ') + ']').join('; '));
    const f2 = { people: 1, dinner: ['og74', 'og77'], prep: [], have: {}, hidden: {} }; const rice = L.groceryList(f2).find((x) => x.name === 'Rice');
    ok(rice && rice.packs === 1 && rice.packLabel === '1 lb bag', 'rice (cups) bought as a 1 lb bag');
    const big = { people: 4, dinner: ['og74', 'og34', 'og39'], prep: [], have: {}, hidden: {} }; const b2 = L.groceryList(big).find((x) => x.name === 'Lean ground beef (93–96%)');
    ok(b2.packs === Math.ceil(b2.qty / 16) && Math.abs(b2.left - (b2.packs * 16 - b2.qty)) < 1e-6, 'several dinners add up before rounding to packs: ' + b2.qty + ' oz -> ' + b2.packs + ' packs');
    ok(L.groceryList(f1).filter((x) => x.aisle === 'Pantry').every((x) => !x.packs), 'pantry spoons are not rounded to packages'); }
  // my recipes: reading pasted / photographed text into the books' shopping units
  { const T = 'Garlic Chicken Pasta\nServes 4 · 520 calories · 45g protein\nIngredients\n1 1/2 lbs boneless skinless chicken thighs, cut up\n12 oz penne pasta\n2 tbsp olive oil\n4 cloves garlic, minced\n1 cup low-sodium chicken broth\n½ cup grated parmesan cheese\n1 (8 oz) package cream cheese, softened\n1 tsp each: garlic powder, onion powder\nSalt and pepper to taste\nJuice of 1 lemon\n112g (4 oz) 93% ground beef\n2 green onions, sliced\n1 Ib ground turkey\n2 cups cooked rice\nInstructions\n1. Boil the pasta.';
    const P = L.parseRecipeText(T); const it = (n) => (P.rows.find((x) => x.ing && x.ing[0] === n) || {}).ing || [];
    ok(P.meta.title === 'Garlic Chicken Pasta' && P.meta.serves === 4 && P.meta.cal === 520 && P.meta.protein === 45, 'recipe text: title, servings, calories and protein found');
    ok(it('Chicken thighs (boneless, skinless)')[1] === 24 && it('Penne')[1] === 12 && it('Olive oil')[2] === 'tbsp' && it('Garlic')[1] === 4 && it('Garlic')[2] === 'clove', 'pounds -> oz, known cookbook names, spoons and cloves');
    ok(it('Chicken bone broth')[1] === 1 && it('Parmesan (Parmigiano Reggiano)')[1] === 2 && it('⅓-fat cream cheese')[1] === 8 && it('Lean ground beef (93–96%)')[1] === 4, 'broth, cheese by the cup -> oz, "1 (8 oz) package", grams with oz in brackets');
    ok(it('Garlic powder')[1] === 0.333 && it('Onion powder')[1] === 0.333 && it('Salt')[2] === '' && it('Black pepper')[2] === '' && it('Lemons')[1] === 1 && it('Green onions')[1] === 1 && it('Green onions')[2] === 'bunch', '"each", to taste, juice of a lemon, green onions = 1 bunch');
    ok(it('Ground turkey')[1] === 16 || it('Lean ground turkey')[1] === 16 || P.rows.some((x) => x.ing && /turkey/i.test(x.ing[0]) && x.ing[1] === 16), 'photo misread "1 Ib" still means a pound');
    ok(Math.abs((it('Rice')[1] || 0) - 0.667) < 0.01, 'cooked rice -> dry rice to buy (÷3)');
    ok(!P.rows.some((x) => x.ing && /boil/i.test(x.ing[0])) && P.rows.filter((x) => x.ing).length === 16, 'stops at Instructions; 16 items');
    // saving one: it joins the dinner book, the directory and the grocery list, and survives a reload
    const C = new L.Component({}); C.state.food = L.freshFood(); C.state.tab = 'food'; C.state.fView = 'dinners'; C.openRecipe('dinner');
    C.onRecipeText(T); ok(C.state.rAdd.serves === 4 && C.state.rAdd.cal === '520', 'pasted text fills servings and calories'); C.saveRecipe(); const mine = C.state.food.mine;
    ok(mine.length === 1 && mine[0].name === 'Garlic Chicken Pasta' && mine[0].kind === 'dinner' && DB.some((r) => r.id === mine[0].id && r.mine), 'saved recipe takes the title from the text and joins the dinners');
    const vv = C.renderVals().fv; ok(vv.dir[0].name === 'My recipes' && vv.dir[0].rows[0].canEdit && /My recipe/.test(vv.dir[0].rows[0].sub) && C.state.fOpen === mine[0].id, 'shows first in "My recipes", opened');
    C.toggleDinner(mine[0].id); ok(L.groceryList(C.state.food).some((x) => x.name === 'Penne' && x.qty === 3), 'its ingredients reach the grocery list (12 oz ÷ 4 for 1 person)');
    const back = L.migrateFood(JSON.parse(JSON.stringify(C.state.food))); ok(back.dinner && back.dinner[0] === mine[0].id && back.mine.length === 1, 'reload keeps my recipe and the pick');
    C.editRecipe(mine[0].id); C.patchR({ kind: 'prep' }); C.saveRecipe(); ok(!C.state.food.dinner && PB.some((r) => r.id === mine[0].id) && !DB.some((r) => r.id === mine[0].id), 'switching it to meal prep moves it and unpicks the dinner');
    C.editRecipe(mine[0].id); C.deleteRecipe(); ok(C.state.food.mine.length === 1, 'delete asks first'); C.deleteRecipe(); ok(C.state.food.mine.length === 0 && !PB.some((r) => r.mine), 'second tap deletes');
    C.openRecipe('dinner'); C.saveRecipe(); ok(/name/.test(C.state.rAdd.err), 'needs a name and ingredients'); L.syncMine([]); }
  // a real phone screenshot of a recipe website (Lance, Dec 2026), as the on-phone reader returned it: bullets read
  // as "¢"/"e"/"*", lines wrapped, a "Scale" bar and ads around it
  { const OCR = '(OB Ad ends in 15 se B\nPrime members: Get a new car,\nget $1,500.\n| EN\nINGREDIENTS\nSCALE: 1% (+ ] 2x\n¢ 1 pound ground beef\n¢ 3 cloves garlic, minced\n* 1/4 cup brown sugar, (add more if\nyou like it sweeter; use Monkfruit for\nKeto version)\n¢ 1/4 cup low-sodium soy sauce , (use\ncoconut aminos or gluten-free soy\nsauce for a gluten-free option)\n¢ 1 Tablespoon sesame oil, (see note)\ne 1/2 teaspoon fresh ginger, minced\n(see note)\ne 1/2 -1 teaspoon crushed red pepper,\n(1/2 for mild and 1 teaspoon for spicy)\n¢ salt and pepper to taste\ne 1/2 cup sliced green onions\nCoconut Oil >\nneh $24.37 |\n_ Virgin Coconut Oil >\nNoth pha ©\no ®';
    const P = L.parseRecipeText(OCR); const got = P.rows.filter((x) => x.ing).map((x) => x.ing[0] + ' ' + x.ing[1] + ' ' + x.ing[2]);
    ok(JSON.stringify(got) === JSON.stringify(['Lean ground beef (93–96%) 16 oz', 'Garlic 3 clove', 'Brown sugar 4 tbsp', 'Soy sauce 4 tbsp', 'Sesame oil 1 tbsp', 'Fresh ginger 1 each', 'Red pepper flakes 0.333 tbsp', 'Salt 0 ', 'Black pepper 0 ', 'Green onions 1 bunch']), 'phone screenshot of a recipe site reads every amount: ' + got.join('; '));
    ok(!P.rows.some((x) => x.check), 'nothing flagged on a clean read');
    // a second site (Dec 2026): checkboxes read as "[J", "[]", "(1"; "1 ½" as "11%", "1 lb" as "11b"; a wrapped line;
    // a "flavor enhancers: A, or B" choice; water left off the list
    const OCR2 = 'A. TIEN 76\n\nINGREDIENTS\n\n[1 3-4 Ib chuck roast, not recommended\nto use another cut\n\n[J 5-6 garlic cloves, minced\n\n[] 11% Ib petite potatoes\n\n(1 11b baby carrots, thick, not petite\n\n[1 1 yellow onion, sliced\n\n[] 1-1% cup beef broth\n\n[] 1 Tbsp Worcestershire sauce\n\n[J 1 Tbsp Italian seasoning\n\n[J ¥2 tsp pepper\n\n[] 1 tsp sea salt (more or less to taste)\n\n[] 2 Tbsp corn starch (optional)\n\n[J] 2 Tbsp water (optional)\n\n[1 flavor enhancers: 1/3 cup red wine, or 2\nTbsp balsamic vinegar, we like to pick\none of these each time\n\n° o';
    const got2 = L.parseRecipeText(OCR2).rows.filter((x) => x.ing).map((x) => x.ing[0] + ' ' + x.ing[1] + ' ' + x.ing[2]);
    ok(JSON.stringify(got2) === JSON.stringify(['Flat-cut brisket or chuck roast 64 oz', 'Garlic 6 clove', 'Petite potatoes 24 oz', 'Baby carrots 16 oz', 'Onions 1 each', 'Beef bone broth 1.5 cup', 'Worcestershire 1 tbsp', 'Italian seasoning 1 tbsp', 'Black pepper 0.167 tbsp', 'Salt 0.333 tbsp', 'Cornstarch 2 tbsp', 'Red wine 0.333 cup']),
      'second site screenshot reads every amount: ' + got2.join('; '));
    const big = L.parseRecipeText('4 cup soy sauce').rows[0]; ok(big.check, 'an amount that is surely misread (4 cups of soy sauce) is flagged');
    // common misreads of fractions and checkboxes
    const one = (t) => { const r = L.parseRecipeText(t).rows.find((x) => x.ing); return r ? r.ing[0] + ' ' + r.ing[1] + ' ' + r.ing[2] + (r.check ? ' CHECK' : '') : ''; };
    ok(one('Y2 cup salsa') === 'Salsa 0.5 cup' && one('% cup salsa') === 'Salsa 0.5 cup' && one('1% 1b ground beef') === 'Lean ground beef (93–96%) 24 oz' && one('34 cup salsa') === 'Salsa 0.75 cup' && one('[12 tablespoons olive oil') === 'Olive oil 2 tbsp' && one('» 1 1/2 tsp smoked paprika') === 'Smoked paprika 0.5 tbsp',
      'misread fractions (Y2, %, 34), "1b" for lb, checkboxes and odd bullets');
    ok(one('olive oil') === 'Olive oil 0  CHECK' && one('olive oil, to taste') === 'Olive oil 0 ', 'a line that lost its amount is flagged to check; "to taste" is not'); }
  // editing each ingredient: rows, units, add / delete, and editing cookbook recipes with reset
  { const C = new L.Component({}); C.state.food = L.freshFood(); C.state.tab = 'food'; C.state.fView = 'dinners'; C.openRecipe('dinner');
    C.onRecipeText('2 lb chicken thighs\n1 cup rice\n1 tsp cumin'); const n = C.addLines(C.state.rAdd.paste); let R = C.state.rAdd;
    ok(n === 3 && R.rows.length === 3 && !R.paste && R.rows[0].amt === '32' && R.rows[0].unit === 'oz' && R.rows[2].amt === '1' && R.rows[2].unit === 'tsp', 'pasted lines become editable rows (2 lb shown as 32 oz, 1 tsp as tsp)');
    C.setRow(R.rows[0].k, 'amt', '1 1/2'); C.setRow(R.rows[0].k, 'unit', 'lb'); C.setRow(R.rows[1].k, 'amt', '3/4');
    C.addRow(); R = C.state.rAdd; const nk = R.rows[3].k; C.setRow(nk, 'name', 'Heavy cream'); C.setRow(nk, 'amt', '200'); C.setRow(nk, 'unit', 'ml');
    ok(C.state.rAdd.rows[3].aisle === 'Dairy & eggs', 'a new ingredient’s aisle is guessed from its name');
    C.addRow(); C.delRow(C.state.rAdd.rows[4].k); ok(C.state.rAdd.rows.length === 4, 'delete an ingredient');
    const vr = C.renderVals().ra; ok(vr.rows.length === 4 && vr.rows[0].unit === 'lb' && vr.rows[3].aisle === 'Dairy & eggs', 'rows show their unit and aisle');
    { const tpl = fs.readFileSync(path.join(__dirname, '..', 'src', 'template.html'), 'utf8'); const bad = (tpl.match(/<(select|table|tbody|tr)\b[^>]*>[\s\S]*?<\/\1>/g) || []).filter((x) => /<sc-/.test(x));
      const sel = tpl.match(/<select id="\{\{r\.idU\}\}"[\s\S]*?<\/select>/)[0]; const opts = (sel.match(/<option value="([^"]*)"/g) || []).map((x) => x.slice(15, -1));
      ok(!bad.length && ['oz', 'lb', 'cup', 'tbsp', 'tsp', 'each', 'clove', 'can', 'bunch', 'packet', ''].every((u) => opts.indexOf(u) >= 0), 'no template loops inside a select or table (Safari drops them); unit menu has every unit'); }
    { const tpl = fs.readFileSync(path.join(__dirname, '..', 'src', 'template.html'), 'utf8'); const start = tpl.indexOf('class="scroller"'); let depth = 0, end = -1; const re = /<(\/?)div\b[^>]*>/g; re.lastIndex = tpl.lastIndexOf('<div', start);
      for (let m; (m = re.exec(tpl));) { depth += m[1] ? -1 : 1; if (depth === 0) { end = m.index; break; } }
      const screens = ['show.summary', 'show.planner', 'show.workout', 'show.food', 'show.budget', 'show.history'].map((x) => tpl.indexOf('{{' + x + '}}'));
      ok(screens.every((i) => i > start && i < end), 'every tab’s screen is inside the scrolling area (so it scrolls)'); }
    { // every tag in the template is closed in order: a missing or extra </sc-if> silently hides a section (the Gift Ideas
      // list was hidden this way until Dec 2026)
      const tpl = fs.readFileSync(path.join(__dirname, '..', 'src', 'template.html'), 'utf8'); const VOID = ['input', 'br', 'img', 'hr', 'meta', 'link', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse'];
      const st = []; const bad = []; const re = /<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;
      for (let m; (m = re.exec(tpl));) { const tag = m[2].toLowerCase(); if (VOID.indexOf(tag) >= 0 || m[3]) continue; const ln = tpl.slice(0, m.index).split('\n').length;
        if (!m[1]) st.push([tag, ln]); else if (st.length && st[st.length - 1][0] === tag) st.pop(); else bad.push('line ' + ln + ' </' + tag + '>'); }
      ok(!bad.length && !st.length, 'every tag in the template opens and closes in order ' + bad.concat(st.map((x) => 'unclosed <' + x[0] + '> line ' + x[1])).slice(0, 3).join('; ')); }
    C.patchR({ name: 'Creamy thighs' }); C.saveRecipe(); const r = C.state.food.mine[0]; const gi = (nm) => r.ing.find((g) => g[0] === nm);
    ok(gi('Chicken thighs (boneless, skinless)')[1] === 24 && gi('Rice')[1] === 0.75 && gi('Cumin')[1] === 0.333 && gi('Cumin')[2] === 'tbsp' && Math.abs(gi('Heavy cream')[1] - 0.833) < 0.001 && gi('Heavy cream')[2] === 'cup', 'saved in shopping units: 1½ lb -> 24 oz, ¾ cup, 1 tsp -> ⅓ Tbsp, 200 ml -> 0.83 cup');
    C.editRecipe(r.id); ok(C.state.rAdd.rows.length === 4 && C.state.rAdd.rows.find((x) => x.name === 'Cumin').unit === 'tsp', 'editing my recipe loads its rows');
    C.addRow(); const k2 = C.state.rAdd.rows[4].k; C.setRow(k2, 'name', 'Rice'); C.setRow(k2, 'amt', '1'); C.setRow(k2, 'unit', 'cup'); C.saveRecipe(); ok(/twice/.test(C.state.rAdd.err), 'the same ingredient twice is caught');
    C.setState({ rAdd: null }); L.syncMine([]);
    // a cookbook recipe: edit amounts, they reach the list, Reset brings the book back
    const og = DB.find((x) => x.id === 'og65'); const before = og.ing.find((g) => g[0] === 'Red wine vinegar')[1];
    C.editRecipe('og65'); R = C.state.rAdd; ok(R.book && !C.renderVals().ra.canKind && !C.renderVals().ra.canDel && R.rows.find((x) => x.name === 'Red wine vinegar').amt === '3' && R.rows.find((x) => x.name === 'Red wine vinegar').unit === 'tbsp', 'cookbook recipe opens with its amounts (no delete or type switch)');
    C.setRow(R.rows.find((x) => x.name === 'Red wine vinegar').k, 'amt', '2'); C.patchR({ steps: 'Blend the chimichurri.' }); C.saveRecipe();
    const e65 = DB.find((x) => x.id === 'og65'); ok(e65.edited && e65.ing.find((g) => g[0] === 'Red wine vinegar')[1] === 2 && e65.steps === 'Blend the chimichurri.' && C.state.food.edits.og65, 'edited amounts replace the book’s, saved in food.edits');
    C.toggleDinner('og65'); ok(L.groceryList(C.state.food).find((x) => x.name === 'Red wine vinegar').qty === 1, 'the grocery list uses the edited amount (2 Tbsp ÷ 2 servings)');
    ok(/Edited/.test(C.renderVals().fv.picked[0].sub), 'edited recipes are marked');
    const back = L.migrateFood(JSON.parse(JSON.stringify(C.state.food))); ok(DB.find((x) => x.id === 'og65').ing.find((g) => g[0] === 'Red wine vinegar')[1] === 2 && back.edits.og65, 'edits survive a reload');
    C.editRecipe('og65'); ok(C.renderVals().ra.canReset, 'Reset shows on an edited cookbook recipe'); C.resetRecipe(); C.resetRecipe();
    ok(!C.state.food.edits.og65 && DB.find((x) => x.id === 'og65').ing.find((g) => g[0] === 'Red wine vinegar')[1] === before && !DB.find((x) => x.id === 'og65').edited, 'Reset (two taps) brings back the book’s amounts'); }
  // budget: when bills and paydays fall, which paycheck covers which bill, and what's left
  { const D = (it, a, b) => L.budgetDates(it, a, b).join(',');
    ok(D({ rep: 'monthly', day: 31 }, '2027-01-01', '2027-04-30') === '2027-01-31,2027-02-28,2027-03-31,2027-04-30', 'the 31st falls on the last day of shorter months');
    ok(D({ rep: 'semimonthly', day: 1, day2: 15 }, '2026-12-10', '2027-01-20') === '2026-12-15,2027-01-01,2027-01-15', 'twice a month: the 1st and 15th');
    ok(D({ rep: 'yearly', month: 2, day: 9 }, '2026-12-01', '2028-12-31') === '2027-03-09,2028-03-09', 'yearly on Mar 9');
    ok(D({ rep: 'biweekly', start: '2026-11-06' }, '2026-12-01', '2026-12-31') === '2026-12-04,2026-12-18', 'every 2 weeks from a known payday (also counts forward from an old one)');
    ok(D({ rep: 'weekly', start: '2027-01-08' }, '2026-12-01', '2026-12-31') === '2026-12-04,2026-12-11,2026-12-18,2026-12-25', 'weekly counts both ways from the date given');
    ok(Math.abs(L.monthlyAmt({ rep: 'biweekly', amt: 1200 }) - 2600) < 1e-9 && L.monthlyAmt({ rep: 'yearly', amt: 120 }) === 10 && L.monthlyAmt({ rep: 'weekly', amt: 12 }) === 52, 'average month: every 2 weeks ×26/12, yearly ÷12, weekly ×52/12');
    const items = [{ id: 1, kind: 'income', name: 'Pay', amt: 2000, rep: 'biweekly', start: '2026-12-04' }, { id: 2, kind: 'bill', name: 'Rent', amt: 1500, rep: 'monthly', day: 1, cat: 'Housing' },
      { id: 3, kind: 'bill', name: 'Car', amt: 400, rep: 'monthly', day: 12, cat: 'Transportation', auto: true }, { id: 4, kind: 'bill', name: 'Phone', amt: 70, rep: 'monthly', day: 20, cat: 'Phone & internet' }];
    const P = L.paycheckPeriods(items, '2026-12-03', 30);
    ok(P[0].from === '2026-11-20' && P[0].bills.map((e) => e.it.name).join() === 'Phone,Rent' && P[0].left === 430, 'the current paycheck (Nov 20) covers the phone that day and rent on Dec 1: $2,000 − $1,570 = $430 left');
    ok(P[1].from === '2026-12-04' && P[1].to === '2026-12-17' && P[1].bills.map((e) => e.it.name).join() === 'Car' && P[1].left === 1600, 'Dec 4 paycheck covers the car on the 12th');
    ok(P[2].from === '2026-12-18' && P[2].bills.map((e) => e.it.name).join() === 'Phone' && P[2].total === 70, 'Dec 18 paycheck covers the phone on the 20th');
    ok(L.migrateBudget({ items: [{ id: 5, kind: 'bill', name: 'X', amt: 0, rep: 'monthly' }, { id: 7, kind: 'bill', name: 'Y', amt: 9, rep: 'monthly', day: 3 }] }).items.length === 1 && L.migrateBudget(null).items.length === 0, 'bad saved items are dropped');
    // the screen and the add / edit sheet
    const B = new L.Component({}); B.state.tab = 'budget'; let bv = B.renderVals().bv; ok(bv.open && bv.empty, 'Budget starts empty with Add buttons');
    B.openBill('bill'); B.patchB({ name: 'Rent', amt: '$1,500' }); B.patchB({ day: 1, cat: 'Housing' }); B.saveBill();
    B.openBill('bill'); B.patchB({ name: 'Car', amt: '400', day: 12, cat: 'Transportation', auto: true }); B.saveBill();
    B.openBill('income'); B.patchB({ name: 'Pay', amt: '2000', rep: 'biweekly', start: '2026-11-06' }); B.saveBill();
    ok(B.state.budget.items.length === 3 && B.state.budget.items[0].amt === 1500 && B.state.budget.items[2].start === '2026-11-06' && !B.state.bEdit, 'bills and a payday saved ($1,500 typed with $ and comma)');
    B.openBill('bill'); B.patchB({ name: 'Bad', amt: 'abc' }); B.saveBill(); ok(/amount/.test(B.state.bEdit.err), 'a bad amount is caught'); B.setState({ bEdit: null });
    bv = B.renderVals().bv; ok(bv.mIn === '+$4,000', 'this month (Nov): two paydays = $4,000 in: ' + bv.mIn);
    ok(bv.mBills === '−$1,900' && bv.mLeft === '$2,100' && bv.days.length > 0 && bv.days[0].rows.length >= 1, 'this month: rent + car = $1900; upcoming list filled');
    B.setState({ bView: 'paychecks' }); bv = B.renderVals().bv; ok(bv.periods.length >= 2 && bv.periods.some((p) => p.now), 'paychecks view marks the current one');
    B.setState({ bView: 'all' }); bv = B.renderVals().bv; ok(bv.cats.length === 2 && bv.cats[0].cat === 'Housing' && bv.cats[0].rows[0].sub === 'Monthly on the 1st' && bv.cats[1].rows[0].sub === 'Monthly on the 12th · Autopay', 'all bills by category with schedules');
    const car = B.state.budget.items.find((x) => x.name === 'Car'); B.editBill(car.id); B.patchB({ amt: '389' }); B.saveBill(); ok(B.state.budget.items.find((x) => x.name === 'Car').amt === 389 && B.state.budget.items.length === 3, 'edit a bill');
    B.editBill(car.id); B.deleteBill(); ok(B.state.budget.items.length === 3, 'delete asks first'); B.deleteBill(); ok(B.state.budget.items.length === 2, 'second tap deletes'); }
  // roommates pay back, the bank balance (overdraft check) and a credit card whose amount changes each month
  { const Bd = { backDays: 3, items: [{ id: 1, kind: 'income', name: 'Pay', amt: 2000, rep: 'biweekly', start: '2026-12-04' }, { id: 2, kind: 'bill', name: 'Rent', amt: 1500, back: 1000, rep: 'monthly', day: 1, cat: 'Housing' },
      { id: 3, kind: 'bill', name: 'Card', amt: 900, rep: 'monthly', day: 20, cat: 'Credit card', varies: true, amts: { '2026-12': 900 } }], bal: 1700, balDate: '2026-11-28' };
    const ev = L.cashEvents(Bd, '2026-11-29', '2026-12-10').map((e) => e.date + ' ' + e.kind + ' ' + e.amt);
    ok(JSON.stringify(ev) === JSON.stringify(['2026-12-01 bill 1500', '2026-12-04 income 2000', '2026-12-04 back 1000']), 'rent in full on the 1st; roommates’ $1,000 arrives 3 days later (same day as payday, payday first): ' + ev.join('; '));
    const pr = L.projectBalance(Bd, '2026-11-28', '2026-12-31');
    ok(pr.byDate['2026-12-01'] === 200 && pr.byDate['2026-12-04'] === 3200 && pr.byDate['2026-12-20'] === 4300 && pr.low.v === 200 && pr.low.date === '2026-12-01', 'balance: $1,700 − $1,500 rent = $200 low point on Dec 1, +$3,000 on Dec 4, +$2,000 Dec 18, −$900 card Dec 20');
    const short = Object.assign({}, Bd, { bal: 1200 }); ok(L.projectBalance(short, '2026-11-28', '2026-12-31').low.v === -300, 'a balance that can’t cover the full rent shows short by $300 (paybacks come later)');
    ok(L.amtFor(Bd.items[2], '2026-12-20').amt === 900 && !L.amtFor(Bd.items[2], '2026-12-20').unknown && L.amtFor(Bd.items[2], '2027-01-20').amt === 0 && L.amtFor(Bd.items[2], '2027-01-20').unknown, 'card: December entered; January stays blank (not known yet), not a guess');
    const P2 = L.paycheckPeriods(Bd.items, '2026-12-05', 30, Bd); ok(P2[0].from === '2026-12-04' && P2[0].back === 1000 && P2[0].total === 0 && P2[0].left === 3000 && P2[1].total === 900 && P2[1].left === 1100, 'Dec 4 paycheck: +$2,000 pay +$1,000 back; Dec 18: +$2,000 − $900 card = $1,100 left');
    // the screen: entering a balance, a payback on a bill, and the card amount for a month
    const C = new L.Component({}); C.state.tab = 'budget'; C.state.budget = JSON.parse(JSON.stringify(Bd)); C.state.budget.nextId = 4;
    C.setState({ bBal: '$2,500' }); C.saveBalance(); ok(C.state.budget.bal === 2500 && C.state.budget.balDate === '2026-11-02', 'Update saves today’s bank balance');
    let v = C.renderVals().bv; ok(v.hasLow && /Lowest coming up/.test(v.lowTxt), 'lowest balance shown: ' + v.lowTxt);
    C.state.budget.items.push({ id: 9, kind: 'bill', name: 'Car', amt: 900, rep: 'monthly', day: 3, cat: 'Transportation' }); C.setState({ bBal: '400' }); C.saveBalance(); v = C.renderVals().bv; ok(/short/.test(v.lowTxt) && /−/.test(v.days.find((d) => d.hasBal && /−/.test(d.bal)).bal), 'an overdraft is called out in red: ' + v.lowTxt);
    C.editBill(3, '2027-01-20'); ok(C.state.bEdit.amtMonth === '2027-01' && C.state.bEdit.amt === '', 'tapping January’s card bill edits January (blank to fill in)');
    C.patchB({ amt: '1,312.40' }); C.saveBill(); const card = C.state.budget.items.find((x) => x.id === 3);
    ok(card.amts['2027-01'] === 1312.4 && card.amts['2026-12'] === 900 && card.amt === 1312.4, 'card amounts are kept per month');
    C.editBill(2); C.patchB({ back: '1100' }); C.saveBill(); ok(C.state.budget.items.find((x) => x.id === 2).back === 1100, 'roommates’ payback saved on a bill');
    C.editBill(2); C.patchB({ back: 'abc' }); C.saveBill(); ok(/roommates/.test(C.state.bEdit.err), 'a bad payback amount is caught'); C.setState({ bEdit: null });
    C.setState({ bView: 'all' }); v = C.renderVals().bv; ok(v.anyBack && v.hasAvgBack && v.cats.some((c) => c.cat === 'Credit card' && /changes monthly/.test(c.rows[0].sub)), 'All shows paybacks, the pay-back-days setting and the card');
    // a bill with no amount yet (power): on its date, not counted until filled in; roommates pay a share
    C.openBill('bill'); C.patchB({ name: 'Power', varies: true, day: 22, cat: 'Utilities', back: '2/3' }); C.saveBill(); const pw = C.state.budget.items.find((x) => x.name === 'Power');
    ok(pw && pw.varies && pw.amt === 0 && Math.abs(pw.backShare - 2 / 3) < 1e-9 && !C.state.bEdit, 'a changing bill can be saved with no amount yet; roommates pay 2/3');
    C.setState({ bView: 'upcoming' }); v = C.renderVals().bv; const pRow = [].concat(...v.days.map((d) => d.rows)).find((r) => r.name === 'Power');
    ok(pRow && pRow.amt === '$ ?' && /not known yet/.test(pRow.sub) && v.hasUnk && /Power/.test(v.unkTxt), 'it shows on its date as “$ ?” and is listed as not counted this month');
    ok(!L.cashEvents(C.state.budget, '2026-11-01', '2026-11-30').some((e) => e.kind === 'back' && /Power/.test(e.name)), 'no payback counted until the amount is known');
    C.editBill(pw.id, '2026-11-22'); C.patchB({ amt: '96' }); C.saveBill(); const pb = L.cashEvents(C.state.budget, '2026-11-01', '2026-11-30').find((e) => e.kind === 'back' && /Power/.test(e.name));
    ok(pb && pb.amt === 64 && pb.date === '2026-11-25', 'filled in: $96 power, roommates send 2/3 = $64 three days later');
    ok(C.state.budget.backDays === 3 && C.state.budget.bal != null, 'saving a bill keeps the bank balance and payback-days settings');
    ok(JSON.stringify([L.parseBack('2/3'), L.parseBack('67%'), L.parseBack('$1,000'), L.parseBack(''), L.parseBack('abc')]) === JSON.stringify([{ share: 2 / 3 }, { share: 0.67 }, { amt: 1000 }, {}, null]) && L.backFor({ back: 1000 }, 900) === 900, 'payback as a share, a percent or dollars (never more than the bill)');
    C.openBill('bill'); C.patchB({ name: 'Water', amt: '' }); C.saveBill(); ok(/amount/i.test(C.state.bEdit.err), 'a normal bill still needs an amount'); C.setState({ bEdit: null });
    ok(L.migrateBudget({ items: [], backDays: 99, bal: 'x' }).backDays === 3 && L.migrateBudget({ items: [], bal: 'x' }).bal === null, 'bad saved settings fall back'); }
  // workouts: edit today's workout and my exercise list
  { const W = new L.Component({}); W.state.tab = 'workout'; W.state.wArea = 'Back'; W.state.wFinisher = 'bag';
    // remove Deadlift and Rack pull from future workouts: only Romanian deadlift is left for the hinge spot
    W.toggleOff('backHinge', 'Deadlift'); W.toggleOff('backHinge', 'Rack pull');
    let okGen = true; for (let r = 0; r < 60; r++) { W.genWorkout(); const h = W.state.workout.items.find((x) => x.group === 'backHinge'); if (!h || h.name !== 'Romanian deadlift') okGen = false; }
    ok(okGen, 'removed exercises are never picked (60 Back workouts all use Romanian deadlift)');
    W.toggleOff('backHinge', 'Romanian deadlift'); ok(L.exPool('backHinge', W.state.wx).length === 1 && /at least one/.test(W.state.wlMsg), 'the last exercise in a part can’t be removed');
    W.toggleOff('backHinge', 'Deadlift'); ok(L.exPool('backHinge', W.state.wx).length === 2, 'Bring back puts it back in use');
    // my own exercise joins the list and can be swapped in
    W.setState({ wList: { area: 'Back', addG: 'backIso', name: 'Band lat pulldown', scheme: '3 × 15', how: 'Kneel, pull the band to your chest.' } }); W.saveMyExercise();
    ok(L.exPool('backIso', W.state.wx).some((x) => x[0] === 'Band lat pulldown') && !W.state.wList.addG, 'my exercise saved to its list');
    W.setState({ wList: { area: 'Back', addG: 'backIso', name: 'band lat pulldown', scheme: '' } }); W.saveMyExercise(); ok(/already/.test(W.state.wlMsg) && W.state.wx.mine.length === 1, 'no duplicates');
    let seen = false; for (let r = 0; r < 80 && !seen; r++) { W.genWorkout(); seen = W.state.workout.items.some((x) => x.name === 'Band lat pulldown'); } ok(seen, 'my exercise shows up in generated workouts');
    W.state.wList = null; W.state.wOpen = -1; W.genWorkout(); const n0 = W.state.workout.items.length; const v = W.renderVals();
    ok(v.wv.openAdd && v.wv.openList && v.wv.blocks[0].rows[0].canRemove, 'workout has Add exercise, Edit exercise list and remove');
    // add one from the list: it goes at the end of strength, before the finisher
    W.state.wAdd = { name: '', scheme: '' }; const wa = W.renderVals().wa; ok(wa.open && wa.groups.length === 6 && wa.groups[0].label === 'Warm-up & mobility', 'add sheet lists the area’s warm-up and 5 strength parts');
    const row = wa.groups[1].rows[0]; row.add(); let it = W.state.workout.items; const idx = it.findIndex((x) => x.name === row.name);
    ok(it.length === n0 + 1 && it[idx].block === 'strength' && it[idx + 1].block === 'finish' && !W.state.wAdd, 'added exercise goes at the end of strength');
    W.state.wAdd = { name: 'Sled push', scheme: '' }; W.renderVals().wa.addOwn(); it = W.state.workout.items; const sp = it.find((x) => x.name === 'Sled push');
    ok(sp && sp.group === 'custom' && sp.scheme === '3 × 10' && sp.block === 'strength', 'typed exercise added to today (3 × 10 if no sets given)');
    const r2 = W.renderVals().wv.blocks.find((b) => b.title === 'Strength').rows.find((x) => x.name === 'Sled push'); ok(r2.hasLift && !r2.canSwap && r2.how === 'Your own exercise.', 'typed one: weight box, no swap');
    W.removeExercise(it.indexOf(sp)); ok(!W.state.workout.items.some((x) => x.name === 'Sled push') && W.state.workout.items.length === n0 + 1, 'remove from today');
    W.state.wOpen = 0; const firstName = W.state.workout.items[0].name; W.renderVals().wv.blocks[0].rows[0].remove(); ok(W.state.workout.items[0].name !== firstName && W.state.wOpen === -1, 'remove from the how-to panel');
    // the list sheet
    W.state.wList = { area: 'Legs', addG: null }; const wl = W.renderVals().wl; ok(wl.open && wl.groups.length === 6 && wl.groups[1].label === 'Squat (quads)' && wl.areas.length === 5, 'list sheet: each part of the Legs workout');
    W.state.wList = { area: 'Back', addG: null }; const bh = W.renderVals().wl.groups.find((g) => g.label.indexOf('Hinge') === 0); ok(bh.rows.find((r) => r.name === 'Rack pull').off && bh.rows.find((r) => r.name === 'Rack pull').actLabel === 'Bring back', 'removed ones show Bring back');
    const mineRow = W.renderVals().wl.groups.find((g) => g.label === 'Lats and rear delts').rows.find((r) => r.mine); mineRow.act(); ok(W.state.wx.mine.length === 0, 'delete my exercise');
    // saved and loaded
    const saved2 = JSON.parse(JSON.stringify({ wx: W.state.wx })); ok(saved2.wx.off['backHinge|Rack pull'] === true, 'exercise list choices are saved'); }
  const saved = PB.splice(0, PB.length), savedD = DB.splice(0, DB.length); // the tests below use small made-up books
  const T0 = new L.Component({}); T0.state.food = L.freshFood(); T0.state.tab = 'food'; T0.state.fView = 'dinners'; let v0 = T0.renderVals().fv;
  ok(v0.noDinBook && !v0.canPlan && v0.noBook && v0.emptyList, 'with no recipes added yet, Food shows empty states');
  ok(v0.dir.length === 0 && !v0.hasSuggest, 'no directory until recipes exist');
  L.PREP_BOOK.push({ id: 'tp1', name: 'Test prep bowls', page: 42, serves: 4, ing: [['Chicken breast', 24, 'oz', 'Meat & seafood'], ['Brown rice', 1, 'cup', 'Bread & grains'], ['Broccoli', 4, 'cup', 'Produce'], ['Olive oil', 0, '', 'Pantry']] },
    { id: 'tp2', name: 'Test egg muffins', page: 77, serves: 6, ing: [['Eggs', 12, 'each', 'Dairy & eggs'], ['Spinach', 2, 'cup', 'Produce']] },
    { id: 'tp3', name: 'Test chili', page: 90, serves: 5, ing: [['Ground turkey', 20, 'oz', 'Meat & seafood']] });
  // 14 test dinners (4 servings each); some share chicken, spinach, rice or onions so sharing can be measured.
  const P = (x) => [x, 8, 'oz', 'Meat & seafood'];
  const D = [['Chicken A', [P('Chicken breast'), ['Spinach', 2, 'cup', 'Produce'], ['Brown rice', 1, 'cup', 'Bread & grains']]], ['Chicken B', [P('Chicken breast'), ['Onions', 1, 'each', 'Produce'], ['Brown rice', 1, 'cup', 'Bread & grains']]],
    ['Chicken C', [P('Chicken breast'), ['Spinach', 2, 'cup', 'Produce'], ['Onions', 1, 'each', 'Produce']]], ['Beef', [P('Ground beef'), ['Tortillas', 8, 'each', 'Bread & grains'], ['Salsa', 1, 'cup', 'Canned & dry']]],
    ['Fish', [P('Cod'), ['Lemon', 1, 'each', 'Produce'], ['Quinoa', 1, 'cup', 'Bread & grains']]], ['Pork', [P('Pork chops'), ['Apples', 2, 'each', 'Produce'], ['Sage', 1, 'bunch', 'Produce']]],
    ['Shrimp', [P('Shrimp'), ['Garlic', 3, 'clove', 'Produce'], ['Pasta', 8, 'oz', 'Bread & grains']]], ['Tofu', [P('Tofu'), ['Bok choy', 2, 'each', 'Produce'], ['Ginger', 1, 'each', 'Produce']]],
    ['Lamb', [P('Lamb'), ['Mint', 1, 'bunch', 'Produce'], ['Couscous', 1, 'cup', 'Bread & grains']]], ['Turkey', [P('Ground turkey'), ['Kidney beans', 1, 'can', 'Canned & dry'], ['Onions', 1, 'each', 'Produce']]],
    ['Steak', [P('Sirloin steak'), ['Potatoes', 4, 'each', 'Produce'], ['Asparagus', 1, 'bunch', 'Produce']]], ['Salmon', [P('Salmon'), ['Spinach', 2, 'cup', 'Produce'], ['Brown rice', 1, 'cup', 'Bread & grains']]],
    ['Veg curry', [['Chickpeas', 2, 'can', 'Canned & dry'], ['Coconut milk', 1, 'can', 'Canned & dry'], ['Spinach', 2, 'cup', 'Produce']]], ['Duck', [P('Duck'), ['Cherries', 1, 'cup', 'Produce'], ['Farro', 1, 'cup', 'Bread & grains']]]];
  D.forEach((d, i) => L.DINNER_BOOK.push({ id: 'td' + i, name: d[0], source: i === 0 ? 'Allrecipes' : 'Test book p. ' + i, link: i === 0 ? 'https://example.com/a' : '', rating: i === 0 ? 4.8 : null, serves: 4, mins: 30, ing: d[1] }));
  const buy = (ids) => new Set([].concat(...ids.map((id) => L.DINNER_BOOK.find((m) => m.id === id).ing.filter((g) => g[2]).map((g) => g[0])))).size;
  let ok1 = true, smart = 0, rand = 0; const N = 300;
  for (let r = 0; r < N; r++) { const p = L.planDinners(); if (p.length !== 7 || new Set(p).size !== 7) ok1 = false; smart += buy(p); rand += buy(L.DINNER_BOOK.map((m) => m.id).sort(() => Math.random() - 0.5).slice(0, 7)); }
  ok(ok1, '300 dinner plans: 7 dinners, no repeats');
  ok(smart / N < rand / N - 1.5, 'dinners share ingredients: ' + (smart / N).toFixed(1) + ' different items vs ' + (rand / N).toFixed(1) + ' at random');
  const has = (p, x) => p.map((id) => L.DINNER_BOOK.find((m) => m.id === id)).filter((m) => m.ing.some((g) => g[0] === x)).length; let wH = 0, woH = 0;
  for (let r = 0; r < N; r++) { wH += has(L.planDinners(Math.random, ['lamb', 'mint', 'couscous']), 'Lamb'); woH += has(L.planDinners(Math.random, []), 'Lamb'); }
  ok(wH / N > 0.9 && wH / N > woH / N + 0.3, 'dinners use what you have first (' + (wH / N).toFixed(2) + ' vs ' + (woH / N).toFixed(2) + ')');
  ok(L.haveMatch('Chicken breast', ['chicken']) && L.haveMatch('Cherry tomatoes', ['Tomato']) && L.haveMatch('Brown rice', ['brown rice']) && L.haveMatch('Eggs', ['egg']) && L.haveMatch('Berries', ['berry'])
    && !L.haveMatch('Brown rice', ['chicken']) && !L.haveMatch('Sweet potatoes', ['tomatoes']), 'what-I-have matching');
  const plan = { people: 2, dinner: ['td0', 'td1', 'td4'], prep: [], have: [] };
  const g = (f, name) => { const x = L.groceryList(f).find((y) => y.name === name); return x ? L.fmtAmt(x.qty, x.unit) : 'none'; };
  ok(g(plan, 'Chicken breast') === '8 oz' && g(Object.assign({}, plan, { people: 4 }), 'Chicken breast') === '16 oz (1 lb)' && g(plan, 'Brown rice') === '1 cup', 'dinners scale by people ÷ servings (2 of 4 = half)');
  const withPrep = Object.assign({}, plan, { prep: [{ id: 'tp1', portions: 5 }, { id: 'tp2', portions: 3 }] });
  ok(g(withPrep, 'Chicken breast') === '38 oz (2.4 lb)' && g(withPrep, 'Eggs') === '6' && g(withPrep, 'Broccoli') === '5 cups', 'prep scales by portions and adds to dinners: ' + g(withPrep, 'Chicken breast') + ', ' + g(withPrep, 'Eggs') + ', ' + g(withPrep, 'Broccoli'));
  ok(L.fmtAmt(0.2, 'oz') === '1 oz' && L.fmtAmt(2, 'box') === '2 boxes' && L.fmtAmt(1, 'bag') === '1 bag', 'tiny ounces show as 1 oz; box/bag wording');
  { const pj = { people: 2, dinner: [], prep: [], have: {} }; L.DINNER_BOOK.push({ id: 'j1', name: 'J1', serves: 1, ing: [['Pickles (jar)', 1, 'each', 'Canned & dry']] }, { id: 'j2', name: 'J2', serves: 1, ing: [['Pickles (jar)', 1, 'each', 'Canned & dry']] }); pj.dinner = ['j1', 'j2'];
    ok(L.groceryList(pj).find((x) => x.name === 'Pickles (jar)').qty === 1, 'a jar is counted once for the week'); L.DINNER_BOOK.splice(-2, 2); }
  ok(L.fmtAmt(0.5, 'cup') === '½ cup' && L.fmtAmt(2.6, 'cup') === '2¾ cups' && L.fmtAmt(1.5, 'can') === '2 cans' && L.fmtAmt(12, 'oz') === '12 oz' && L.fmtAmt(0, '') === 'check you have', 'amount wording');
  const hl = L.groceryList(Object.assign({}, plan, { have: { 'Chicken breast': '2026-10-01', 'Spinach': '2026-10-01' }, haveOk: { 'Spinach': true } }));
  ok(hl.find((x) => x.name === 'Spinach').have && hl.find((x) => x.name === 'Chicken breast').ask && !hl.find((x) => x.name === 'Brown rice').ask, 'confirmed = have; remembered but not confirmed = ask');
  ok(L.migrateFood({ week: '2026-11-30', people: 2, plan: { lunch: ['l1'], dinner: ['d1'] }, got: {} }).dinner === null && L.migrateFood({ dinner: ['gone'], prep: [] }).dinner === null, 'old or missing dinner ids are dropped');
  const T = new L.Component({}); T.state.food = L.freshFood(); T.state.tab = 'food'; T.state.fView = 'prep'; let v = T.renderVals().fv;
  const openAll = (sec) => { T.state.fGroups = {}; ['Chicken', 'Beef', 'Pork', 'Turkey', 'Seafood', 'Meatless'].forEach((g) => { T.state.fGroups[sec + ':' + g] = true; }); };
  const rowsOf = (vv) => vv.dir.flatMap((g) => g.rows);
  ok(v.isPrep && !v.hasPrep && v.canAdd && v.prepHead === 'Pick this week’s meal prep' && /^Week of /.test(v.kicker), 'Meal Prep starts with nothing picked');
  ok(v.dir.map((g) => g.name + ':' + g.count).join() === 'Chicken:1 recipe,Turkey:1 recipe,Meatless:1 recipe' && v.dir.every((g) => !g.open && g.rows.length === 0), 'cookbook grouped by meat, groups start closed: ' + v.dir.map((g) => g.name).join());
  ok(L.recipeGroup({ ing: [['Center-cut bacon', 4, 'slice', 'Meat & seafood'], ['Chicken breast', 12, 'oz', 'Meat & seafood']] }) === 'Chicken' && L.recipeGroup({ ing: [['Flank or lean steak', 16, 'oz', 'Meat & seafood']] }) === 'Beef'
    && L.recipeGroup({ ing: [['Pork loin', 64, 'oz', 'Meat & seafood']] }) === 'Pork' && L.recipeGroup({ ing: [['Turkey bacon', 2, 'slice', 'Meat & seafood']] }) === 'Turkey' && L.recipeGroup({ ing: [['Sushi-grade tuna', 16, 'oz', 'Meat & seafood']] }) === 'Seafood'
    && L.recipeGroup({ ing: [['Eggs', 12, 'each', 'Dairy & eggs']] }) === 'Meatless', 'main meat decides the group (most ounces)');
  v.dir[0].toggle(); v = T.renderVals().fv; ok(v.dir[0].open && v.dir[0].rows[0].name === 'Test prep bowls', 'tap a group to open it');
  const r0 = v.dir[0].rows[0]; r0.info(); v = T.renderVals().fv; const r0o = v.dir[0].rows[0];
  ok(r0o.open && r0o.ing.map((i) => i.name + ' ' + i.amt).join() === 'Chicken breast 30 oz (1.9 lb),Brown rice 1¼ cups,Broccoli 5 cups,Olive oil to taste' && /p\. 42/.test(r0o.how) && r0o.scaleTxt === 'Amounts for 5 portions (recipe makes 4)', 'tap a recipe: ingredients scaled to 5 portions of a 4-portion recipe (×1.25), and the page');
  r0o.toggleFav(); v = T.renderVals().fv; ok(v.dir[0].name === '★ Favorites' && v.dir[0].open && v.dir[0].rows[0].favIcon === '★' && T.state.food.fav.tp1, 'favorites get their own group on top');
  T.state.fSearch = 'egg'; v = T.renderVals().fv; ok(rowsOf(v).map((b) => b.name).join() === 'Test egg muffins' && v.dir.every((g) => g.open), 'search filters by name and opens the groups'); T.state.fSearch = 'zzz'; ok(T.renderVals().fv.dirEmpty, 'no matches message'); T.state.fSearch = '';
  openAll('p'); v = T.renderVals().fv; rowsOf(v).find((b) => b.name === 'Test egg muffins').add(); v = T.renderVals().fv;
  ok(T.state.food.prep.length === 1 && T.state.food.prep[0].id === 'tp2' && T.state.food.prep[0].portions === 5 && rowsOf(v).find((b) => b.name === 'Test egg muffins').picked && /covers your lunches/.test(v.prepHead), 'pick one recipe for the week, 5 portions');
  v.prep[0].more(); ok(T.state.food.prep[0].portions === 6 && T.renderVals().fv.prep[0].portions === '6 portions', 'change portions');
  rowsOf(T.renderVals().fv).find((b) => b.name === 'Test chili').add(); ok(T.state.food.prep.length === 1 && T.state.food.prep[0].id === 'tp3' && T.state.food.prep[0].portions === 6, 'picking another replaces it (keeps portions)');
  T.renderVals().fv.prep[0].remove(); ok(T.state.food.prep.length === 0, 'remove this week’s prep');
  rowsOf(T.renderVals().fv).find((b) => b.name === 'Test egg muffins').add();
  ok(L.migrateFood({ prep: [{ id: 'tp1', portions: 5 }, { id: 'tp2', portions: 3 }] }).prep.length === 1, 'older saves keep one prep');
  // remove recipes I won't use: they leave the groups (and this week's pick) and wait in a closed Hidden group
  { const ch = rowsOf(T.renderVals().fv).find((b) => b.name === 'Test chili'); ch.hide(); const vh = T.renderVals().fv;
    ok(!vh.dir.filter((g) => g.name !== 'Hidden').some((g) => g.rows.some((b) => b.name === 'Test chili')) && vh.dir[vh.dir.length - 1].name === 'Hidden' && vh.dir[vh.dir.length - 1].count === '1 recipe' && T.state.food.hidden.tp3, 'removed recipe moves to Hidden');
    T.state.fGroups['p:Hidden'] = true; const hb = T.renderVals().fv.dir.find((g) => g.name === 'Hidden').rows[0]; ok(hb.hidden && !hb.canAdd, 'hidden recipes can’t be picked');
    hb.unhide(); ok(!T.state.food.hidden.tp3 && !T.renderVals().fv.dir.some((g) => g.name === 'Hidden'), 'bring it back');
    const eg = rowsOf(T.renderVals().fv).find((b) => b.name === 'Test egg muffins'); ok(eg.picked, 'egg muffins picked'); eg.hide(); ok(T.state.food.prep.length === 0, 'removing this week’s pick also unpicks it'); T.renderVals().fv.dir.find((g) => g.name === 'Hidden').rows[0].unhide(); rowsOf(T.renderVals().fv).find((b) => b.name === 'Test egg muffins').add(); }
  // dinners: pick from the list (up to 7), suggestions that share ingredients with the picks
  T.state.fView = 'dinners'; openAll('d'); v = T.renderVals().fv;
  ok(v.noDin && !v.hasSuggest && v.dinHead === '0 of 7 dinners picked' && rowsOf(v).length === 14, 'dinner list shows all 14 test dinners, nothing picked');
  v.more(); rowsOf(T.renderVals().fv).find((b) => b.name === 'Chicken A').add(); v = T.renderVals().fv;
  ok(T.state.food.people === 2 && T.state.food.dinner.join() === 'td0' && v.picked[0].name === 'Chicken A' && v.dinHead === '1 of 7 dinners picked', 'add a dinner');
  ok(v.hasSuggest && v.suggest.length === 5 && /^Chicken [BC]|^Salmon/.test(v.suggest[0].name) && (/^Shares [23]: /.test(v.suggest[0].sub) || (v.suggest[0].hasUses && /^Also shares: /.test(v.suggest[0].sub))), 'suggestions share ingredients with the pick: ' + v.suggest.map((o) => o.name + ' (' + o.sub + ')').slice(0, 2).join('; '));
  { const top = v.suggest[0].name; const id = L.DINNER_BOOK.find((m) => m.name === top).id; T.hideRecipe(id, true); ok(!T.renderVals().fv.suggest.some((o) => o.name === top), 'hidden dinners aren’t suggested'); T.hideRecipe(id, false); v = T.renderVals().fv; }
  v.suggest[0].add(); ok(T.state.food.dinner.length === 2, 'add a suggestion');
  const pool = L.DINNER_BOOK.map((m) => m.id).filter((id) => T.state.food.dinner.indexOf(id) < 0); pool.slice(0, 6).forEach((id) => T.toggleDinner(id));
  v = T.renderVals().fv; ok(T.state.food.dinner.length === 7 && rowsOf(v).filter((b) => b.notPicked).every((b) => b.full && !b.canAdd) && v.suggest.every((o) => o.full), 'no more than 7 dinners');
  v.picked[6].remove(); ok(T.state.food.dinner.length === 6, 'remove a dinner');
  { const d0x = rowsOf(T.renderVals().fv).find((b) => b.name === 'Chicken A'); d0x.info(); const d1 = rowsOf(T.renderVals().fv).find((b) => b.name === 'Chicken A');
    ok(d1.scaleTxt === 'Amounts for 2 people (recipe serves 4)' && d1.ing[0].name === 'Chicken breast' && d1.ing[0].amt === '4 oz', 'dinner ingredients scaled to people ÷ serves (8 oz × 2/4 = 4 oz)'); }
  const d0 = rowsOf(T.renderVals().fv).find((b) => b.name === 'Chicken A'); ok(d0.sub === '4.8★ · makes 4' && d0.picked && d0.pickedLabel === '✓ Added', 'dinner row: page, rating, servings');
  T.state.food.have = { Eggs: '2026-10-20' }; T.state.food.haveOk = {};
  // grocery list: remembered Eggs (from the prep) asks first; "I have it" / "Still have" / "Need it" / Undo
  T.state.fView = 'list'; v = T.renderVals().fv;
  ok(v.hasAsk && v.ask[0].name === 'Eggs' && /^You had this on Oct 20 · need \d+$/.test(v.ask[0].sub) && !v.aisles.some((a) => a.items.some((i) => i.name === 'Eggs')), 'remembered item asks "Still have these?": ' + v.ask[0].sub);
  const n0 = +v.listHead.split(' ')[0]; v.ask[0].yes(); v = T.renderVals().fv;
  ok(!v.hasAsk && v.haveRows[0].name === 'Eggs' && +v.listHead.split(' ')[0] === n0 && T.state.food.have.Eggs === L.getToday(), 'Still have: moves to You already have, date refreshed');
  const it = v.aisles.flatMap((a) => a.items).find((i) => i.canHave); const nm = it.name; it.haveIt(); v = T.renderVals().fv;
  ok(v.haveRows.some((h) => h.name === nm) && +v.listHead.split(' ')[0] === n0 - 1 && T.state.food.have[nm] === L.getToday() && / · 2 you have$/.test(v.listHead), '"I have it" takes it off the list and remembers it: ' + v.listHead);
  v.haveRows.find((h) => h.name === nm).undo(); v = T.renderVals().fv; ok(!v.haveRows.some((h) => h.name === nm) && !T.state.food.have[nm] && +v.listHead.split(' ')[0] === n0, 'Undo puts it back and forgets it');
  ok(!v.aisles.flatMap((a) => a.items).some((i) => i.name === 'Olive oil' && i.canHave), 'pantry staples have no I-have-it button');
  v.aisles[0].items[0].toggle(); ok(/ · 1 in the cart · 1 you have$/.test(T.renderVals().fv.listHead), 'list header: ' + T.renderVals().fv.listHead);
  T.toggleDinner(T.state.food.dinner[0]); v = T.renderVals().fv;
  ok(Object.keys(T.state.food.got).length === 0 && v.ask.some((q) => q.name === 'Eggs') && !v.haveRows.length, 'changing the dinners clears the cart and asks again about remembered items');
  v.ask.find((q) => q.name === 'Eggs').no(); v = T.renderVals().fv; ok(!T.state.food.have.Eggs && v.aisles.some((a) => a.items.some((i) => i.name === 'Eggs')), 'Need it: back on the list and forgotten');
  T.addPrep('tp3'); ok(Object.keys(T.state.food.got).length === 0, 'changing the plan resets the checks');
  ok(L.migrateFood({ dinner: null, prep: [], have: ['chicken'] }).have && !Array.isArray(L.migrateFood({ dinner: null, prep: [], have: ['chicken'] }).have), 'old typed Have list is dropped');
  L.PREP_BOOK.length = 0; L.DINNER_BOOK.length = 0; saved.forEach((r) => L.PREP_BOOK.push(r)); savedD.forEach((r) => L.DINNER_BOOK.push(r));
}
// Layout: 4 tabs, check-in from Summary, Notes inside Planner; Finish Workout logs to History with everything done that day.
{
  const T = new L.Component({}); T.state.notes = L.defaultNotes(); T.state.tasks = []; T.state.work = []; T.state.nextId = 1; T.state.workout = null; T.state.wlog = []; T.state.lifts = {}; T.state.days = {};
  T.state.tab = 'summary'; let v = T.renderVals();
  ok(Object.keys(v.tabc).join() === 'summary,planner,workout,food,budget,history', 'six tabs: Summary, Planner, Workout, Food, Budget, History');
  ok(v.sci.label === 'Start Today’s Check-in' && v.sci.todo, 'Summary has the check-in button'); v.sci.go(); ok(T.state.tab === 'input' && T.state.inp.phase === 'q', 'it opens the swipe cards');
  T.back(); ok(T.state.tab === 'summary', 'Back returns to Summary');
  T.go('notes'); ok(T.state.tab === 'planner' && T.state.pMode === 'notes' && T.renderVals().pm.isNotes && !T.renderVals().pm.tools && T.renderVals().pm.kicker === 'Lists to keep', 'Notes is a section of Planner');
  v = T.renderVals(); v.pm.toWork(); ok(T.renderVals().pm.isWork && T.renderVals().pm.workStr === 'true' && T.renderVals().pm.notesStr === 'false', 'Planner switches Personal / Work / Notes'); T.renderVals().pm.toNotes();
  T.renderVals().nt.sections[2].open(); T.state.nDraft.text = 'Eggs'; T.addNoteItem(); T.state.nDraft.text = 'Milk'; T.addNoteItem();
  T.renderVals().nt.open[1].toggle(); ok(T.state.notes.items[0].added === L.getToday() && T.state.notes.items[1].doneOn === L.getToday(), 'notes stamped when added and checked off');
  T.addTask('Walk', L.getToday(), null, 'physical'); T.state.tasks[0].done = true; T.state.work = [{ id: 1, text: 'Send report', date: L.getToday(), done: true }];
  T.state.tab = 'workout'; T.renderVals().wv.generate(); let wv = T.renderVals().wv;
  ok(wv.finLabel === 'Finish Workout', 'Finish Workout button'); wv.finish(); ok(T.state.wlog.length === 0 && /Check off/.test(T.state.wMsg), 'nothing checked off: nothing logged');
  const nm = T.state.workout.items[5].name; T.state.lifts = { [nm]: [{ date: L.addDays(L.getToday(), -7), w: 100 }] };
  wv.blocks[0].rows[0].toggle(); T.renderVals().wv.blocks[1].rows[0].toggle(); T.renderVals().wv.blocks[1].rows[0].onLift({ target: { value: '110' } });
  T.renderVals().wv.finish(); ok(T.state.wlog.length === 1 && T.state.wlog[0].items.length === 2 && T.state.wlog[0].items[1].w === 110 && T.state.wlog[0].date === L.getToday() && /logged/.test(T.state.wMsg), 'Finish logs the checked-off exercises with weights');
  ok(T.renderVals().wv.finLabel === 'Update Logged Workout', 'button now updates'); T.renderVals().wv.blocks[2].rows[0].toggle(); T.renderVals().wv.finish();
  ok(T.state.wlog.length === 1 && T.state.wlog[0].items.length === 3 && /Updated/.test(T.state.wMsg), 'finishing again updates the same entry');
  T.renderVals().wv.generate(); T.renderVals().wv.blocks[0].rows[0].toggle(); T.renderVals().wv.finish(); ok(T.state.wlog.length === 2, 'a second workout the same day is its own entry');
  T.state.wlog.push({ wid: 9, date: L.addDays(L.getToday(), -8), area: 'Back', mins: 50, of: 11, items: [] });
  ok(T.renderVals().wv.week === 'Back 2 · Chest 0 · Legs 0 · Arms 0 · Cardio 0', 'this week tally counts logged workouts per area (Mon–Sun): ' + T.renderVals().wv.week); T.state.wlog.pop();
  T.state.tab = 'history'; T.state.hMode = 'personal'; T.state.sel = L.getToday(); const sh = T.renderVals().sheet;
  const titles = sh.more.map((m) => m.title);
  ok(sh.tasks.length === 1 && titles[0] === 'Work to-dos' && titles.filter((t) => / workout$|^Cardio day$/.test(t)).length === 2 && titles[titles.length - 1] === 'Notes', 'History day lists to-dos, work to-dos, workouts and notes: ' + titles.join(' | '));
  const wk = sh.more[1]; ok(/^≈ \d+ min · 3 of 11 done$/.test(wk.count) && wk.rows[1].sub.endsWith('· 110 lb (▲ 10 lb)'), 'logged workout shows exercises, weight and change');
  const notesSec = sh.more[sh.more.length - 1]; ok(notesSec.rows.map((r) => r.text + ':' + r.sub).join() === 'Eggs:Added to General,Milk:Added to General,Milk:Checked off in General', 'notes activity for that day');
  T.state.hMode = 'work'; ok(T.renderVals().sheet.more[0].title === 'To-dos', 'in Work mode the personal list shows as the extra');
  T.state.sel = L.addDays(L.getToday(), -3); ok(!T.renderVals().sheet.hasMore, 'quiet day has nothing extra');
}
// Carry-over: unfinished one-time to-dos move to today; done ones stay put.
{
  const out = L.carryOver([{ id: 1, date: '2026-10-30', done: false, mark: 'not', carried: '' }, { id: 2, date: '2026-10-30', done: true }, { id: 3, date: null, week: '2026-10-26', done: false }], '2026-11-02');
  ok(out[0].date === '2026-11-02' && out[0].carried === 'Oct 30' && out[0].mark === null, 'unfinished to-do carried with a note');
  ok(out[1].date === '2026-10-30' && out[2].date === null, 'done and anytime-this-week to-dos stay');
  ok(L.carryOver(out, '2026-11-03')[0].carried === 'Oct 30', 'keeps the original day when carried again');
}
// Repeating to-dos.
{
  const sr = (type, days) => ({ id: 1, kind: 'personal', text: 'x', pillar: 'physical', rule: { type, days }, start: '2026-11-03', end: null, marks: {} });
  // Nov 3 2026 is a Tuesday.
  ok(L.repeatsOn(sr('weekly', [1]), '2026-11-03') && L.repeatsOn(sr('weekly', [1]), '2026-11-10') && !L.repeatsOn(sr('weekly', [1]), '2026-11-04'), 'weekly on Tuesday');
  ok(!L.repeatsOn(sr('weekly', [1]), '2026-10-27'), 'nothing before the start date');
  ok(L.repeatsOn(sr('weekdays', []), '2026-11-06') && !L.repeatsOn(sr('weekdays', []), '2026-11-07'), 'weekdays skip Saturday');
  ok(L.repeatsOn(sr('daily', []), '2026-11-07'), 'daily');
  ok(L.repeatLabel({ type: 'weekly', days: [3, 1] }) === 'Every Tue, Thu' && L.repeatLabel({ type: 'weekdays', days: [] }) === 'Every weekday', 'repeat labels');

  const T = new L.Component({}); T.state.tasks = []; T.state.series = []; T.state.seriesNextId = 1; T.state.work = [];
  T.state.pView = 'day'; T.state.pDate = '2026-11-03'; T.openAdd('personal');
  T.patchAdd({ text: 'Leg day', pillar: 'physical' }); T.renderVals().ad.reps[3].pick();
  ok(T.state.add.rep === 'weekly' && T.state.add.wdays.join() === '2026-11-03', 'weekly starts with the chosen day');
  T.submitAdd();
  ok(T.state.series.length === 1 && T.state.series[0].rule.days.join() === '1' && T.state.series[0].start === '2026-11-03', 'repeating to-do saved');
  const occ = T.tasksForDay('2026-11-10', true); ok(occ.length === 1 && occ[0].text === 'Leg day' && occ[0].rec === 'Every Tue', 'shows up next Tuesday');
  ok(T.tasksForDay('2026-11-11', true).length === 0, 'not on Wednesday');
  T.setMark(occ[0], 'done'); ok(T.tasksForDay('2026-11-10', true)[0].done && !T.tasksForDay('2026-11-17', true)[0].done, 'each week ticked separately');
  T.delTask(T.tasksForDay('2026-11-17', true)[0]); T.skipOne();
  ok(T.tasksForDay('2026-11-17', true).length === 0 && T.tasksForDay('2026-11-24', true).length === 1, 'skip just one day');
  T.delTask(T.tasksForDay('2026-11-24', true)[0]); T.stopSeries();
  ok(T.tasksForDay('2026-11-24', true).length === 0 && T.tasksForDay('2026-12-01', true).length === 0 && T.tasksForDay('2026-11-10', true)[0].done, 'stop repeating keeps past ticks');
  // Work repeats on weekdays and never shows in personal lists.
  T.state.wDate = '2026-11-03'; T.openAdd('work'); T.patchAdd({ text: 'Check pipeline' }); T.renderVals().ad.reps[2].pick(); T.submitAdd();
  ok(T.workForDay('2026-11-06').length === 1 && T.workForDay('2026-11-07').length === 0 && T.tasksForDay('2026-11-06', true).length === 0, 'work repeats stay on the Work tab');
  T.openAdd('personal'); T.patchAdd({ text: 'No pillar' }); T.submitAdd(); ok(T.state.series.length === 2 && T.state.add.open, 'personal repeat still needs a pillar');
}
// Latest day vs. the check-in before it: overall and pillars up / down / same, then which factors were better or worse.
{
  const vd = v.vdb; const ks = Object.keys(C.state.days).sort(); const e = C.state.days[ks[ks.length - 1]], pe = C.state.days[ks[ks.length - 2]];
  const a = L.scoreDay(e, 'score'), x = L.scoreDay(pe, 'score');
  ok(vd.show && vd.rows[0].b.pct === Math.round(a.overall) + '%' && ((vd.title === 'Yesterday vs. Day Before' && vd.rows[0].exp === 'Day before ' + Math.round(x.overall) + '%') || (vd.title === 'Today vs. Yesterday' && vd.rows[0].exp === 'Yesterday ' + Math.round(x.overall) + '%')), 'vs day before: overall shown (' + vd.title + ', ' + vd.rows[0].exp + ')');
  const dd = Math.round(a.overall) - Math.round(x.overall);
  ok(vd.rows[0].d.txt === (dd > 0 ? '▲ Up' : dd < 0 ? '▼ Down' : 'Same'), 'vs day before: up/down word from shown %');
  ok(vd.lines.every((l) => !/\d/.test(l.txt)) && vd.rows.length === 4 && vd.lines.length >= 1, 'pillars and factor lines, no numbers');
  const T = new L.Component({}); T.state.days = { [L.getToday()]: Object.assign({}, e, { date: L.getToday() }) };
  ok(!T.renderVals().vdb.show, 'hidden on the very first check-in');
  const T2 = new L.Component({}); const k1 = L.getToday(), k0 = L.addDays(k1, -3); T2.state.days = { [k1]: Object.assign({}, e, { date: k1 }), [k0]: Object.assign({}, pe, { date: k0 }) };
  ok(T2.renderVals().vdb.title === 'Today vs. ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+k0.slice(5, 7) - 1] + ' ' + +k0.slice(8), 'a gap uses the earlier date: ' + T2.renderVals().vdb.title);
}
// History calendar: checked-in days use their grade color; days without a check-in are blank.
{
  C.state.month = { y: 2026, m: 9 }; const cells = C.renderVals().cal.cells.filter((c) => c.real);
  const d20 = cells[19]; const ov = L.scoreDay(C.state.days['2026-10-20'], 'score').overall;
  ok(d20.style.indexOf('background: rgb(' + L.rgbOf(ov).join(',') + ')') === 0, 'logged day colored by score');
  ok(/^background: transparent/.test(cells[16].style), 'missed day left blank');
}

// Week keys run Monday-Sunday.
ok(L.weekKey('2026-11-08') === '2026-11-02' && L.weekKey('2026-11-09') === '2026-11-09', 'weeks start Monday');

// Settings: weights must total 100; past days keep old weights.
const today = L.getToday();
C.state.tab = 'settings'; C.state.set = C.freshDraft();
C.renderVals().st.weights[0].inc(); C.renderVals().st.save();
ok(/must add up/.test(C.state.msg), 'save blocked when weights != 100');
C.renderVals().st.weights[2].dec(); C.renderVals().st.save();
ok(L.wFor(today).physical === 45 && L.wFor(L.addDays(today, -1)).physical === 40, 'new weights from today only');

// CSV export.
const csv = C.buildCsv().split('\n');
ok(csv[0].split(',').length === 5 + 15 * 3 + 3, 'CSV columns (past journal entries still exported)');
ok(csv.length === Object.keys(C.state.days).length + 1, 'CSV one row per day');

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
