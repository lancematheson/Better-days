
function localToday() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
let TODAY = localToday();
// Saved app data lives on the phone (localStorage). Nothing is sent anywhere.
const STORE_KEY = 'dayscore.v1';
const APP_VERSION = 'dev'; // the build replaces this with the build date and a short code
function loadStore() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; } }
const SAVED = loadStore();
let START = (SAVED && SAVED.start) || TODAY;
const FACTORS = [
  { id: 'sleep', name: 'Sleep', p: 'physical', lo: 'barely slept or very poor sleep', hi: 'full, restful night', mid: 'some sleep, not fully rested' },
  { id: 'exercise', name: 'Exercise', p: 'physical', lo: 'sedentary all day', hi: 'planned workout or very active', mid: 'some movement or a light workout' },
  { id: 'nutrition', name: 'Nutrition', p: 'physical', lo: 'mostly junk or skipped meals', hi: 'balanced, on-plan eating', mid: 'a mix of good and not-so-good' },
  { id: 'hydration', name: 'Hydration', p: 'physical', lo: 'barely drank water', hi: 'hit your water goal', mid: 'some water, short of your goal' },
  { id: 'energy', name: 'Health', p: 'physical', lo: 'sick, in pain or exhausted', hi: 'felt strong and energized', mid: 'fine, a bit tired' },
  { id: 'mood', name: 'Mood', p: 'emotional', lo: 'low or down all day', hi: 'upbeat and positive', mid: 'neutral, some ups and downs' },
  { id: 'stress', name: 'Stress', p: 'emotional', lo: 'overwhelmed', hi: 'calm and in control', mid: 'some stress, but manageable' },
  { id: 'connection', name: 'Connection', p: 'emotional', lo: 'isolated, or conflict with people', hi: 'meaningful time with others', mid: 'some contact, nothing deep' },
  { id: 'purpose', name: 'Purpose', p: 'emotional', lo: 'felt wasted or aimless', hi: 'did what mattered to you', mid: 'got a few meaningful things done' },
  { id: 'rest', name: 'Mental Rest', p: 'emotional', lo: 'no downtime at all', hi: 'recharged with a hobby, quiet time or reflection', mid: 'a little downtime' },
  { id: 'spending', name: 'Spending', p: 'financial', lo: 'impulsive or well over plan', hi: 'stayed within plan', mid: 'a few small extras' },
  { id: 'saving', name: 'Money Goals', p: 'financial', lo: 'pulled from savings', hi: 'moved money toward goals', mid: 'held steady' },
  { id: 'earning', name: 'Career', p: 'financial', lo: 'unproductive or lost income', hi: 'strong work day or income progress', mid: 'an average work day' },
  { id: 'obligations', name: 'Obligations', p: 'financial', lo: 'missed a bill or added debt', hi: 'everything on track or paid down', mid: 'nothing missed, no progress' },
  { id: 'awareness', name: 'Awareness', p: 'financial', lo: 'no idea where money stands', hi: 'checked accounts, tracked or planned', mid: 'a quick look, no real check' }
];
const PILLARS = [
  { id: 'physical', name: 'Physical', w: 40 },
  { id: 'emotional', name: 'Emotional', w: 35 },
  { id: 'financial', name: 'Financial', w: 25 }
];
const FOCUS = (SAVED && SAVED.focus0) || ['sleep', 'mood', 'saving'];
const IW = { H: 3, M: 2, L: 1 };
const INAME = { H: 'High', M: 'Medium', L: 'Low' };
const DEF_IMP = { sleep: 'H', exercise: 'H', nutrition: 'M', hydration: 'L', energy: 'M', mood: 'H', stress: 'H', connection: 'M', purpose: 'M', rest: 'L', spending: 'H', saving: 'M', earning: 'H', obligations: 'M', awareness: 'L' };
const BASE = { sleep: 6.0, exercise: 6.2, nutrition: 6.0, hydration: 7.0, energy: 6.6, mood: 6.9, stress: 5.9, connection: 6.7, purpose: 6.9, rest: 5.7, spending: 7.0, saving: 6.2, earning: 7.4, obligations: 8.4, awareness: 5.9 };
// Built-in tip library (about 10 per factor), written in plain words from each source's main ideas.
// Existing tips keep their position so saved progress lines up. Tips rotate forever: once every tip for a
// factor has been shown, a new shuffled round starts (never the same tip twice in a row).
const SRC = {
  hub: { author: 'Andrew Huberman', work: 'Huberman Lab', url: 'https://www.hubermanlab.com' },
  walker: { author: 'Matthew Walker', work: 'Why We Sleep', url: 'https://www.sleepdiplomat.com' },
  attia: { author: 'Peter Attia', work: 'Outlive', url: 'https://peterattiamd.com' },
  pollan: { author: 'Michael Pollan', work: 'Food Rules', url: 'https://michaelpollan.com' },
  mayo: { author: 'Mayo Clinic', work: 'Water: How much should you drink?', url: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/water/art-20044256' },
  burns: { author: 'David D. Burns', work: 'Feeling Good', url: 'https://feelinggood.com' },
  neff: { author: 'Kristin Neff', work: 'Self-Compassion', url: 'https://self-compassion.org' },
  seligman: { author: 'Martin Seligman', work: 'Flourish', url: 'https://www.authentichappiness.sas.upenn.edu' },
  nag: { author: 'Emily & Amelia Nagoski', work: 'Burnout', url: 'https://www.emilynagoski.com' },
  mcg: { author: 'Kelly McGonigal', work: 'The Upside of Stress', url: 'https://kellymcgonigal.com' },
  wal: { author: 'Robert Waldinger & Marc Schulz', work: 'The Good Life', url: 'https://www.lifespanresearch.org' },
  frankl: { author: 'Viktor Frankl', work: 'Man’s Search for Meaning', url: 'https://www.viktorfrankl.org' },
  pang: { author: 'Alex Soojung-Kim Pang', work: 'Rest', url: 'https://www.hachettebookgroup.com/titles/alex-soojung-kim-pang/rest/9781541604834/' },
  newport: { author: 'Cal Newport', work: 'Digital Minimalism', url: 'https://calnewport.com' },
  deepwork: { author: 'Cal Newport', work: 'Deep Work', url: 'https://calnewport.com' },
  sethi: { author: 'Ramit Sethi', work: 'I Will Teach You to Be Rich', url: 'https://www.iwillteachyoutoberich.com' },
  collins: { author: 'JL Collins', work: 'The Simple Path to Wealth', url: 'https://jlcollinsnh.com' },
  ramsey: { author: 'Dave Ramsey', work: 'The Total Money Makeover', url: 'https://www.ramseysolutions.com' },
  housel: { author: 'Morgan Housel', work: 'The Psychology of Money', url: 'https://collabfund.com/blog/' },
  robin: { author: 'Vicki Robin & Joe Dominguez', work: 'Your Money or Your Life', url: 'https://www.yourmoneyoryourlife.com' }
};
const RAW = {
  sleep: [['hub', 'Get outside for morning sunlight soon after waking to help set your sleep schedule.'], ['hub', 'Keep lights dim in the late evening and avoid bright overhead light before bed.'], ['hub', 'Keep your bedroom cool and dark. A slight drop in body temperature helps you fall asleep.'],
    ['walker', 'Go to bed and wake up at the same time every day, weekends included.'],
    ['walker', 'Cut off caffeine by early afternoon. It stays in your system for many hours.'],
    ['walker', 'Skip the nightcap. Alcohol may help you nod off, but it breaks up your sleep later in the night.'],
    ['walker', 'If you can’t fall asleep after about 20 minutes, get up and do something calm in dim light until you feel sleepy.'],
    ['walker', 'Give yourself a full 8-hour window in bed so you can actually get 7 to 9 hours of sleep.'],
    ['walker', 'Take a warm bath or shower before bed. Your body cools down quickly afterward, which helps you fall asleep.'],
    ['hub', 'Look at the late-afternoon or evening sun for a few minutes. It helps your body clock know when the day is ending.']],
  exercise: [['hub', 'Build a weekly routine that mixes resistance training with cardio, and put each session on your calendar.'], ['hub', 'Include steady cardio where you can still hold a conversation, several times a week.'],
    ['hub', 'Try a simple weekly plan: one long endurance session, one hard interval session, and strength days for legs and for upper body.'],
    ['hub', 'You don’t have to lift to total failure. Stopping a rep or two short still builds strength.'],
    ['hub', 'Take a 10 to 15 minute walk after meals. It helps keep blood sugar steady.'],
    ['attia', 'Aim for about three hours a week of easy “zone 2” cardio, where you can talk but would rather not sing.'],
    ['attia', 'Once a week, do hard intervals, like four 4-minute pushes with 4 easy minutes between, to raise your top-end fitness.'],
    ['attia', 'Train for the life you want at 80: carrying groceries, getting up off the floor, playing with grandkids.'],
    ['attia', 'Work on grip strength with carries and dead hangs. Grip is a strong signal of overall health as you age.'],
    ['attia', 'Practice balance and stability, like standing on one leg, to protect yourself from falls later in life.']],
  nutrition: [['hub', 'Build most meals around minimally processed foods.'],
    ['pollan', 'Eat food. Not too much. Mostly plants.'],
    ['pollan', 'Skip food products with more than five ingredients, or ingredients you can’t pronounce.'],
    ['pollan', 'Don’t eat anything your great-grandmother wouldn’t recognize as food.'],
    ['pollan', 'Shop the edges of the grocery store, where the fresh food usually is.'],
    ['pollan', 'Eat meals at a table, not at your desk or in the car.'],
    ['pollan', 'Stop eating when you’re satisfied, not when you’re full.'],
    ['pollan', 'Cook more of your own meals. Home cooking is usually healthier than anything ready-made.'],
    ['attia', 'Get enough protein, and spread it across your meals with a solid serving at each.'],
    ['attia', 'There are three ways to eat less: eat less overall, cut out certain foods, or shorten your eating window. Pick the one you can stick with.']],
  hydration: [['hub', 'Spread water through the day instead of all at once, and add electrolytes when you sweat a lot.'], ['hub', 'Start the day with water, before your first coffee.'],
    ['hub', 'For the first 10 hours after waking, aim for about 8 ounces of water every hour.'],
    ['hub', 'Drink extra during exercise. A few gulps every 15 to 20 minutes is a good rough guide.'],
    ['hub', 'Taper off drinks in the last couple of hours before bed so you aren’t up at night.'],
    ['mayo', 'Pale yellow urine is a simple sign you’re drinking enough. Dark yellow means drink more.'],
    ['mayo', 'Drink a glass of water with each meal and between meals.'],
    ['mayo', 'Drink more on hot days, when you exercise, or when you’re sick with a fever.'],
    ['mayo', 'Food counts too. Fruits and vegetables like watermelon, cucumber and spinach are mostly water.'],
    ['mayo', 'Choose water over sugary drinks. It hydrates you without the extra calories.']],
  energy: [['hub', 'Get light and movement early in the day, and wait 90 to 120 minutes after waking before your first caffeine.'], ['hub', 'Try a short non-sleep deep rest (NSDR) session or a brief nap in the afternoon to restore energy.'],
    ['hub', 'Stop caffeine 8 to 10 hours before bed so it doesn’t steal tonight’s sleep and tomorrow’s energy.'],
    ['hub', 'A brief cold shower can raise your alertness for hours afterward.'],
    ['hub', 'Breathing changes your energy. Slow breaths calm you down; a minute of faster, deeper breaths wakes you up.'],
    ['hub', 'When you need to focus, keep daytime meals lighter. Big, heavy meals tend to make you sleepy.'],
    ['walker', 'Most energy problems trace back to sleep. Protect your sleep before reaching for more caffeine.'],
    ['walker', 'A short early-afternoon nap of 20 to 30 minutes can restore alertness. Keep it short and not too late.'],
    ['attia', 'Break up long stretches of sitting with a few minutes of walking or movement every hour.'],
    ['pang', 'Do your hardest work when you feel sharpest, often in the morning, and save easier tasks for your afternoon slump.']],
  mood: [['burns', 'Write down the thought that is bringing you down, spot the distortion in it (like all-or-nothing thinking), and rewrite it more accurately.'], ['neff', 'Talk to yourself the way you would talk to a good friend who is struggling.'],
    ['burns', 'Ask yourself, “What would I tell a friend who had this thought?” Then say that to yourself.'],
    ['burns', 'Watch for “should” statements. Swap “I should have…” for “It would have been nice if…, and here’s what I’ll try next.”'],
    ['burns', 'Do one small, doable thing now. Action often comes before motivation, not after.'],
    ['burns', 'Predict how much you’ll enjoy something from 0 to 100, do it, then rate it again. It’s often better than you expected.'],
    ['neff', 'When things are hard, put a hand on your chest and tell yourself: this is hard, everyone struggles, may I be kind to myself.'],
    ['neff', 'Remember you’re not alone. Mistakes and bad days are part of being human, not proof something is wrong with you.'],
    ['seligman', 'Each night, write down three things that went well today and why they happened.'],
    ['seligman', 'Write a thank-you letter to someone who made a difference in your life, and read it to them if you can.']],
  stress: [['nag', 'When stress builds up, finish the stress cycle with physical activity, even a short walk.'], ['mcg', 'Try seeing stress as your body getting ready to meet a challenge. That view can change how stress affects you.'], ['nag', 'Other ways to finish the stress cycle: slow deep breaths, a real laugh, a long hug or a good cry.'],
    ['nag', 'Your stress and its cause are different things. Even after a problem is solved, your body may still need to let the stress out.'],
    ['nag', 'Do something creative, like drawing, music or writing, to help your body release stress.'],
    ['nag', 'A 20-second hug with someone you trust can tell your body you’re safe.'],
    ['mcg', 'Notice the stress and remind yourself it shows up because you care about something. Then use the energy it gives you.'],
    ['mcg', 'Stress can push you to connect. Reaching out to help someone else can ease your own stress.'],
    ['mcg', 'Before a stressful moment, remind yourself that a racing heart is your body getting ready to perform.'],
    ['hub', 'Try a “physiological sigh”: two inhales through the nose, then a long, slow exhale through the mouth. One to three can calm you quickly.']],
  connection: [['wal', 'Close relationships are among the strongest predictors of a happy, healthy life. Reach out to one person you care about today.'], ['wal', 'Relationships need regular upkeep, a kind of social fitness. Check in on one you have let slide.'],
    ['wal', 'Ask someone a question you’ve never asked them before. Curiosity deepens relationships.'],
    ['wal', 'Swap one scrolling session for a phone call or coffee with a friend.'],
    ['wal', 'The quality of your relationships matters more than the number. Invest in the few that matter most.'],
    ['wal', 'Loneliness affects your health, not just your mood. Treat time with people as part of staying healthy.'],
    ['wal', 'Keep up with people from different parts of your life: family, friends, coworkers and neighbors.'],
    ['wal', 'Give the people you’re with your full attention. Put the phone away during meals and conversations.'],
    ['wal', 'Don’t wait for a reason to reach out. A quick “thinking of you” text counts.'],
    ['newport', 'Choose real conversation over likes and comments. A phone call or face-to-face talk builds far more connection.']],
  purpose: [['frankl', 'Meaning can come from your work, from the people you love and from how you face hard things. Name one thing that gives today’s effort meaning.'], ['frankl', 'You cannot always choose what happens, but you can choose your attitude toward it.'],
    ['frankl', 'When something hard happens, ask “What is this asking of me?” instead of “Why me?”'],
    ['frankl', 'Meaning often comes from caring for someone or something beyond yourself.'],
    ['frankl', 'Don’t chase success directly. It tends to follow when you commit to something bigger than you.'],
    ['frankl', 'Live as if you were living for the second time and had gotten it wrong the first time. What would you do differently today?'],
    ['frankl', 'Small acts, like doing your work well or helping one person, can carry real meaning.'],
    ['seligman', 'Use one of your strengths in a new way today.'],
    ['seligman', 'A meaningful life comes from belonging to and serving something bigger than yourself.'],
    ['deepwork', 'Spend focused, undistracted time on work that matters to you. Deep work brings a real sense of meaning.']],
  rest: [['pang', 'Treat rest as a skill: take real breaks like walks or short naps, and protect time fully away from work.'], ['newport', 'Set aside time away from your phone and replace scrolling with a hobby you actually enjoy.'], ['pang', 'Active hobbies like sports or making things restore you more than passive downtime.'],
    ['pang', 'Stop work at a point where you know what comes next. It’s easier to switch off, and easier to start again tomorrow.'],
    ['pang', 'Take a walk. Walking is one of the best ways to rest your mind and let new ideas come.'],
    ['pang', 'Detach fully after work. No checking email in the evening.'],
    ['pang', 'A short nap is real rest, not laziness.'],
    ['newport', 'Spend some time alone with your thoughts, without a podcast or your phone.'],
    ['newport', 'Try a 30-day break from optional apps, then add back only the ones that truly help you.'],
    ['newport', 'Leave your phone at home for a short walk or errand.']],
  spending: [['sethi', 'Decide ahead of time what you love spending on, and cut back hard on everything else.'], ['robin', 'Before buying, ask whether it is worth the hours of your life you traded to earn the money.'],
    ['sethi', 'Split your money four ways: fixed costs, investing, savings, and guilt-free spending you can use however you like.'],
    ['sethi', 'Don’t sweat the latte. Focus on the big costs, like housing, cars and food.'],
    ['sethi', 'Cancel subscriptions you don’t use, and call to negotiate lower bills for your phone, internet and insurance.'],
    ['housel', 'Spending money to show people how much you have is the fastest way to have less.'],
    ['housel', 'No one is as impressed by your stuff as you are.'],
    ['robin', 'Ask whether each expense brought you fulfillment worth the life energy it cost.'],
    ['ramsey', 'Give every dollar a job before the month starts with a zero-based budget.'],
    ['ramsey', 'Use cash envelopes for categories where you tend to overspend, like eating out.']],
  saving: [['collins', 'Spend less than you earn, invest the difference in a low-cost index fund, and avoid debt.'], ['housel', 'Save even without a specific goal. Savings give you flexibility and options.'], ['sethi', 'Automate your savings so money moves before you can spend it.'],
    ['collins', 'Raise your savings rate a little at a time. The more you save, the sooner your money can support you.'],
    ['collins', 'Keep investing simple. A broad stock market index fund does the heavy lifting.'],
    ['collins', 'When the market drops, don’t sell. Stay the course.'],
    ['housel', 'Your savings rate matters more than your investment returns, and it’s the part you control.'],
    ['housel', 'Leave room for error. Keep more cash on hand than you think you need.'],
    ['ramsey', 'Build a full emergency fund of 3 to 6 months of expenses once your consumer debt is paid off.'],
    ['sethi', 'Open a separate savings account for each goal, like a trip or a car, and give it a name.']],
  earning: [['sethi', 'Focus on big wins, like negotiating your salary or growing your income, before trimming small expenses.'], ['robin', 'Figure out your real hourly wage once you subtract work costs like commuting and work clothes.'],
    ['sethi', 'Keep a list of your wins at work and bring it to your manager before review time to ask for a raise.'],
    ['sethi', 'Build a side income around a skill people already pay for.'],
    ['sethi', 'Always negotiate a job offer. A small raise now grows over your whole career.'],
    ['robin', 'Chart your monthly income and spending together so you can watch the gap between them grow.'],
    ['deepwork', 'Block out time for focused work with no email or messages. That’s where your most valuable work happens.'],
    ['deepwork', 'Plan your workday in blocks so every hour has a job.'],
    ['deepwork', 'End each workday with a short shutdown routine: review what’s left, plan tomorrow, then stop.'],
    ['housel', 'Being able to control your own time is the biggest payoff money gives. Work toward more control over your schedule.']],
  obligations: [['ramsey', 'List your debts from smallest to largest and pay off the smallest first (the debt snowball).'], ['ramsey', 'Start with a small starter emergency fund before attacking debt, so surprises do not go on a card.'],
    ['ramsey', 'Stop borrowing while you pay off debt.'],
    ['ramsey', 'Put extra money, like a raise or tax refund, toward the debt snowball.'],
    ['ramsey', 'When a debt is paid off, roll its payment into the next one so the snowball grows.'],
    ['ramsey', 'Make a written budget every month, and agree on it with your partner if you share money.'],
    ['sethi', 'Set up automatic payments so you never miss a due date.'],
    ['sethi', 'Call your credit card company and ask for a lower interest rate or to waive a late fee. It often works.'],
    ['sethi', 'Pay your credit card in full every month so you never pay interest.'],
    ['housel', 'Avoid any debt you couldn’t survive if things went wrong. Staying in the game matters most.']],
  awareness: [['robin', 'Track every dollar that comes in or goes out, so you know where your money really goes.'], ['housel', 'Wealth is what you do not see: the money you did not spend.'],
    ['robin', 'Add up what you’ve earned in your lifetime and compare it with what you have to show for it.'],
    ['robin', 'Once a month, total up your income and spending by category.'],
    ['robin', 'Find your “enough”: the point where spending more stops making you happier.'],
    ['sethi', 'Spend a few minutes each week checking your accounts. It keeps small problems from growing.'],
    ['sethi', 'Know your numbers: what you take home, your fixed costs, and what’s left over.'],
    ['sethi', 'Check your credit report and score once a year.'],
    ['ramsey', 'Check your budget each week so you catch problems before the month ends.'],
    ['collins', 'Know what your investments cost you in fees. Low fees leave more money for you.']]
};
const TIPLIB = {};
Object.keys(RAW).forEach(function (k) { TIPLIB[k] = RAW[k].map(function (r, i) { return Object.assign({ id: k + '-' + i, tip: r[1] }, SRC[r[0]]); }); });
// Order tips are shown in for a factor's round. Round 0 is library order; later rounds are shuffled
// (same shuffle every time) and never start with the tip that ended the round before.
const TIP_ORDERS = {};
function tipOrder(fid, round) {
  const key = fid + ':' + round; if (TIP_ORDERS[key]) return TIP_ORDERS[key];
  const n = (TIPLIB[fid] || []).length; const a = []; for (let i = 0; i < n; i++) a.push(i);
  if (round > 0 && n > 1) {
    let h = 7; for (let i = 0; i < fid.length; i++) h = (h * 31 + fid.charCodeAt(i)) | 0;
    const R = rng(h + round * 7919);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    const prev = tipOrder(fid, round - 1);
    if (a[0] === prev[n - 1]) { const t = a[0]; a[0] = a[1]; a[1] = t; }
  }
  TIP_ORDERS[key] = a; return a;
}
// Older saves stored which tips had been seen; those were shown in library order, so start just after them.
function tipPosFromSeen(seen) {
  const pos = {};
  Object.keys(TIPLIB).forEach(function (k) { let c = 0; TIPLIB[k].forEach(function (t) { if (seen && seen[t.id]) c++; }); if (c) pos[k] = c >= TIPLIB[k].length ? { r: 1, i: 0 } : { r: 0, i: c }; });
  return pos;
}
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WD1 = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const UP = '#30D158', DOWN = '#FF6961', NEU = '#98989F';

// Date math is called thousands of times per screen update (averages, charts, streaks), so answers are remembered.
const ADD_DAYS = new Map();
function addDays(k, n) { const key = k + '|' + n; let v = ADD_DAYS.get(key); if (v === undefined) { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); v = d.toISOString().slice(0, 10); if (ADD_DAYS.size > 50000) ADD_DAYS.clear(); ADD_DAYS.set(key, v); } return v; }
function fmt(k) { const d = new Date(k + 'T12:00:00Z'); return WD[d.getUTCDay()] + ', ' + MO[d.getUTCMonth()] + ' ' + d.getUTCDate(); }
function fmtShort(k) { const d = new Date(k + 'T12:00:00Z'); return MO[d.getUTCMonth()] + ' ' + d.getUTCDate(); }
function dayDiff(a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); }
function r1(x) { return Math.round(Math.max(0, Math.min(10, x)) * 10) / 10; }
function f1(v) { return v == null ? 'N/A' : Number(v).toFixed(1); }
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Settings history: past days keep the weights and Focus that applied at the time.
let WHIST = (SAVED && SAVED.whist) || [{ from: '2000-01-01', w: { physical: 40, emotional: 35, financial: 25 } }];
let FHIST = (SAVED && SAVED.fhist) || [{ from: '2000-01-01', list: FOCUS.slice() }];
// Saved names override the defaults, except old default names that were renamed in an update (Nov 2026).
const OLD_DEFAULT_NAMES = { energy: 'Body / Energy', saving: 'Saving', earning: 'Earning / Work' };
if (SAVED && SAVED.names) FACTORS.forEach(function (f) { const n = SAVED.names[f.id]; if (n && n !== OLD_DEFAULT_NAMES[f.id]) f.name = n; });
if (SAVED && SAVED.defImp) Object.keys(SAVED.defImp).forEach(function (k) { DEF_IMP[k] = SAVED.defImp[k]; });
function blankEntry(k) { const e = { date: k, score: {}, imp: {}, exp: {}, note: '', edited: '' }; FACTORS.forEach(function (f) { e.score[f.id] = null; e.exp[f.id] = null; e.imp[f.id] = DEF_IMP[f.id]; }); return e; }
function histFor(h, key) { let best = h[0]; h.forEach(function (x) { if (x.from <= key && x.from >= best.from) best = x; }); return best; }
function wFor(date) { return histFor(WHIST, date || '9999-12-31').w; }
function focusFor(date) { return histFor(FHIST, date ? weekKey(date) : '9999-12-31').list; }
// Points possible per factor: swipe check-ins (scale 9) top out at Good = 9; older typed days top out at 10.
function maxPts(e) { return (e && e.scale) || 10; }
// A factor's score in words for swipe days (Good / Okay / Bad), as a number for older typed days.
function scoreTxt(e, v) { return maxPts(e) === 9 && v != null ? answerLabel(v) : f1(v); }
function wt(e, f) { return IW[(e.imp && e.imp[f]) || 'M'] * (focusFor(e.date).indexOf(f) >= 0 ? 1.2 : 1); }
// A day's score is worked out once and remembered. Days are never edited in place (saving makes a new object), so the
// cache only has to be cleared when the dated weight / Focus history changes (bumpScores()).
let SCORE_CACHE = new WeakMap();
function bumpScores() { SCORE_CACHE = new WeakMap(); }
function scoreDay(e, which) {
  let c = SCORE_CACHE.get(e); if (!c) { c = {}; SCORE_CACHE.set(e, c); }
  if (c[which]) return c[which];
  const res = c[which] = { pillars: {}, overall: null };
  let tot = 0, tw = 0; const PW = wFor(e.date);
  PILLARS.forEach(function (p) {
    let s = 0, w = 0;
    FACTORS.forEach(function (f) {
      if (f.p !== p.id) return;
      const v = e[which] ? e[which][f.id] : null;
      if (v == null) return;
      const x = wt(e, f.id); s += v * x; w += x;
    });
    const pct = w ? s / (w * maxPts(e)) * 100 : null; // points earned ÷ points possible (all weights kept)
    res.pillars[p.id] = pct;
    if (pct != null) { tot += pct * PW[p.id]; tw += PW[p.id]; }
  });
  res.overall = tw ? tot / tw : null;
  return res;
}
function letter(p) { const q = Math.round(p); return q >= 90 ? 'A' : q >= 80 ? 'B' : q >= 70 ? 'C' : q >= 60 ? 'D' : 'F'; }
// Change between two shown values, computed from the rounded numbers so it always matches what is on screen.
function dR(a, b) { if (a == null || b == null) return null; return Math.round(b) - Math.round(a); }
function h2r(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
function mix(a, b, t) { const A = h2r(a), B = h2r(b); return A.map(function (v, i) { return Math.round(v + (B[i] - v) * t); }); }
// Grade colors: 50 and below full red, red to yellow 50-70, yellow 70-75, green appears from 75, full green 85+.
function rgbOf(p) {
  if (p <= 50) return h2r('#E0201B');
  if (p <= 70) return mix('#E0201B', '#FFD60A', (p - 50) / 20);
  if (p <= 75) return h2r('#FFD60A');
  if (p < 85) return mix('#FFD60A', '#1FA34A', (p - 75) / 10);
  return h2r('#1FA34A');
}
function weekKey(k) { const d = new Date(k + 'T12:00:00Z'); return addDays(k, -((d.getUTCDay() + 6) % 7)); }
function makeTasks() {
  const t = [
    { text: 'Long run, 6 miles', date: '2026-11-01', factor: 'exercise', done: true },
    { text: 'Meal prep for the week', date: '2026-11-01', factor: 'nutrition', done: true },
    { text: 'Move $200 to savings', date: '2026-11-01', factor: 'saving', done: false },
    { text: 'Gym: legs', date: '2026-11-02', factor: 'exercise', done: false, time: '06:00' },
    { text: 'Pay electric bill', date: '2026-11-02', factor: 'obligations', done: true },
    { text: 'Call Mom', date: '2026-11-02', factor: 'connection', done: false },
    { text: 'Lights out by 10:30 PM', date: '2026-11-02', factor: 'sleep', done: false },
    { text: 'Prep for team meeting', date: '2026-11-03', factor: 'earning', done: false },
    { text: 'Run 3 miles', date: '2026-11-03', factor: 'exercise', done: false },
    { text: 'Review this month’s budget', date: '2026-11-04', factor: 'awareness', done: false },
    { text: 'Read two chapters', week: '2026-11-02', factor: 'rest', done: false },
    { text: 'Book dentist appointment', week: '2026-11-02', factor: 'energy', done: false },
    { text: 'Plan weekend with friends', week: '2026-11-02', factor: 'connection', done: true }
  ];
  return t.map(function (x, i) {
    const o = { id: i + 1, text: x.text, date: x.date || null, week: x.week || null, factor: x.factor || '', time: x.time || '', done: x.done, mark: x.done ? 'done' : null, carried: '' };
    if (o.date && o.date < TODAY && !o.done) { o.carried = fmtShort(o.date); o.date = TODAY; }
    return migrateTask(o);
  });
}
function makeWork() {
  const t = [['Send Q4 proposal to Dana', 0, false], ['Follow up with Acme on renewal', 0, false], ['Update pipeline notes', 0, true], ['Prep slides for Thursday', 1, false], ['Call back Jordan', -1, false]];
  return carryOver(t.map(function (x, i) { return { id: i + 1, text: x[0], date: addDays(TODAY, x[1]), done: x[2], carried: '' }; }), TODAY);
}
function makeSeries() {
  return [
    { id: 1, kind: 'personal', text: 'Leg day', time: '17:30', pillar: 'physical', rule: { type: 'weekly', days: [1] }, start: '2026-10-01', end: null, marks: { '2026-10-27': 'done' } },
    { id: 2, kind: 'personal', text: 'Take vitamins', pillar: 'physical', rule: { type: 'daily', days: [] }, start: '2026-10-25', end: null, marks: {} },
    { id: 3, kind: 'work', text: 'Check pipeline', time: '09:00', pillar: '', rule: { type: 'weekdays', days: [] }, start: '2026-10-01', end: null, marks: {} }
  ];
}
const PCOL = { physical: '#64D2FF', emotional: '#FF6FAE', financial: '#BF5AF2' };
function pillarOfFactor(id) { const f = FACTORS.filter(function (x) { return x.id === id; })[0]; return f ? f.p : ''; }
function pillarName(id) { const p = PILLARS.filter(function (x) { return x.id === id; })[0]; return p ? p.name : ''; }
// To-dos used to link to a factor; now they belong to a pillar. Linked ones move to that factor's pillar.
function migrateTask(t) { if (t.pillar !== undefined) return t; return Object.assign({}, t, { pillar: pillarOfFactor(t.factor) }); }
// Repeating to-dos. rule: { type: 'daily' | 'weekdays' | 'weekly', days: [0-6, Monday = 0] }.
// Each day's copy is worked out from the rule; ticks are kept per date in series.marks.
function dow0(k) { return (new Date(k + 'T12:00:00Z').getUTCDay() + 6) % 7; }
const WDN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function repeatsOn(sr, k) {
  if (k < sr.start || (sr.end && k > sr.end) || (sr.marks && sr.marks[k] === 'skip')) return false;
  const d = dow0(k); const r = sr.rule;
  return r.type === 'daily' || (r.type === 'weekdays' && d < 5) || (r.type === 'weekly' && r.days.indexOf(d) >= 0);
}
// Optional start time on to-dos, stored as 'HH:MM' (24h); shown as '6:00 AM'.
function fmtTime(t) { if (!t) return ''; const p = t.split(':'); const h = +p[0]; return (h % 12 || 12) + ':' + p[1] + ' ' + (h < 12 ? 'AM' : 'PM'); }
// Timed to-dos first, in time order; untimed keep their order after them.
function byTime(list) { return list.map(function (t, i) { return [t, i]; }).sort(function (a, b) { const x = a[0].time || '', y = b[0].time || ''; if (x && y && x !== y) return x < y ? -1 : 1; if (x && !y) return -1; if (!x && y) return 1; return a[1] - b[1]; }).map(function (p) { return p[0]; }); }
function repeatLabel(r) {
  if (r.type === 'daily') return 'Every day';
  if (r.type === 'weekdays') return 'Every weekday';
  return 'Every ' + r.days.slice().sort().map(function (d) { return WDN[d]; }).join(', ');
}
// Unfinished one-off to-dos from earlier days move to today, noting where they came from.
// Repeating to-dos never carry over; a missed one just stays not done on its day.
function carryOver(list, today) {
  let changed = false;
  const out = list.map(function (t) {
    if (!t.date || t.date >= today || t.done) return t;
    changed = true; return Object.assign({}, t, { date: today, mark: null, carried: t.carried || fmtShort(t.date) });
  });
  return changed ? out : list;
}
// ---------- Scan: read a photo of a list on the phone and turn each line into a to-do ----------
// The text reader (Tesseract, in vendor/ocr/) runs on the phone; nothing is sent anywhere.
// parseScan is plain text-in, rows-out so it can be tested without a photo.
const MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const WDAYS = [['mon', 'monday'], ['tue', 'tues', 'tuesday'], ['wed', 'weds', 'wednesday'], ['thu', 'thur', 'thurs', 'thursday'], ['fri', 'friday'], ['sat', 'saturday'], ['sun', 'sunday']];
const WD_RE = WDAYS.map(function (w) { return w.slice().sort(function (a, b) { return b.length - a.length; }).join('|'); }).join('|');
const MON_RE = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const PILLAR_WORDS = {
  physical: ['gym', 'run', 'running', 'jog', 'walk', 'workout', 'work out', 'lift', 'legs', 'leg day', 'yoga', 'stretch', 'swim', 'bike', 'hike', 'sleep', 'nap', 'bed', 'doctor', 'dr', 'dentist', 'physio', 'meal', 'meal prep', 'cook', 'eat', 'groceries', 'grocery', 'water', 'vitamins', 'steps', 'exercise', 'training', 'haircut'],
  emotional: ['call', 'text', 'mom', 'dad', 'family', 'friend', 'friends', 'date', 'kids', 'wife', 'husband', 'journal', 'read', 'book', 'meditate', 'therapy', 'pray', 'church', 'birthday', 'gift', 'card', 'visit', 'dinner with', 'lunch with', 'coffee with', 'relax', 'hobby', 'movie', 'thank'],
  financial: ['pay', 'bill', 'bills', 'rent', 'mortgage', 'budget', 'bank', 'save', 'savings', 'invest', 'invoice', 'tax', 'taxes', 'insurance', 'credit', 'loan', 'debt', 'refund', 'money', 'transfer', 'deposit', 'paycheck', 'subscription', 'cancel', 'return', 'quote', 'estimate', '$']
};
function guessPillar(t) {
  const lt = ' ' + t.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ') + ' ';
  let best = '', bn = 0;
  Object.keys(PILLAR_WORDS).forEach(function (p) {
    let n = 0; PILLAR_WORDS[p].forEach(function (w) { if (w === '$' ? t.indexOf('$') >= 0 : lt.indexOf(' ' + w + ' ') >= 0) n++; });
    if (n > bn) { bn = n; best = p; }
  });
  return best;
}
function ymd(y, m, d) { const dt = new Date(Date.UTC(y, m, d)); if (dt.getUTCMonth() !== m) return null; return dt.toISOString().slice(0, 10); }
// A month/day with no year: this year, unless that was more than 60 days ago (then next year).
function withYear(today, m, d, y) {
  if (y) return ymd(y < 100 ? 2000 + y : y, m, d);
  const ty = +today.slice(0, 4); const k = ymd(ty, m, d); if (!k) return null;
  return dayDiff(k, today) > 60 ? ymd(ty + 1, m, d) : k;
}
function parseScanLine(raw, today) {
  let t = ' ' + raw.replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim() + ' ';
  // bullets, checkboxes, list numbers
  t = ' ' + t.trim().replace(/^(?:[-–—•*·●▪■□☐☑☒✓✔>~=+]+|\[\s?[xX✓ ]?\s?\]|\(\s?\)|\d{1,2}[.)](?!\d))\s*/, '') + ' ';
  let date = null, time = '', rep = 'none', days = [];
  const cut = function (re, fn) { const m = t.match(re); if (!m) return false; const r = fn(m); if (r === false) return false; t = t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length); return true; };
  // repeats
  cut(/\b(?:every\s?day|daily)\b/i, function () { rep = 'daily'; });
  if (rep === 'none') cut(/\b(?:every\s+)?weekdays\b/i, function () { rep = 'weekdays'; });
  if (rep === 'none') cut(new RegExp('\\b(?:every|each)\\s+(' + WD_RE + ')s?\\b', 'i'), function (m) { const w = m[1].toLowerCase(); rep = 'weekly'; days = [WDAYS.findIndex(function (a) { return a.indexOf(w) >= 0; })]; });
  // times
  cut(/\b(noon|midday)\b/i, function () { time = '12:00'; });
  if (!time) cut(/\bmidnight\b/i, function () { time = '00:00'; });
  if (!time) cut(/(?:@|\bat\s+)?\b(\d{1,2})(?::|\.)?(\d{2})?\s*(a\.?m\.?|p\.?m\.?|a|p)(?![a-z])/i, function (m) {
    let h = +m[1]; const mi = m[2] ? +m[2] : 0; if (h < 1 || h > 12 || mi > 59) return false;
    const pm = /p/i.test(m[3]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0;
    time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
  });
  if (!time) cut(/(?:@|\bat\s+)?\b(\d{1,2}):(\d{2})\b/, function (m) {
    let h = +m[1]; const mi = +m[2]; if (h > 23 || mi > 59) return false;
    if (h >= 1 && h <= 6) h += 12; // "3:30 meeting" is almost always afternoon
    time = String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0');
  });
  // dates
  if (rep === 'none') {
    cut(/\b(today|tonight)\b/i, function () { date = today; });
    if (!date) cut(/\b(tomorrow|tmrw|tmr)\b/i, function () { date = addDays(today, 1); });
    if (!date) cut(new RegExp('\\b(' + MON_RE + ')\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b', 'i'), function (m) { const k = withYear(today, MON3.indexOf(m[1].slice(0, 3).toLowerCase()), +m[2], m[3] ? +m[3] : 0); if (!k) return false; date = k; });
    if (!date) cut(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + MON_RE + ')\\b\\.?', 'i'), function (m) { const k = withYear(today, MON3.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1], 0); if (!k) return false; date = k; });
    if (!date) cut(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?\b/, function (m) { const k = withYear(today, +m[1] - 1, +m[2], m[3] ? +m[3] : 0); if (!k) return false; date = k; });
    if (!date) cut(new RegExp('\\b(?:next\\s+|this\\s+|on\\s+)?(' + WD_RE + ')\\.?\\b', 'i'), function (m) {
      const w = m[1].toLowerCase(); const i = WDAYS.findIndex(function (a) { return a.indexOf(w) >= 0; });
      date = addDays(today, (i - dow0(today) + 7) % 7);
    });
  }
  // tidy what's left: stray connectors and punctuation at the ends
  let text = t.replace(/\s+/g, ' ').trim();
  for (let i = 0; i < 3; i++) text = text.replace(/^(?:at|on|by|due|@|[-–—,:;.|])\s*/i, '').replace(/\s*(?:at|on|by|due|@|[-–—,:;|])$/i, '').trim();
  return { text: text, date: date, time: time, rep: rep, days: days };
}
function parseScan(fullText, today) {
  const seen = {}; const out = [];
  String(fullText || '').split(/\r?\n/).forEach(function (line) {
    if ((line.match(/[A-Za-z]/g) || []).length < 2) return;
    const r = parseScanLine(line, today);
    if ((r.text.match(/[A-Za-z]/g) || []).length < 2) return;
    if (/^(?:my\s+)?(?:to[\s-]?do'?s?|things to do|tasks|list|to[\s-]?do list|this week|today)\s*:?$/i.test(r.text)) return; // list headings
    const key = r.text.toLowerCase(); if (seen[key]) return; seen[key] = true;
    r.pillar = guessPillar(r.text); out.push(r);
  });
  return out;
}
// Loads the reader on first use (about 7 MB, then kept on the phone) and reads one photo.
let OCR_LOAD = null;
function ocrBase() { return new URL('vendor/ocr/', location.href).href; }
function loadOcr() {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!OCR_LOAD) OCR_LOAD = new Promise(function (res, rej) { const sc = document.createElement('script'); sc.src = ocrBase() + 'tesseract.min.js'; sc.onload = function () { res(window.Tesseract); }; sc.onerror = function () { OCR_LOAD = null; rej(new Error('load')); }; document.head.appendChild(sc); });
  return OCR_LOAD;
}
// Shrink big photos (keeps memory low on the phone) and respect the photo's rotation.
function photoCanvas(file) {
  const draw = function (src, w, h) { const sc = Math.min(1, 2000 / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; };
  if (window.createImageBitmap) return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (b) { return draw(b, b.width, b.height); });
  return new Promise(function (res, rej) { const im = new Image(); im.onload = function () { res(draw(im, im.naturalWidth, im.naturalHeight)); }; im.onerror = rej; im.src = URL.createObjectURL(file); });
}
function ocrStore(mode, fn) {
  return new Promise(function (res, rej) {
    const rq = indexedDB.open('keyval-store'); rq.onupgradeneeded = function () { rq.result.createObjectStore('keyval'); };
    rq.onerror = function () { rej(rq.error); };
    rq.onsuccess = function () { const db = rq.result; const tx = db.transaction('keyval', mode); const q = fn(tx.objectStore('keyval')); tx.oncomplete = function () { db.close(); res(q && q.result); }; tx.onerror = function () { db.close(); rej(tx.error); }; };
  });
}
function ocrPrimeData() {
  const KEY = './eng.traineddata';
  return ocrStore('readonly', function (st) { return st.get(KEY); }).then(function (have) {
    if (have) return;
    return fetch(ocrBase() + 'eng-traineddata.wasm').then(function (r) { if (!r.ok) throw new Error('data'); return r.arrayBuffer(); })
      .then(function (buf) { return ocrStore('readwrite', function (st) { return st.put(new Uint8Array(buf), KEY); }); });
  });
}
function readPhoto(file, onProgress) {
  let worker = null;
  // The English data ships as eng-traineddata.wasm (gzip inside) so every host serves it. The reader looks in its
  // own on-phone store (IndexedDB 'keyval-store' / 'keyval', key './eng.traineddata') before downloading, so the app
  // puts the data there first; after that it is read from the phone, even offline.
  let T0 = null;
  return loadOcr().then(function (T) { T0 = T; return ocrPrimeData(); }).then(function () {
    const b = ocrBase();
    return T0.createWorker('eng', 1, { workerPath: b + 'worker.min.js', corePath: b, langPath: b, workerBlobURL: false,
      logger: function (m) { if (onProgress && m && typeof m.progress === 'number') onProgress(m.status, m.progress); } });
  }).then(function (w) { worker = w; return photoCanvas(file); })
    .then(function (c) { return worker.recognize(c); })
    .then(function (r) { const txt = r && r.data ? r.data.text : ''; return worker.terminate().then(function () { return txt; }); })
    .catch(function (e) { if (worker) worker.terminate(); throw e; });
}

// Swipe check-in scores: up = Good, right = Okay, down = Bad.
const SWIPE_SCORE = { good: 9, okay: 7, bad: 4 };
function swipeDir(dx, dy, min) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < min) return null;
  if (Math.abs(dy) > Math.abs(dx)) return dy < 0 ? 'good' : 'bad';
  return dx > 0 ? 'okay' : 'back';
}
// On the swipe pages answers are words. An older typed number (e.g. a 7.5 prediction) uses the midpoints between the
// swipe values (9 / 7 / 4): 8 and up = Good, 5.5 up to 8 = Okay, below 5.5 = Bad.
function scoreWord(v) { return v >= 8 ? 'Good' : v >= 5.5 ? 'Okay' : 'Bad'; }
function answerLabel(v) { if (v === undefined) return ''; if (v === 'NA' || v == null) return 'N/A'; return scoreWord(v); }
// ---------- Notes: long-term lists in sections (checklists; Gift Ideas groups by person with prices) ----------
function defaultNotes() {
  return { sections: [{ id: 1, name: 'Gift Ideas', kind: 'gift' }, { id: 2, name: 'Bucket List', kind: 'list' }, { id: 4, name: 'General', kind: 'list' }], items: [], nextId: 5 };
}
// Workout moved to its own tab; drop a Workout section left over from a preview. Groceries live in Food now, so an
// empty "Grocery List" note section is dropped too (one with items is kept so nothing is lost).
function migrateNotes(n) {
  if (!n) return n;
  const drop = function (x) { return x.kind === 'workout' || (/^grocery list$/i.test(x.name.trim()) && !n.items.some(function (i) { return i.sid === x.id; })); };
  if (!n.sections.some(drop)) return n;
  const out = Object.assign({}, n, { sections: n.sections.filter(function (x) { return !drop(x); }) }); delete out.workout; return out;
}
// ---------- Workout tab: 1-hour workouts for mobility and strength ----------
// Built for Lance's home gym: squat rack with pull-up bar, barbell and plates, bench, cable machine, dumbbells,
// kettlebells and a heavy bag. No leg machines (leg press, leg curl, leg extension) and no bike.
// Structure and numbers follow ACSM guidance:
// Sources (checked Nov 2026):
//  - ACSM position stand, Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance
//    in Healthy Adults (Med Sci Sports Exerc 2026;58(4):851-872): progressive training of all major muscle groups at
//    least 2 days a week; about 10+ hard sets per muscle per week for size; heavier loads for strength; going to
//    failure and machines vs free weights don't matter much. So: 3-4 sets, big lifts heavier, end sets 1-3 reps short.
//  - Singer et al. 2024, Bayesian meta-analysis of inter-set rest (Front Sports Act Living, PMID 39205815): small benefit
//    resting more than 60 s, no clear difference past 90 s. So: accessories rest 90 s-2 min; big lifts 2-3 min.
//  - 2024 stretching meta-analysis (Isokinetics & Exercise Science 32(3), PMC11239752): dynamic stretching before
//    training; static holds of 60 s+ before lifting may hurt performance. So the warm-up is dynamic only.
//  - Physical Activity Guidelines for Americans, 2nd ed. (HHS; still the current federal guideline): 75-150 min a week of
//    vigorous aerobic activity; the bag or run finisher counts toward it.
// Each entry: [name, sets x reps or time]. Big-lift groups get the longer rest.
const WORKOUT_AREAS = ['Back', 'Chest', 'Legs', 'Arms/Shoulders', 'Cardio'];
// Lance's week (Nov 2026): each strength area once a week plus one cardio-only day.
const EXERCISES = {
  // warm-up mobility (dynamic)
  mobBack: [['Cat-cow', '10 slow reps'], ['Thoracic open books', '8 each side'], ['Band pull-aparts', '15 reps'], ['Scapular wall slides', '10 reps'], ['Dead hang', '2 × 20–30 s'], ['Child’s pose to cobra', '8 slow reps']],
  mobChest: [['Arm circles', '10 each way'], ['Band shoulder pass-throughs', '10 reps'], ['Thoracic rotations on all fours', '8 each side'], ['Push-up to downward dog', '8 reps'], ['Scapular push-ups', '10 reps'], ['Wall angels', '10 reps']],
  mobLegs: [['Leg swings, front to back', '10 each leg'], ['Leg swings, side to side', '10 each leg'], ['90/90 hip switches', '8 each side'], ['Bodyweight squat with pause', '10 reps'], ['Walking lunge with overhead reach', '6 each leg'], ['Ankle rocks', '10 each ankle']],
  mobArms: [['Arm circles', '10 each way'], ['Band pull-aparts', '15 reps'], ['Band shoulder pass-throughs', '10 reps'], ['Wall slides', '10 reps'], ['Wrist circles and rocks', '10 each way'], ['Scapular push-ups', '10 reps']],
  // cardio day (heavy bag, jump rope, kettlebells, running; no bike or rower). Third value = minutes.
  cardioMain: [['Steady run', '30 min at a pace where you can still talk', 30], ['Tempo run', '5 min easy, 20 min comfortably hard, 5 min easy', 30],
    ['Run intervals', '6 × 3 min hard, 2 min easy jog', 30], ['Hill or stair repeats', '8 × 1 min hard uphill, walk back down to recover', 26],
    ['Heavy bag rounds', '8 × 3 min rounds, 1 min rest', 32], ['Bag and rope circuit', '5 rounds: 3 min bag, 2 min jump rope, 1 min rest', 30]],
  cardioShort: [['Jump rope intervals', '10 × 30 s fast, 30 s easy', 10], ['Kettlebell swing intervals', '10 × 15 swings, rest the rest of each minute', 10],
    ['Shadowboxing', '3 × 3 min rounds, 1 min rest', 11], ['Heavy bag sprints', '8 × 30 s all-out punches, 30 s rest', 8], ['Burpee intervals', '8 × 30 s steady burpees, 30 s rest', 8]],
  // strength: five spots per area, each a different job, so every workout covers the whole muscle group
  backHinge: [['Deadlift', '4 × 5'], ['Rack pull', '3 × 5'], ['Romanian deadlift', '3 × 6–8']],
  backPull: [['Pull-ups', '3 × 6–10'], ['Chin-ups', '3 × 6–10'], ['Kneeling cable lat pulldown', '3 × 8–12']],
  backRow: [['Barbell bent-over row', '4 × 6–8'], ['Pendlay row', '4 × 5–6'], ['Landmine row', '3 × 8–10']],
  backUni: [['Seated cable row', '3 × 10–12'], ['One-arm dumbbell row', '3 × 10 each side'], ['Chest-supported dumbbell row', '3 × 10–12'], ['Single-arm cable row', '3 × 12 each side'], ['Inverted row (barbell in rack)', '3 × 8–12'], ['Kettlebell gorilla row', '3 × 8 each side'], ['Renegade row (dumbbells)', '3 × 8 each side']],
  backIso: [['Straight-arm cable pulldown', '3 × 12'], ['Face pulls', '3 × 12–15'], ['Dumbbell pullover', '3 × 10–12']],
  chestFlat: [['Barbell bench press', '4 × 6–8'], ['Dumbbell bench press', '3 × 8–10'], ['Barbell floor press', '4 × 6–8']],
  chestIncline: [['Incline barbell bench press', '3 × 6–8'], ['Incline dumbbell press', '3 × 8–10']],
  chestFly: [['Cable fly', '3 × 12'], ['Low-to-high cable fly', '3 × 12'], ['Dumbbell fly', '3 × 12'], ['Incline cable fly', '3 × 12']],
  chestBw: [['Push-ups', '3 × 10–15'], ['Dips', '3 × 8–12'], ['Deficit push-ups', '3 × 8–12'], ['Decline push-ups', '3 × 10–15']],
  chestPress: [['Close-grip bench press', '3 × 8–10'], ['Kettlebell floor press', '3 × 10 each side'], ['Single-arm cable press', '3 × 12 each side'], ['Dumbbell squeeze press', '3 × 10–12'], ['Plate squeeze press', '3 × 12–15']],
  legSquat: [['Back squat', '4 × 6–8'], ['Front squat', '3 × 6–8'], ['Goblet squat (kettlebell)', '3 × 10–12']],
  legHinge: [['Romanian deadlift', '3 × 6–8'], ['Good mornings', '3 × 10'], ['Kettlebell sumo deadlift', '3 × 12']],
  legSingle: [['Bulgarian split squat', '3 × 8 each leg'], ['Front-foot-elevated split squat', '3 × 8 each leg'], ['Walking lunges (dumbbells)', '3 × 10 each leg'], ['Step-ups', '3 × 10 each leg'], ['Reverse lunges', '3 × 10 each leg']],
  legGlute: [['Barbell hip thrust', '3 × 8–10'], ['Cable pull-through', '3 × 12'], ['Kettlebell swing', '3 × 15'], ['Single-leg Romanian deadlift', '3 × 8 each leg']],
  legCalf: [['Standing calf raises', '3 × 12–15'], ['Copenhagen side plank', '3 × 20 s each side'], ['Lateral lunge (kettlebell)', '3 × 8 each side']],
  press: [['Standing barbell overhead press', '4 × 6–8'], ['Seated dumbbell shoulder press', '3 × 8–10'], ['Arnold press', '3 × 8–10'], ['Kettlebell push press', '3 × 8 each side']],
  armSide: [['Dumbbell lateral raise', '3 × 12'], ['Cable lateral raise', '3 × 12 each side']],
  armRear: [['Rear-delt fly', '3 × 12–15'], ['Face pulls', '3 × 12–15'], ['Kettlebell halo', '3 × 8 each way'], ['Kettlebell Turkish get-up', '3 × 2 each side']],
  biceps: [['Barbell curl', '3 × 8–10'], ['Hammer curl', '3 × 10–12'], ['Cable curl', '3 × 10–12'], ['Incline dumbbell curl', '3 × 10'], ['Concentration curl', '3 × 10 each arm']],
  triceps: [['Cable triceps pushdown', '3 × 10–12'], ['Overhead cable triceps extension', '3 × 10–12'], ['Skull crushers', '3 × 8–10'], ['Dips', '3 × 8–12'], ['Close-grip push-ups', '3 × 10–15']]
};
// What each list is for, as shown in Edit exercise list (Lance, Nov 2026: add or remove exercises).
const JOB_LABEL = { mobBack: 'Warm-up & mobility', mobChest: 'Warm-up & mobility', mobLegs: 'Warm-up & mobility', mobArms: 'Warm-up & mobility',
  cardioMain: 'Main cardio session', cardioShort: 'Short second piece',
  backHinge: 'Hinge (lower back, hamstrings)', backPull: 'Vertical pull (lats)', backRow: 'Heavy row (mid-back)', backUni: 'One-arm or cable row', backIso: 'Lats and rear delts',
  chestFlat: 'Flat press', chestIncline: 'Incline press (upper chest)', chestFly: 'Fly (stretch)', chestBw: 'Push-ups and dips', chestPress: 'Press variation (triceps, inner chest)',
  legSquat: 'Squat (quads)', legHinge: 'Hinge (hamstrings)', legSingle: 'Single-leg', legGlute: 'Glutes', legCalf: 'Calves and inner thigh',
  press: 'Overhead press (front delts)', armSide: 'Side delts', armRear: 'Rear delts and shoulder health', biceps: 'Biceps', triceps: 'Triceps' };
function areaGroups(area) { if (area === 'Cardio') return ['mobLegs', 'cardioMain', 'cardioShort']; const p = WORKOUT_PLAN[area]; return [p.mob].concat(p.str); }
function blockOf(group) { return /^mob/.test(group) ? 'warm' : /^cardio(Main|Short)$/.test(group) ? 'cardio' : 'strength'; }
// The exercises a list can pick from: the built-in ones Lance hasn't removed plus the ones he added.
// wx = { off: { 'group|name': true }, mine: [{ group, name, scheme, how }] }. A list never ends up empty.
function exPool(group, wx) {
  wx = wx || {}; const off = wx.off || {};
  const pool = EXERCISES[group].filter(function (x) { return !off[group + '|' + x[0]]; }).concat((wx.mine || []).filter(function (m) { return m.group === group; }).map(function (m) { return [m.name, m.scheme]; }));
  return pool.length ? pool : EXERCISES[group];
}
function howFor(name, wx) { const m = ((wx && wx.mine) || []).filter(function (x) { return x.name === name; })[0]; return HOW[name] || (m && m.how) || ''; }
const BIG_GROUPS = ['backHinge', 'backPull', 'backRow', 'chestFlat', 'chestIncline', 'legSquat', 'legHinge', 'press'];
const WORKOUT_PLAN = {
  // Back: hinge, vertical pull, heavy row, one-arm/cable row, lats + rear delts
  'Back': { mob: 'mobBack', str: ['backHinge', 'backPull', 'backRow', 'backUni', 'backIso'] },
  // Chest: flat press, incline press (upper chest), fly (stretch), dips/push-ups, a press variation (triceps, inner chest)
  'Chest': { mob: 'mobChest', str: ['chestFlat', 'chestIncline', 'chestFly', 'chestBw', 'chestPress'] },
  // Legs: squat (quads), hinge (hamstrings), single-leg, glutes, calves / inner thigh
  'Legs': { mob: 'mobLegs', str: ['legSquat', 'legHinge', 'legSingle', 'legGlute', 'legCalf'] },
  // Arms/Shoulders: overhead press (front delts), side delts, rear delts / shoulder health, biceps, triceps
  'Arms/Shoulders': { mob: 'mobArms', str: ['press', 'armSide', 'armRear', 'biceps', 'triceps'] }
};
const CARDIO = ['Easy cardio', '5 min: jump rope, light heavy-bag work or jumping jacks'];
// Every workout ends with a conditioning finisher, separate from strength: heavy bag or a short run.
const FINISHERS = { bag: ['Heavy bag', '4 × 2 min rounds, 1 min rest'], run: ['Short run', '10 min, easy start then steady'] };
function workoutTitle(area) { return area === 'Cardio' ? 'Cardio day' : area + ' workout'; }
function finisherItem(kind) { const f = FINISHERS[kind] || FINISHERS.bag; return { name: f[0], scheme: f[1], rest: '', group: kind === 'run' ? 'run' : 'bag', block: 'finish', done: false }; }
// Quick how-to for each move (tap an exercise to show it). Standard coaching cues, as in the ACE Exercise Library.
const HOW = {
  'Easy cardio': 'Go easy enough to talk in full sentences. The goal is to get warm and breathing a little harder, not tired.',
  'Cat-cow': 'On hands and knees, slowly round your back up toward the ceiling, then let your belly drop and lift your chest. Move with your breath.',
  'Thoracic open books': 'Lie on your side with knees bent and arms out in front. Open the top arm across to the other side, following it with your eyes, then return.',
  'Band pull-aparts': 'Hold a band at shoulder height with straight arms. Pull it apart until it touches your chest, squeezing your shoulder blades. Return slowly.',
  'Scapular wall slides': 'Back and arms against a wall in a "W". Slide your arms up into a "Y" while keeping your back, elbows and wrists touching the wall.',
  'Dead hang': 'Hang from a pull-up bar with straight arms and relaxed shoulders. Breathe and let your upper back and lats stretch. Step down if your grip fails.',
  'Child’s pose to cobra': 'Sit back on your heels with arms forward, then slide forward onto your stomach and press your chest up with hips down. Flow back and forth.',
  'Arm circles': 'Arms straight out to the sides. Make small circles that grow bigger, then switch direction.',
  'Band shoulder pass-throughs': 'Hold a band or stick wide with straight arms. Lift it over your head and behind you, then back to the front. Go wider if it pinches.',
  'Thoracic rotations on all fours': 'On hands and knees, put one hand behind your head. Turn that elbow down toward the other arm, then up toward the ceiling.',
  'Push-up to downward dog': 'Do a push-up, then push your hips up and back into a "V", pressing heels toward the floor. Return to plank and repeat.',
  'Scapular push-ups': 'In a plank with straight arms, let your chest sink between your shoulder blades, then push the floor away to spread them. Elbows stay straight.',
  'Wall angels': 'Stand with your back flat against a wall, arms in a "W". Slide your arms up and down while keeping them touching the wall.',
  'Leg swings, front to back': 'Hold onto something for balance. Swing one straight-ish leg forward and back, letting the range grow with each swing.',
  'Leg swings, side to side': 'Face a wall or rack and hold on. Swing one leg across your body and out to the side, keeping your hips facing forward.',
  '90/90 hip switches': 'Sit with both knees bent at 90°, both pointing the same way. Rotate both knees over to the other side without using your hands if you can.',
  'Bodyweight squat with pause': 'Feet about shoulder width. Sit down between your heels as deep as is comfortable, pause 2–3 seconds with chest up, then stand.',
  'Walking lunge with overhead reach': 'Step into a lunge and reach both arms overhead, leaning slightly away from the front leg. Step through to the next lunge.',
  'Ankle rocks': 'Half-kneel facing a wall. Rock your front knee forward over your toes toward the wall, keeping the heel down. Then rock back.',
  'Wall slides': 'Forearms on a wall at shoulder height. Slide them up the wall as high as you can without shrugging, then lower.',
  'Wrist circles and rocks': 'Circle your wrists both ways. Then on hands and knees, gently rock forward and back over your hands, fingers forward and then turned back.',
  'Deadlift': 'Bar over mid-foot. Hinge down, grip just outside your legs, chest up and back flat. Push the floor away and stand tall, bar close to your legs.',
  'Barbell bent-over row': 'Hinge forward with a flat back, about 45°. Pull the bar to your lower ribs, squeezing your shoulder blades, then lower with control.',
  'Pull-ups': 'Hang with hands just wider than shoulders. Pull your chest toward the bar, elbows down and back. Lower all the way. Use a band or machine if needed.',
  'Rack pull': 'A deadlift from pins set around knee height. Flat back, brace, and drive your hips forward to stand tall. Lower to the pins with control.',
  'Landmine row': 'Wedge one end of the barbell in a corner or landmine. Straddle the bar, hinge forward with a flat back, pull the plate end to your chest, then lower slowly.',
  'Kneeling cable lat pulldown': 'Kneel facing a high cable with a bar or two handles. Pull down to your upper chest, elbows toward your ribs, then let it up slowly.',
  'Seated cable row': 'Sit tall with a slight knee bend. Pull the handle to your stomach, squeezing your shoulder blades. Do not rock your body.',
  'One-arm dumbbell row': 'One hand and knee on a bench, back flat. Pull the dumbbell toward your hip, elbow close to your side, then lower fully.',
  'Chest-supported dumbbell row': 'Lie face down on an incline bench. Row both dumbbells up toward your hips, squeeze, and lower with control.',
  'Straight-arm cable pulldown': 'Face a high cable with arms nearly straight. Sweep the bar down to your thighs using your lats, then let it rise slowly.',
  'Face pulls': 'Rope on a cable at face height. Pull the rope toward your eyes, pulling the ends apart, elbows high. Pause, then return.',
  'Kettlebell swing': 'Hinge, not squat. Hike the bell back between your legs, then snap your hips forward to float it to chest height. Arms just guide it.',
  'Renegade row (dumbbells)': 'Push-up position holding dumbbells, feet wide. Row one dumbbell to your hip without twisting, lower it, then the other side.',
  'Single-arm cable row': 'Stand or kneel facing the cable. Row the handle to your side, rotating slightly, keeping your hips square. Return slowly.',
  'Barbell bench press': 'Eyes under the bar, feet flat, shoulder blades pinched. Lower the bar to mid-chest, elbows about 45° from your body, then press up. Use a spotter or safeties.',
  'Incline barbell bench press': 'Bench at about 30°. Lower the bar to your upper chest with control, then press straight up. Use safeties or a spotter.',
  'Dumbbell bench press': 'Lie flat with dumbbells over your chest. Lower until your elbows are just below the bench, then press up and slightly together.',
  'Incline dumbbell press': 'Bench at about 30°. Lower the dumbbells to the sides of your upper chest, then press up over your shoulders.',
  'Cable fly': 'Cables at shoulder height, slight bend in the elbows. Hug the handles together in front of your chest, then open slowly until you feel a stretch.',
  'Low-to-high cable fly': 'Cables set low. With a slight elbow bend, sweep the handles up and together to chest height, then lower slowly.',
  'Dumbbell fly': 'Lie flat with dumbbells over your chest, slight elbow bend. Open your arms wide until you feel a chest stretch, then bring them back together.',
  'Push-ups': 'Hands just wider than shoulders, body in a straight line. Lower your chest to the floor, then push up. Drop to your knees if needed.',
  'Dips': 'On parallel bars, start with straight arms. Lower until your shoulders are about level with your elbows, lean slightly forward, then press up.',
  'Close-grip bench press': 'Like a bench press with hands about shoulder width. Keep your elbows closer to your sides to work your triceps.',
  'Kettlebell floor press': 'Lie on the floor with a kettlebell in one hand. Lower until your upper arm touches the floor, pause, then press up.',
  'Single-arm cable press': 'Stand in a split stance facing away from the cable. Press the handle forward at chest height without twisting, then return.',
  'Back squat': 'Bar on your upper back, feet about shoulder width. Brace, sit down and back until your thighs are at least parallel, then drive up. Use safeties.',
  'Front squat': 'Bar resting on the front of your shoulders, elbows high. Squat down keeping your chest up, then stand. Use safeties.',
  'Bulgarian split squat': 'Back foot on a bench, front foot well forward. Lower straight down until your front thigh is about parallel, then push up through the front heel.',
  'Goblet squat (kettlebell)': 'Hold a kettlebell at your chest. Squat down between your knees with your chest up, then stand.',
  'Front-foot-elevated split squat': 'Front foot on a low plate or step, dumbbells at your sides. Lower your back knee toward the floor, then push up through the front heel.',
  'Romanian deadlift': 'Stand holding the bar. Soft knees, push your hips back and slide the bar down your legs until you feel your hamstrings stretch, then stand tall.',
  'Barbell hip thrust': 'Upper back on a bench, bar over your hips (use a pad). Drive your hips up until your body is flat from knees to shoulders, squeeze, lower.',
  'Cable pull-through': 'Face away from a low cable, rope between your legs. Hinge back, then drive your hips forward to stand tall and squeeze your glutes.',
  'Good mornings': 'Light bar on your upper back. Soft knees, hinge forward with a flat back until you feel your hamstrings, then stand. Go light.',
  'Walking lunges (dumbbells)': 'Holding dumbbells, step forward and lower until both knees are about 90°. Push off and step through into the next lunge.',
  'Step-ups': 'Step onto a bench or box with one foot and drive up to stand on it. Lower with control. Push mostly with the top leg.',
  'Single-leg Romanian deadlift': 'Dumbbell in the opposite hand. Hinge on one leg, letting the other leg go straight back, until you feel your hamstring. Stand back up. Hold the rack for balance if needed.',
  'Lateral lunge (kettlebell)': 'Hold a kettlebell at your chest. Step wide to one side and sit your hips back over that foot, keeping the other leg straight. Push back to standing.',
  'Standing calf raises': 'Balls of your feet on a step or plate. Rise up as high as you can, pause, then lower your heels below the step for a stretch.',
  'Reverse lunges': 'Step one foot back and lower until both knees are about 90°. Push through the front heel to return.',
  'Kettlebell sumo deadlift': 'Wide stance, toes out, kettlebell between your feet. Hinge with a flat back, grip it, and stand tall by driving your hips forward.',
  'Copenhagen side plank': 'Side plank with your top leg resting on a bench and bottom leg under it. Hold your hips up in a straight line. Use your knee on the bench to make it easier.',
  'Standing barbell overhead press': 'Bar at your collarbones, grip just outside your shoulders. Squeeze glutes and abs, press straight up, moving your head back then through.',
  'Seated dumbbell shoulder press': 'Sit tall with back support. Press the dumbbells from shoulder height to overhead, then lower to about ear level.',
  'Arnold press': 'Start with dumbbells at shoulder height, palms facing you. Rotate your palms forward as you press overhead, and reverse on the way down.',
  'Kettlebell push press': 'Kettlebell at your shoulder. Dip your knees slightly, then drive up with your legs and press the bell overhead. Lower with control.',
  'Dumbbell lateral raise': 'Slight bend in the elbows. Raise the dumbbells out to the sides up to shoulder height, then lower slowly. Do not swing.',
  'Cable lateral raise': 'Stand side-on to a low cable, handle in the far hand. Raise your arm out to shoulder height, then lower slowly.',
  'Rear-delt fly': 'Hinge forward or lie face down on an incline bench. With slight elbow bend, raise the dumbbells out to the sides, squeezing the back of your shoulders.',
  'Kettlebell halo': 'Hold a light kettlebell upside down by the horns. Circle it slowly around your head, close to your neck, keeping your core tight.',
  'Kettlebell Turkish get-up': 'Lying down, press a light kettlebell up and keep your eyes on it. Move step by step to standing and back down. Learn it first with no weight.',
  'Barbell curl': 'Stand tall, elbows at your sides. Curl the bar up without swinging, squeeze, then lower all the way.',
  'Hammer curl': 'Palms facing each other. Curl the dumbbells up, keeping your elbows still, then lower slowly.',
  'Cable curl': 'Facing a low cable, curl the bar or handle up with your elbows at your sides, then lower slowly.',
  'Incline dumbbell curl': 'Sit back on an incline bench with arms hanging. Curl the dumbbells up without moving your elbows forward, then lower fully.',
  'Concentration curl': 'Sit on the bench, elbow braced on the inside of your thigh. Curl the dumbbell up, squeeze, then lower slowly.',
  'Cable triceps pushdown': 'Facing a high cable, elbows tucked at your sides. Push the bar or rope down until your arms are straight, then let it rise slowly.',
  'Overhead cable triceps extension': 'Facing away from the cable, rope behind your head, elbows pointing forward. Straighten your arms overhead, then bend back slowly.',
  'Skull crushers': 'Lie on a bench with an EZ-bar or dumbbells over your chest. Bend only at the elbows to lower toward your forehead, then straighten.',
  'Close-grip push-ups': 'A push-up with hands under your shoulders and elbows brushing your sides.',
  'Chin-ups': 'Like pull-ups but palms facing you, hands about shoulder width. Pull your chest to the bar, then lower all the way down.',
  'Pendlay row': 'Bar on the floor, back flat and nearly parallel to the floor. Row the bar fast to your lower chest, then lower it all the way to the floor each rep.',
  'Inverted row (barbell in rack)': 'Set the bar in the rack about waist height. Hang underneath with straight body and heels on the floor. Pull your chest to the bar, then lower slowly.',
  'Kettlebell gorilla row': 'Wide stance, two kettlebells between your feet, hinge with a flat back. Row one bell to your hip while pushing the other into the floor, then switch.',
  'Dumbbell pullover': 'Lie on the bench holding one dumbbell over your chest with both hands. Lower it back behind your head with slightly bent arms, then pull it back over.',
  'Barbell floor press': 'Lie on the floor in the rack with the bar on low pins or safeties. Lower until your upper arms touch the floor, pause, then press up.',
  'Deficit push-ups': 'Hands on two plates or dumbbells so your chest can go lower than your hands. Lower slowly into the stretch, then push up.',
  'Dumbbell squeeze press': 'Lie on the bench and press two dumbbells together over your chest the whole time. Lower to your chest and press up, squeezing them together.',
  'Incline cable fly': 'Set the bench at about 30° between low cables. With a slight elbow bend, bring the handles up and together over your upper chest, then open slowly.',
  'Decline push-ups': 'Feet up on the bench, hands on the floor. Lower your chest to the floor with a straight body, then push up. Harder than a regular push-up.',
  'Plate squeeze press': 'Squeeze a weight plate between your palms at chest height. Press it straight out and back, squeezing hard the whole time.',
  'Steady run': 'Run at a pace where you could hold a conversation. If you can’t talk, slow down. Walking breaks are fine.',
  'Tempo run': 'Jog easy for 5 minutes, then run at a pace that feels comfortably hard (you can say a few words, not sentences) for 20 minutes, then 5 minutes easy.',
  'Run intervals': 'Run hard for 3 minutes (breathing heavy but in control), then jog or walk easy for 2 minutes. Repeat 6 times.',
  'Hill or stair repeats': 'Find a hill or stairs. Go up hard for about 1 minute, then walk back down slowly to recover. Repeat 8 times.',
  'Heavy bag rounds': 'Wrap your hands and wear gloves. Work the bag for 3 minutes at a steady hard pace, moving your feet, then rest 1 minute. Repeat 8 rounds.',
  'Bag and rope circuit': 'Hit the bag for 3 minutes, go straight to the jump rope for 2 minutes, then rest 1 minute. Repeat 5 rounds.',
  'Jump rope intervals': 'Jump fast for 30 seconds, then easy or march in place for 30 seconds. Land softly on the balls of your feet.',
  'Kettlebell swing intervals': 'At the start of each minute, do 15 hip-hinge kettlebell swings, then rest until the next minute starts. Repeat 10 times.',
  'Shadowboxing': 'No bag needed. Stay light on your feet with hands up, throwing crisp punches and moving around for 3 minutes. Rest 1 minute between rounds.',
  'Heavy bag sprints': 'Punch the bag as fast as you can for 30 seconds (straight punches work best), then rest 30 seconds. Keep your hands up.',
  'Burpee intervals': 'Squat, hands down, jump or step back to a plank, come back in, stand and hop. Keep a steady pace for 30 seconds, then rest 30 seconds.',
  'Easy walk': 'Walk slowly and breathe easy until your heart rate settles. Shake out your arms and legs.',
  'Heavy bag': 'Wrap your hands and wear gloves. Stay light on your feet with hands up. Mix jabs, crosses, hooks and body shots at a hard but steady pace.',
  'Short run': 'Treadmill or outside. Start easy for the first 2 minutes, then hold a steady pace where you can only say a few words at a time.'
};

// ---------- Food tab: meal prep (lunches) + day-of dinners -> one grocery list ----------
// Lance (Nov 2026): lunches are meal prep from the Stealth Health cookbook only; dinners are simple cook-tonight meals.
// Follows the Dietary Guidelines for Americans, 2025-2030 (USDA/HHS, Jan 2026): mostly whole, minimally processed foods;
// protein at every meal; vegetables and fruit; whole grains instead of refined; healthy fats like olive oil, nuts and
// avocado; plain dairy; little added sugar; lower sodium (low-sodium broth, soy sauce and canned beans rinsed).
// Ingredients: [item, amount, unit, aisle]. Unit '' = pantry staple (just check you have it).
const AISLES = ['Produce', 'Meat & seafood', 'Dairy & eggs', 'Bread & grains', 'Canned & dry', 'Frozen', 'Pantry'];
// Meal prep: the Stealth Health Slow Cooker Cookbook (Tom Walsh, 2026 update), the 60 meals on pp. 23-88 minus the
// six burritos (Lance: ignore those). Only each recipe's name, page, servings, calories and protein per serving, and
// ingredient amounts are stored, for the grocery list; the method stays in the book. Amounts are for the whole recipe
// (it makes `serves` portions), turned into shopping units (oz for meat, cheese and pasta; cups for rice and liquids;
// counts for produce and cans). Spices and sauces are listed with no amount ("check you have"). Built from the PDF with
// a one-off script (see docs/spec.md, Food).
const PREP_BOOK = [
  { id: 'sh23', name: "Queso Chicken Mac N’ Cheese", page: 23, serves: 10, cal: 540, protein: 46, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Red enchilada sauce", 1, "cup", "Canned & dry"], ["Diced green chiles (4 oz cans)", 2.82, "oz", "Canned & dry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.167, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Cilantro", 1, "bunch", "Produce"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 3.53, "oz", "Dairy & eggs"], ["Sharp cheddar", 5.29, "oz", "Dairy & eggs"], ["Cheddar powder", 4, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 0.67, "cup", "Dairy & eggs"], ["Bell peppers", 4, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh24', name: "Peanut Miso Chicken Rice Bowls", page: 24, serves: 7, cal: 610, protein: 50, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Peanut butter", 0.5, "cup", "Canned & dry"], ["White miso paste", 4, "tbsp", "Pantry"], ["Soy sauce", 4, "tbsp", "Pantry"], ["Maple syrup", 2.5, "tbsp", "Pantry"], ["Rice vinegar", 2, "tbsp", "Pantry"], ["Ginger purée (tube)", 1.333, "tbsp", "Pantry"], ["Garlic purée (tube)", 1.333, "tbsp", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Sesame seeds", 0, "", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Short-grain (sushi) rice", 2.5, "cup", "Bread & grains"]] },
  { id: 'sh25', name: "Pineapple Teriyaki Pulled Pork Rice Bowls", page: 25, serves: 10, cal: 580, protein: 44, ing: [["Pork loin", 64, "oz", "Meat & seafood"], ["Pineapple", 1, "each", "Produce"], ["Soy sauce", 5.333, "tbsp", "Pantry"], ["Mirin", 6, "tbsp", "Pantry"], ["Honey", 4, "tbsp", "Pantry"], ["Fresh ginger", 1, "each", "Produce"], ["Garlic", 6, "clove", "Produce"], ["Cornstarch", 4, "tbsp", "Pantry"], ["Light mayo", 8, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 3.53, "oz", "Dairy & eggs"], ["Sugar-free ketchup", 2, "tbsp", "Pantry"], ["Sriracha", 5, "tbsp", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Green onions", 1, "bunch", "Produce"], ["Short-grain (sushi) rice", 2.5, "cup", "Bread & grains"]] },
  { id: 'sh26', name: "Green Enchilada Chicken & Rice Soup", page: 26, serves: 10, cal: 405, protein: 44, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Green enchilada sauce", 1.75, "cup", "Canned & dry"], ["Diced green chiles (4 oz cans)", 8, "oz", "Canned & dry"], ["Onions", 1, "each", "Produce"], ["Limes", 1, "each", "Produce"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Honey", 3, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 10.58, "oz", "Dairy & eggs"], ["Jasmine rice", 1.62, "cup", "Bread & grains"], ["Chicken bone broth", 3.12, "cup", "Canned & dry"], ["Salt", 1.5, "tbsp", "Pantry"]] },
  { id: 'sh28', name: "Sundried Tomato Spinach Feta Pasta", page: 28, serves: 10, cal: 590, protein: 49, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Balsamic vinegar", 3, "tbsp", "Pantry"], ["Sundried tomatoes", 4.59, "oz", "Canned & dry"], ["Garlic", 8, "clove", "Produce"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Spinach", 7.05, "oz", "Produce"], ["Basil", 1, "bunch", "Produce"], ["Feta", 11.99, "oz", "Dairy & eggs"], ["Pesto", 1, "tbsp", "Pantry"], ["2% cottage cheese", 21.16, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Bow tie pasta", 23.7, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh29', name: "Garlic Butter Chicken Alfredo", page: 29, serves: 10, cal: 515, protein: 47, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Parmesan (Parmigiano Reggiano)", 5.29, "oz", "Dairy & eggs"], ["Lemons", 1, "each", "Produce"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Kinder’s brown butter garlic seasoning", 0.667, "tbsp", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4.23, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh30', name: "Chili Garlic Chicken Fried Rice", page: 30, serves: 10, cal: 575, protein: 43, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Chili garlic sauce", 4, "tbsp", "Pantry"], ["Soy sauce", 6, "tbsp", "Pantry"], ["Honey", 6, "tbsp", "Pantry"], ["Rice vinegar", 3, "tbsp", "Pantry"], ["Fresh ginger", 1, "each", "Produce"], ["Plain 0% Greek yogurt or skyr", 5.29, "oz", "Dairy & eggs"], ["Light mayo", 3, "tbsp", "Pantry"], ["Gochujang", 2, "tbsp", "Pantry"], ["Sriracha", 2, "tbsp", "Pantry"], ["Rice", 3, "cup", "Bread & grains"], ["Fish sauce", 2, "tbsp", "Pantry"], ["Sesame oil", 4, "tbsp", "Pantry"], ["Frozen mixed vegetables", 21.16, "oz", "Frozen"], ["Green onions", 1, "bunch", "Produce"], ["Egg whites (carton)", 1.67, "cup", "Dairy & eggs"], ["Eggs", 6, "each", "Dairy & eggs"]] },
  { id: 'sh31', name: "Butter Chicken Rice Bowls", page: 31, serves: 7, cal: 460, protein: 38, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Plain 0% Greek yogurt or skyr", 8.82, "oz", "Dairy & eggs"], ["Butter", 4, "tbsp", "Dairy & eggs"], ["Basmati rice", 2, "cup", "Bread & grains"], ["Chicken bouillon", 1, "tbsp", "Pantry"], ["Sugar or sweetener", 1, "tbsp", "Pantry"], ["Onions", 2, "each", "Produce"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Ginger purée (tube)", 2, "tbsp", "Pantry"], ["Paprika", 2, "tbsp", "Pantry"], ["Garam masala", 2, "tbsp", "Pantry"], ["Cayenne", 0.333, "tbsp", "Pantry"], ["Cumin", 0.333, "tbsp", "Pantry"], ["Coriander", 0.333, "tbsp", "Pantry"], ["Crushed fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Salt", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh32', name: "Tzatziki Chicken & Harissa Spiced Rice", page: 32, serves: 8, cal: 470, protein: 49, ing: [["Chicken breast", 48, "oz", "Meat & seafood"], ["Garlic", 8, "clove", "Produce"], ["Oregano", 1, "tbsp", "Pantry"], ["Honey", 1, "tbsp", "Pantry"], ["Olive oil", 3, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Rice", 2.33, "cup", "Bread & grains"], ["Harissa paste", 4, "tbsp", "Pantry"], ["Tomato paste", 1, "tbsp", "Pantry"], ["Chicken bone broth", 3, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["Light sour cream", 5.29, "oz", "Dairy & eggs"], ["Cucumbers", 1, "each", "Produce"], ["Lemons", 1, "each", "Produce"], ["Dill", 1, "bunch", "Produce"], ["Chives", 1, "bunch", "Produce"], ["Garlic powder", 0.333, "tbsp", "Pantry"], ["Cornstarch", 3, "tbsp", "Pantry"], ["Salt", 1.333, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh33', name: "Brisket Queso Mac N’ Cheese", page: 33, serves: 10, cal: 560, protein: 46, ing: [["Flat-cut brisket or chuck roast", 32, "oz", "Meat & seafood"], ["Crushed fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Red enchilada sauce", 0.83, "cup", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Diced green chiles (4 oz cans)", 1.59, "oz", "Canned & dry"], ["Honey", 3, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["American cheese", 4, "slice", "Dairy & eggs"], ["Sharp cheddar", 5.29, "oz", "Dairy & eggs"], ["Nutritional yeast", 0.333, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh34', name: "Avocado Chicken Rice Bowls", page: 34, serves: 9, cal: 505, protein: 42, ing: [["Chicken breast", 48, "oz", "Meat & seafood"], ["Tomatillos", 8, "each", "Produce"], ["Avocado or olive oil", 2, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Lemons", 2, "each", "Produce"], ["Cilantro", 2, "bunch", "Produce"], ["Poblano peppers", 5, "each", "Produce"], ["Jalapeños", 5, "each", "Produce"], ["Garlic", 8, "clove", "Produce"], ["Plain 0% Greek yogurt or skyr", 10.58, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.33, "cup", "Dairy & eggs"], ["Avocados", 2, "each", "Produce"], ["Rice", 3, "cup", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh35', name: "Hawaiian BBQ Chicken Rice Bowls", page: 35, serves: 10, cal: 510, protein: 42, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Sugar-free BBQ sauce", 0, "", "Canned & dry"], ["Soy sauce", 3, "tbsp", "Pantry"], ["Fish sauce", 1, "tbsp", "Pantry"], ["Fresh ginger", 1, "each", "Produce"], ["Pineapple", 1, "each", "Produce"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Rice", 3.5, "cup", "Bread & grains"], ["Cornstarch", 3, "tbsp", "Pantry"]] },
  { id: 'sh36', name: "Spicy Steak Pasta", page: 36, serves: 10, cal: 480, protein: 37, ing: [["Flank or lean steak", 32, "oz", "Meat & seafood"], ["Diced fire-roasted tomatoes (14 oz can)", 1.98, "can", "Canned & dry"], ["Guajillo chiles", 5, "each", "Pantry"], ["Chile de arbol", 4, "each", "Pantry"], ["Soy sauce", 0.667, "tbsp", "Pantry"], ["Honey", 3, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Paprika", 0.667, "tbsp", "Pantry"], ["Shallots", 1, "each", "Produce"], ["Garlic", 8, "clove", "Produce"], ["Plain 0% Greek yogurt or skyr", 10.58, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 2.12, "oz", "Dairy & eggs"], ["Goat cheese", 2.12, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["Red pepper flakes", 0, "", "Pantry"], ["Chives", 1, "bunch", "Produce"], ["Rigatoni", 24, "oz", "Bread & grains"], ["Salt", 1.5, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh37', name: "Chicken Tinga & Green Rice", page: 37, serves: 7, cal: 575, protein: 50, ing: [["Chicken thighs (boneless, skinless)", 24, "oz", "Meat & seafood"], ["Chicken breast", 24, "oz", "Meat & seafood"], ["Olive oil", 3, "tbsp", "Pantry"], ["Onions", 2, "each", "Produce"], ["Garlic", 11, "clove", "Produce"], ["Tomato paste", 1, "tbsp", "Pantry"], ["Diced fire-roasted tomatoes (14 oz can)", 1.99, "can", "Canned & dry"], ["Apple cider vinegar", 3, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Bay leaves", 3, "each", "Pantry"], ["Cotija", 1.76, "oz", "Dairy & eggs"], ["Cilantro", 2, "bunch", "Produce"], ["Oregano", 1.333, "tbsp", "Pantry"], ["Smoked paprika", 0.333, "tbsp", "Pantry"], ["Cumin", 0.167, "tbsp", "Pantry"], ["Rice", 3.33, "cup", "Bread & grains"], ["Chicken bone broth", 2, "cup", "Canned & dry"], ["Jalapeños", 1, "each", "Produce"], ["Avocado or olive oil", 1, "tbsp", "Pantry"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh38', name: "Teriyaki Chicken Rice Bowls", page: 38, serves: 8, cal: 515, protein: 40, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Soy sauce", 7, "tbsp", "Pantry"], ["Honey", 4, "tbsp", "Pantry"], ["Mirin", 4, "tbsp", "Pantry"], ["Ginger purée (tube)", 2, "tbsp", "Pantry"], ["Garlic purée (tube)", 1, "tbsp", "Pantry"], ["Cornstarch", 3, "tbsp", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Light mayo", 8, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 3.53, "oz", "Dairy & eggs"], ["Sriracha", 5, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Short-grain (sushi) rice", 2.5, "cup", "Bread & grains"]] },
  { id: 'sh39', name: "Cheesy Chipotle Chicken Pasta", page: 39, serves: 10, cal: 460, protein: 40, ing: [["Chicken breast", 28, "oz", "Meat & seafood"], ["Adobo sauce", 4, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Chicken bouillon", 0.333, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 21.16, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4.23, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 1.76, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 1.76, "oz", "Dairy & eggs"], ["Honey", 2.5, "tbsp", "Pantry"], ["Chives", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 20, "tbsp", "Pantry"]] },
  { id: 'sh40', name: "Lemon Harissa Chicken Pasta", page: 40, serves: 10, cal: 585, protein: 46, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Onions", 2, "each", "Produce"], ["Harissa paste", 7, "tbsp", "Pantry"], ["Sundried tomatoes", 2.12, "oz", "Canned & dry"], ["Tomato paste", 1, "tbsp", "Pantry"], ["Honey", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Thyme", 0.667, "tbsp", "Pantry"], ["Oregano", 0.667, "tbsp", "Pantry"], ["Garlic powder", 0.333, "tbsp", "Pantry"], ["Lemons", 2, "each", "Produce"], ["Feta", 7.05, "oz", "Dairy & eggs"], ["Whole milk", 2, "cup", "Dairy & eggs"], ["Penne", 24, "oz", "Bread & grains"], ["Tzatziki (store-bought)", 7.05, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 7.05, "oz", "Dairy & eggs"], ["Chives", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh41', name: "Honey Chipotle Chicken Burrito Bowls", page: 41, serves: 7, cal: 530, protein: 48, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Jasmine rice", 2.33, "cup", "Bread & grains"], ["Plain 0% Greek yogurt or skyr", 1.76, "oz", "Dairy & eggs"], ["Pico de gallo", 0, "", "Produce"], ["Cilantro", 2, "bunch", "Produce"], ["Orange juice", 1, "cup", "Dairy & eggs"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Soy sauce", 3, "tbsp", "Pantry"], ["Apple cider vinegar", 2, "tbsp", "Pantry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Honey", 4, "tbsp", "Pantry"], ["Avocado or olive oil", 1, "tbsp", "Pantry"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.5, "tbsp", "Pantry"]] },
  { id: 'sh42', name: "Chorizo Queso Mac N’ Cheese", page: 42, serves: 10, cal: 600, protein: 45, ing: [["Lean ground beef (93–96%)", 32, "oz", "Meat & seafood"], ["Pork chorizo", 8, "oz", "Meat & seafood"], ["Paprika", 1, "tbsp", "Pantry"], ["Oregano", 1, "tbsp", "Pantry"], ["Cumin", 0.333, "tbsp", "Pantry"], ["Red enchilada sauce", 1.5, "cup", "Canned & dry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Adobo sauce", 1, "tbsp", "Pantry"], ["Apple cider vinegar", 3, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 3.53, "oz", "Dairy & eggs"], ["Sharp cheddar", 5.29, "oz", "Dairy & eggs"], ["Cheddar powder", 4, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 1.25, "cup", "Dairy & eggs"], ["Bell peppers", 4, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Cilantro", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.5, "tbsp", "Pantry"]] },
  { id: 'sh43', name: "Lasagna Bowls", page: 43, serves: 10, cal: 480, protein: 44, ing: [["Lean ground beef (93–96%)", 32, "oz", "Meat & seafood"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Crushed tomatoes (28 oz can)", 1.99, "can", "Canned & dry"], ["Chicken bone broth", 4, "cup", "Canned & dry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Basil", 2, "bunch", "Produce"], ["Milk (1% or fat-free)", 0.5, "cup", "Dairy & eggs"], ["2% cottage cheese", 7.05, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 4.23, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 2.12, "oz", "Dairy & eggs"], ["Oven-ready lasagna noodles", 16, "oz", "Bread & grains"], ["Low-fat ricotta", 10.58, "oz", "Dairy & eggs"], ["Salt", 1.5, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh44', name: "Chicken Bacon Ranch Mac N’ Cheese", page: 44, serves: 11, cal: 490, protein: 50, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Turkey bacon", 6, "slice", "Meat & seafood"], ["Ranch seasoning", 1, "packet", "Pantry"], ["Hot honey", 1.333, "tbsp", "Pantry"], ["Dill", 1, "bunch", "Produce"], ["Garlic powder", 0.333, "tbsp", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Sweet onions", 3, "each", "Produce"], ["Jalapeños", 6, "each", "Produce"], ["Garlic", 8, "clove", "Produce"], ["Chicken bone broth", 2, "cup", "Canned & dry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 5.64, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.75, "cup", "Dairy & eggs"], ["Onion powder", 0.333, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Center-cut bacon", 10, "slice", "Meat & seafood"]] },
  { id: 'sh45', name: "Chimichurri Steak Rice Bowls", page: 45, serves: 9, cal: 530, protein: 41, ing: [["Flank or lean steak", 48, "oz", "Meat & seafood"], ["Onions", 2, "each", "Produce"], ["Garlic", 10, "clove", "Produce"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Oregano", 1, "tbsp", "Pantry"], ["Red wine vinegar", 6, "tbsp", "Pantry"], ["Olive oil", 5.333, "tbsp", "Pantry"], ["Pineapple", 1, "each", "Produce"], ["Cilantro", 1, "bunch", "Produce"], ["Jalapeños", 2, "each", "Produce"], ["Short-grain (sushi) rice", 3, "cup", "Bread & grains"], ["Chicken bone broth", 3.75, "cup", "Canned & dry"], ["Turmeric", 1, "tbsp", "Pantry"], ["Salt", 1.833, "tbsp", "Pantry"], ["Black pepper", 0.833, "tbsp", "Pantry"]] },
  { id: 'sh46', name: "Buffalo Chicken & Bacon Mac N’ Cheese", page: 46, serves: 11, cal: 490, protein: 46, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Buffalo wing sauce", 1, "cup", "Canned & dry"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Chicken bouillon", 1, "tbsp", "Pantry"], ["Bell peppers", 3, "each", "Produce"], ["Onions", 2, "each", "Produce"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 1.76, "oz", "Dairy & eggs"], ["Sharp cheddar", 3.53, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 2.12, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.25, "cup", "Dairy & eggs"], ["Honey", 1.5, "tbsp", "Pantry"], ["Center-cut bacon", 18, "slice", "Meat & seafood"]] },
  { id: 'sh47', name: "Korean BBQ Beef Rice Bowls", page: 47, serves: 10, cal: 505, protein: 36, ing: [["Flat-cut brisket or chuck roast", 48, "oz", "Meat & seafood"], ["Soy sauce", 5, "tbsp", "Pantry"], ["Gochujang", 5, "tbsp", "Pantry"], ["Mirin", 3, "tbsp", "Pantry"], ["Honey", 2, "tbsp", "Pantry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Ginger purée (tube)", 1, "tbsp", "Pantry"], ["Rice", 3, "cup", "Bread & grains"], ["Sesame oil", 2, "tbsp", "Pantry"], ["Oyster sauce", 4, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 7.05, "oz", "Dairy & eggs"], ["Chili crisp", 0.667, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 0.167, "cup", "Dairy & eggs"], ["Sesame seeds", 0, "", "Pantry"], ["Green onions", 1, "bunch", "Produce"]] },
  { id: 'sh48', name: "Spicy Chicken Alfredo", page: 48, serves: 10, cal: 525, protein: 46, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Parmesan (Parmigiano Reggiano)", 5.29, "oz", "Dairy & eggs"], ["Garlic", 16, "clove", "Produce"], ["Red pepper flakes", 0.667, "tbsp", "Pantry"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.167, "tbsp", "Pantry"], ["Chicken bone broth", 0.5, "cup", "Canned & dry"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4.23, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["Bell peppers", 5, "each", "Produce"], ["Avocado or olive oil", 0.333, "tbsp", "Pantry"], ["Parsley", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh49', name: "Slow Cooker Chili", page: 49, serves: 8, cal: 445, protein: 44, ing: [["Lean ground beef (93–96%)", 48, "oz", "Meat & seafood"], ["Onions", 3, "each", "Produce"], ["Garlic", 10, "clove", "Produce"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Beef bone broth", 2, "cup", "Canned & dry"], ["Red enchilada sauce", 2, "cup", "Canned & dry"], ["Apple cider vinegar", 3, "tbsp", "Pantry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Black beans (15 oz can)", 1, "can", "Canned & dry"], ["Honey", 1, "tbsp", "Pantry"], ["Ancho chili powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Oregano", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.333, "tbsp", "Pantry"], ["Cinnamon", 0.042, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 3.53, "oz", "Dairy & eggs"], ["Sharp cheddar", 7.05, "oz", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh50', name: "Chili Mac", page: 50, serves: 12, cal: 560, protein: 44, ing: [["Lean ground beef (93–96%)", 48, "oz", "Meat & seafood"], ["Onions", 3, "each", "Produce"], ["Garlic", 10, "clove", "Produce"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Beef bone broth", 2, "cup", "Canned & dry"], ["Red enchilada sauce", 2, "cup", "Canned & dry"], ["Apple cider vinegar", 3, "tbsp", "Pantry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Black beans (15 oz can)", 1, "can", "Canned & dry"], ["Honey", 1, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Ancho chili powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Oregano", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.333, "tbsp", "Pantry"], ["Cinnamon", 0.042, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 7.05, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.75, "cup", "Dairy & eggs"], ["Sharp cheddar", 7.05, "oz", "Dairy & eggs"], ["American cheese", 5, "slice", "Dairy & eggs"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh51', name: "Butter Chicken Chili", page: 51, serves: 7, cal: 390, protein: 47, ing: [["Ground chicken", 48, "oz", "Meat & seafood"], ["Smoked paprika", 3, "tbsp", "Pantry"], ["Cumin", 2, "tbsp", "Pantry"], ["Garam masala", 1, "tbsp", "Pantry"], ["Coriander", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.333, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["Butter", 5, "tbsp", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Onions", 3, "each", "Produce"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Garlic purée (tube)", 3, "tbsp", "Pantry"], ["Ginger purée (tube)", 3, "tbsp", "Pantry"], ["Crushed fire-roasted tomatoes (14 oz can)", 1.99, "can", "Canned & dry"], ["Chicken bone broth", 1, "cup", "Canned & dry"], ["Honey", 1, "tbsp", "Pantry"], ["Lemons", 1, "each", "Produce"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh53', name: "Miso Mac", page: 53, serves: 10, cal: 600, protein: 47, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["White miso paste", 8, "tbsp", "Pantry"], ["Mirin", 3, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onions", 1, "each", "Produce"], ["Lemons", 1, "each", "Produce"], ["Sesame seeds", 0, "", "Pantry"], ["Whole milk", 2.5, "cup", "Dairy & eggs"], ["Sharp cheddar", 8.82, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 1.06, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 3.53, "oz", "Dairy & eggs"], ["Macaroni", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh54', name: "Cheesy Southwestern Chicken Orzo", page: 54, serves: 12, cal: 545, protein: 42, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Taco seasoning", 3, "packet", "Pantry"], ["Chicken bouillon", 1, "tbsp", "Pantry"], ["Diced green chiles (4 oz cans)", 2.12, "oz", "Canned & dry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Chicken bone broth", 2, "cup", "Canned & dry"], ["Cilantro", 1, "bunch", "Produce"], ["Orzo", 24, "oz", "Bread & grains"], ["Amy’s Southwestern Vegetable soup (can)", 6, "can", "Canned & dry"], ["Hot sauce", 0, "", "Pantry"], ["Sharp cheddar", 8.47, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 17.64, "oz", "Dairy & eggs"]] },
  { id: 'sh55', name: "Jalapeño Popper Mac N Cheese", page: 55, serves: 10, cal: 570, protein: 54, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Pickled jalapeños (jar)", 1, "each", "Canned & dry"], ["Jalapeño brine", 2, "tbsp", "Pantry"], ["Chicken bone broth", 2, "cup", "Canned & dry"], ["Sweet onions", 3, "each", "Produce"], ["Jalapeños", 8, "each", "Produce"], ["Turkey bacon", 6, "slice", "Meat & seafood"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 2.82, "oz", "Dairy & eggs"], ["Honey", 2, "tbsp", "Pantry"], ["Parmesan (Parmigiano Reggiano)", 5.29, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.75, "cup", "Dairy & eggs"], ["Garlic powder", 0.25, "tbsp", "Pantry"], ["Onion powder", 0.25, "tbsp", "Pantry"], ["Center-cut bacon", 10, "slice", "Meat & seafood"], ["Chives", 1, "bunch", "Produce"]] },
  { id: 'sh56', name: "Honey Harissa Chicken Rice Bowls", page: 56, serves: 10, cal: 565, protein: 49, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Harissa paste", 10, "tbsp", "Pantry"], ["White miso paste", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Thyme", 0.667, "tbsp", "Pantry"], ["Garlic powder", 0.333, "tbsp", "Pantry"], ["Honey", 3, "tbsp", "Pantry"], ["Lemons", 1, "each", "Produce"], ["Rice", 3, "cup", "Bread & grains"], ["Chicken bone broth", 3.5, "cup", "Canned & dry"], ["Oregano", 0, "", "Pantry"], ["Rosemary", 0, "", "Pantry"], ["Olive oil", 1, "tbsp", "Pantry"], ["Tzatziki (store-bought)", 7.05, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 7.05, "oz", "Dairy & eggs"], ["Feta", 3.53, "oz", "Dairy & eggs"], ["Red onions", 1, "each", "Produce"], ["Avocados", 1, "each", "Produce"], ["Cucumbers", 1, "each", "Produce"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh57', name: "Buffalo Chicken Mac N Cheese", page: 57, serves: 10, cal: 480, protein: 35, ing: [["Chicken thighs (boneless, skinless)", 28, "oz", "Meat & seafood"], ["Buffalo wing sauce", 0.83, "cup", "Canned & dry"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Chicken bouillon", 0.333, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 21.16, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 5.29, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 1.41, "oz", "Dairy & eggs"], ["Cheddar powder", 8, "tbsp", "Pantry"], ["Honey", 3, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 1.25, "cup", "Dairy & eggs"]] },
  { id: 'sh58', name: "Chicken Enchilada Soup", page: 58, serves: 10, cal: 480, protein: 45, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Chili powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Oregano", 0.667, "tbsp", "Pantry"], ["Cayenne", 0.333, "tbsp", "Pantry"], ["Cinnamon", 0.167, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 3.53, "oz", "Dairy & eggs"], ["Sharp cheddar", 7.05, "oz", "Dairy & eggs"], ["Onions", 2, "each", "Produce"], ["Jalapeños", 3, "each", "Produce"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Garlic", 6, "clove", "Produce"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Chicken bone broth", 4, "cup", "Canned & dry"], ["Red enchilada sauce", 2, "cup", "Canned & dry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Diced green chiles (4 oz cans)", 4, "oz", "Canned & dry"], ["Black beans (15 oz can)", 1, "can", "Canned & dry"], ["Canned corn", 15, "oz", "Canned & dry"], ["Hot sauce", 2, "tbsp", "Pantry"], ["Honey", 1.5, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"]] },
  { id: 'sh59', name: "Pasta Bolognese", page: 59, serves: 12, cal: 525, protein: 40, ing: [["Lean ground beef (93–96%)", 48, "oz", "Meat & seafood"], ["Center-cut bacon", 5, "slice", "Meat & seafood"], ["Crushed tomatoes (28 oz can)", 1.99, "can", "Canned & dry"], ["Oregano", 2, "tbsp", "Pantry"], ["Thyme", 1, "tbsp", "Pantry"], ["Red pepper flakes", 1, "tbsp", "Pantry"], ["Cayenne", 0.167, "tbsp", "Pantry"], ["Nutmeg", 0.083, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Butter", 3, "tbsp", "Dairy & eggs"], ["Onions", 3, "each", "Produce"], ["Garlic", 12, "clove", "Produce"], ["Tomato paste", 6, "tbsp", "Pantry"], ["Beef bone broth", 1.89, "cup", "Canned & dry"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Fat-free evaporated milk", 1.5, "cup", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 3.53, "oz", "Dairy & eggs"], ["Honey", 1.5, "tbsp", "Pantry"], ["Bay leaves", 4, "each", "Pantry"], ["Salt", 2, "tbsp", "Pantry"], ["Black pepper", 1, "tbsp", "Pantry"]] },
  { id: 'sh61', name: "Thai Red Curry Peanut Chicken Bowls", page: 61, serves: 10, cal: 595, protein: 48, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Peanut butter", 0.5, "cup", "Canned & dry"], ["Thai red curry paste", 5.333, "tbsp", "Pantry"], ["Soy sauce", 2, "tbsp", "Pantry"], ["Fish sauce", 2, "tbsp", "Pantry"], ["Honey", 2.5, "tbsp", "Pantry"], ["Fresh ginger", 1, "each", "Produce"], ["Garlic", 3, "clove", "Produce"], ["Limes", 3, "each", "Produce"], ["Coconut cream", 0.67, "cup", "Canned & dry"], ["Thai basil", 1, "bunch", "Produce"], ["Short-grain (sushi) rice", 3.25, "cup", "Bread & grains"], ["Chicken bone broth", 4.75, "cup", "Canned & dry"]] },
  { id: 'sh62', name: "Chicken Parmesan Pasta", page: 62, serves: 10, cal: 475, protein: 43, ing: [["Chicken breast", 40, "oz", "Meat & seafood"], ["Crushed tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Garlic", 6, "clove", "Produce"], ["Italian seasoning", 1, "tbsp", "Pantry"], ["Onion powder", 0.333, "tbsp", "Pantry"], ["Red pepper flakes", 0.333, "tbsp", "Pantry"], ["Parmesan (Parmigiano Reggiano)", 5.82, "oz", "Dairy & eggs"], ["2% cottage cheese", 10.58, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["⅓-fat cream cheese", 3.53, "oz", "Dairy & eggs"], ["White miso paste", 1, "tbsp", "Pantry"], ["Basil", 1, "bunch", "Produce"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Salt", 1.5, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh63', name: "Street Taco Chicken & Chipotle Lime Rice", page: 63, serves: 10, cal: 510, protein: 46, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Orange juice", 0.75, "cup", "Dairy & eggs"], ["Limes", 6, "each", "Produce"], ["Soy sauce", 3, "tbsp", "Pantry"], ["Garlic", 6, "clove", "Produce"], ["Cumin", 1.667, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Chili powder", 1, "tbsp", "Pantry"], ["Oregano", 0.667, "tbsp", "Pantry"], ["Honey", 3, "tbsp", "Pantry"], ["Jasmine rice", 3, "cup", "Bread & grains"], ["Chicken bone broth", 5.5, "cup", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Olive oil", 1, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Onions", 2, "each", "Produce"], ["Salt", 2, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh64', name: "Cheesy Chili Crisp Miso Orzo", page: 64, serves: 10, cal: 540, protein: 42, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["White miso paste", 8, "tbsp", "Pantry"], ["Chili crisp", 2, "tbsp", "Pantry"], ["Honey", 2, "tbsp", "Pantry"], ["Mirin", 2, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onions", 1, "each", "Produce"], ["Sesame seeds", 0, "", "Pantry"], ["Whole milk", 1.5, "cup", "Dairy & eggs"], ["Lemons", 1, "each", "Produce"], ["Reduced-fat mozzarella", 7.05, "oz", "Dairy & eggs"], ["Orzo", 24, "oz", "Bread & grains"], ["Green onions", 2, "bunch", "Produce"]] },
  { id: 'sh65', name: "Korean Beef Noodles", page: 65, serves: 7, cal: 500, protein: 36, ing: [["Lean ground beef (93–96%)", 32, "oz", "Meat & seafood"], ["Gochujang", 5, "tbsp", "Pantry"], ["Soy sauce", 3, "tbsp", "Pantry"], ["Sugar-free ketchup", 2, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Rice vinegar", 1, "tbsp", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Honey", 3, "tbsp", "Pantry"], ["Sesame oil", 1.667, "tbsp", "Pantry"], ["Light mayo", 4, "tbsp", "Pantry"], ["Sriracha", 1, "tbsp", "Pantry"], ["Yuzu ponzu", 0.667, "tbsp", "Pantry"], ["Momofuku Sweet & Spicy noodles", 5, "packet", "Bread & grains"]] },
  { id: 'sh66', name: "Red Enchilada Chicken Soup", page: 66, serves: 8, cal: 445, protein: 54, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Red enchilada sauce", 1.75, "cup", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Onions", 1, "each", "Produce"], ["Limes", 1, "each", "Produce"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Honey", 3, "tbsp", "Pantry"], ["Feta", 3.53, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 16.75, "oz", "Dairy & eggs"], ["Whole milk", 1.5, "cup", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Salt", 1.5, "tbsp", "Pantry"]] },
  { id: 'sh67', name: "Japanese Curry", page: 67, serves: 10, cal: 595, protein: 41, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Carrots", 3, "each", "Produce"], ["Yukon gold potatoes", 24.69, "oz", "Produce"], ["Sweet onions", 3, "each", "Produce"], ["Honey", 2, "tbsp", "Pantry"], ["Beef bone broth", 4, "cup", "Canned & dry"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Golden Curry roux", 1, "box", "Canned & dry"], ["Applesauce (unsweetened)", 0.75, "cup", "Canned & dry"], ["Sugar-free ketchup", 3, "tbsp", "Pantry"], ["Short-grain (sushi) rice", 2.5, "cup", "Bread & grains"]] },
  { id: 'sh68', name: "Chili Crisp Orange Chicken Rice Bowls", page: 68, serves: 10, cal: 510, protein: 40, ing: [["Chicken thighs (boneless, skinless)", 64, "oz", "Meat & seafood"], ["Orange juice", 1, "cup", "Dairy & eggs"], ["Soy sauce", 6, "tbsp", "Pantry"], ["Mirin", 3, "tbsp", "Pantry"], ["Chili crisp", 3, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Rice", 2.5, "cup", "Bread & grains"], ["Cornstarch", 1, "tbsp", "Pantry"], ["Orange marmalade", 8, "tbsp", "Pantry"], ["Rice vinegar", 2, "tbsp", "Pantry"], ["Honey", 1, "tbsp", "Pantry"], ["Ginger purée (tube)", 0.5, "tbsp", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Sesame seeds", 0, "", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh69', name: "Meat Lovers Pizza Mac N’ Cheese", page: 69, serves: 10, cal: 610, protein: 55, ing: [["Lean ground beef (93–96%)", 32, "oz", "Meat & seafood"], ["Turkey pepperoni", 4.23, "oz", "Meat & seafood"], ["Onions", 1, "each", "Produce"], ["Tomato sauce", 1.75, "cup", "Canned & dry"], ["Italian seasoning", 1.5, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Sharp cheddar", 3.53, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 3.53, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 3.53, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Prosciutto", 3, "oz", "Meat & seafood"], ["Oregano", 0, "", "Pantry"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 1, "tbsp", "Pantry"]] },
  { id: 'sh71', name: "Brisket Queso Fries", page: 71, serves: 10, cal: 660, protein: 41, ing: [["Flat-cut brisket or chuck roast", 32, "oz", "Meat & seafood"], ["Crushed fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Red enchilada sauce", 0.83, "cup", "Canned & dry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Diced green chiles (4 oz cans)", 2.82, "oz", "Canned & dry"], ["Honey", 3, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["American cheese", 4, "slice", "Dairy & eggs"], ["Sharp cheddar", 5.29, "oz", "Dairy & eggs"], ["Nutritional yeast", 0.333, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Frozen fries", 56.44, "oz", "Frozen"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh73', name: "Italian Beef Sandwiches", page: 73, serves: 10, cal: 670, protein: 50, ing: [["Flat-cut brisket or chuck roast", 64, "oz", "Meat & seafood"], ["Pepperoncini (jar)", 1, "each", "Canned & dry"], ["Chicago-style giardiniera (jar)", 1, "each", "Canned & dry"], ["Italian seasoning", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Honey", 1, "tbsp", "Pantry"], ["Hoagie rolls", 10, "each", "Bread & grains"], ["Provolone", 10, "slice", "Dairy & eggs"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh74', name: "Chili Con Carne", page: 74, serves: 10, cal: 500, protein: 58, ing: [["Flat-cut brisket or chuck roast", 72, "oz", "Meat & seafood"], ["Avocado or olive oil", 3, "tbsp", "Pantry"], ["Onions", 2, "each", "Produce"], ["Garlic", 8, "clove", "Produce"], ["Tomato paste", 4, "tbsp", "Pantry"], ["Modelo Negro beer", 1, "each", "Canned & dry"], ["Worcestershire", 1, "tbsp", "Pantry"], ["Beef bone broth", 1.98, "cup", "Canned & dry"], ["Red enchilada sauce", 0.75, "cup", "Canned & dry"], ["Honey", 1, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Apple cider vinegar", 2, "tbsp", "Pantry"], ["Cornstarch", 2, "tbsp", "Pantry"], ["Cilantro", 2, "bunch", "Produce"], ["Chili powder", 1.5, "tbsp", "Pantry"], ["Ancho chili powder", 1.5, "tbsp", "Pantry"], ["Cumin", 1.5, "tbsp", "Pantry"], ["Oregano", 1, "tbsp", "Pantry"], ["Cinnamon", 0.083, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Plain 0% Greek yogurt or skyr", 26.45, "oz", "Dairy & eggs"], ["Sharp cheddar", 5.29, "oz", "Dairy & eggs"], ["Green onions", 1, "bunch", "Produce"], ["Salt", 1.5, "tbsp", "Pantry"], ["Black pepper", 1, "tbsp", "Pantry"]] },
  { id: 'sh75', name: "Hot Honey Brisket Ragu Pasta", page: 75, serves: 10, cal: 517, protein: 43, ing: [["Flat-cut brisket or chuck roast", 48, "oz", "Meat & seafood"], ["Onions", 2, "each", "Produce"], ["Olive oil", 1, "tbsp", "Pantry"], ["Garlic", 10, "clove", "Produce"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Honey", 5, "tbsp", "Pantry"], ["Red pepper flakes", 2, "tbsp", "Pantry"], ["Crushed fire-roasted tomatoes (14 oz can)", 1.99, "can", "Canned & dry"], ["Beef bone broth", 1.98, "cup", "Canned & dry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Rosemary", 1, "sprig", "Pantry"], ["Thyme", 0, "", "Pantry"], ["Bay leaves", 2, "each", "Pantry"], ["Parmesan (Parmigiano Reggiano)", 0, "", "Dairy & eggs"], ["Chives", 1, "bunch", "Produce"]] },
  { id: 'sh77', name: "Beef Stroganoff Orzo", page: 77, serves: 12, cal: 550, protein: 51, ing: [["Flank or lean steak", 64, "oz", "Meat & seafood"], ["Garlic", 10, "clove", "Produce"], ["Butter", 3, "tbsp", "Dairy & eggs"], ["Onions", 2, "each", "Produce"], ["Frozen mixed mushrooms", 10.58, "oz", "Frozen"], ["Beef bone broth", 4, "cup", "Canned & dry"], ["Dijon mustard", 5.333, "tbsp", "Pantry"], ["Orzo", 32, "oz", "Bread & grains"], ["Plain 0% Greek yogurt or skyr", 16.93, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["Chives", 1, "bunch", "Produce"], ["Cornstarch", 1, "tbsp", "Pantry"]] },
  { id: 'sh78', name: "BBQ Beef Loaded Sweet Potatoes", page: 78, serves: 10, cal: 555, protein: 51, ing: [["Flat-cut brisket or chuck roast", 64, "oz", "Meat & seafood"], ["Dr Pepper (can)", 1.18, "can", "Canned & dry"], ["BBQ seasoning", 3, "tbsp", "Pantry"], ["Worcestershire", 1, "tbsp", "Pantry"], ["Sugar-free ketchup", 4, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Sharp cheddar", 7.05, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["Cornstarch", 1, "tbsp", "Pantry"], ["Honey", 2, "tbsp", "Pantry"], ["Apple cider vinegar", 1.5, "tbsp", "Pantry"], ["Dijon mustard", 0.667, "tbsp", "Pantry"], ["Sweet potatoes", 10, "each", "Produce"], ["Olive oil", 0, "", "Pantry"], ["Green onions", 1, "bunch", "Produce"]] },
  { id: 'sh79', name: "French Onion Pasta", page: 79, serves: 12, cal: 540, protein: 51, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Worcestershire", 5, "tbsp", "Pantry"], ["Garlic", 6, "clove", "Produce"], ["Dijon mustard", 1.333, "tbsp", "Pantry"], ["Thyme", 0.333, "tbsp", "Pantry"], ["Chicken bone broth", 0.5, "cup", "Canned & dry"], ["Rosemary", 0, "", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Chives", 1, "bunch", "Produce"], ["Onions", 4, "each", "Produce"], ["Beef bone broth", 4, "cup", "Canned & dry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Gruyère", 7, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 2.5, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh80', name: "Cheesesteak Pasta", page: 80, serves: 12, cal: 520, protein: 48, ing: [["Flat-cut brisket or chuck roast", 48, "oz", "Meat & seafood"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Beef bone broth", 1, "cup", "Canned & dry"], ["Bell peppers", 4, "each", "Produce"], ["Poblano peppers", 4, "each", "Produce"], ["Jalapeños", 4, "each", "Produce"], ["Sweet onions", 2, "each", "Produce"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 3.33, "oz", "Dairy & eggs"], ["Provolone", 5.33, "slice", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 1, "tbsp", "Pantry"]] },
  { id: 'sh81', name: "Buffalo Chicken Bacon Ranch Rice Bowls", page: 81, serves: 7, cal: 570, protein: 56, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Buffalo wing sauce", 1.08, "cup", "Canned & dry"], ["Soy sauce", 2, "tbsp", "Pantry"], ["Ranch seasoning", 1, "packet", "Pantry"], ["Honey", 2, "tbsp", "Pantry"], ["Cornstarch", 3, "tbsp", "Pantry"], ["Rice", 1.33, "cup", "Bread & grains"], ["Chicken bone broth", 2.33, "cup", "Canned & dry"], ["Green onions", 1, "bunch", "Produce"], ["Plain 0% Greek yogurt or skyr", 7.05, "oz", "Dairy & eggs"], ["Light sour cream", 2.65, "oz", "Dairy & eggs"], ["Dill", 1, "bunch", "Produce"], ["Reduced-fat mozzarella", 4, "oz", "Dairy & eggs"], ["Bacon bits (pre-cooked)", 2.5, "oz", "Meat & seafood"], ["Chives", 1, "bunch", "Produce"]] },
  { id: 'sh82', name: "Broccoli Cheddar Soup Mac N’ Cheese", page: 82, serves: 12, cal: 550, protein: 46, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Onions", 2, "each", "Produce"], ["Garlic", 6, "clove", "Produce"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Dijon mustard", 1.333, "tbsp", "Pantry"], ["Onion powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Smoked paprika", 0.667, "tbsp", "Pantry"], ["Broccoli florets", 14.11, "oz", "Produce"], ["Olive oil", 1, "tbsp", "Pantry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Sharp cheddar", 8.82, "oz", "Dairy & eggs"], ["Cheddar powder", 4, "tbsp", "Pantry"], ["Nutritional yeast", 1, "tbsp", "Pantry"], ["Whole milk", 2.75, "cup", "Dairy & eggs"], ["Lemons", 1.78, "each", "Produce"], ["Baking soda", 0.333, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.667, "tbsp", "Pantry"]] },
  { id: 'sh83', name: "Bacon Cheeseburger Mac N Cheese", page: 83, serves: 13, cal: 535, protein: 47, ing: [["Lean ground beef (93–96%)", 48, "oz", "Meat & seafood"], ["Center-cut bacon", 8, "slice", "Meat & seafood"], ["Onion powder", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Oregano", 1, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Tomatoes", 5.29, "each", "Produce"], ["Sweet relish", 4, "tbsp", "Pantry"], ["Tomato paste", 3, "tbsp", "Pantry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["Sharp cheddar", 5, "oz", "Dairy & eggs"], ["American cheese", 5, "slice", "Dairy & eggs"], ["Milk (1% or fat-free)", 1, "cup", "Dairy & eggs"], ["Onions", 3, "each", "Produce"], ["Beef bone broth", 2, "cup", "Canned & dry"], ["Soy sauce", 0.167, "tbsp", "Pantry"], ["Pasta (any shape)", 24, "oz", "Bread & grains"], ["Chives", 1, "bunch", "Produce"], ["Salt", 1.667, "tbsp", "Pantry"], ["Black pepper", 1, "tbsp", "Pantry"]] },
  { id: 'sh84', name: "3 Cheese Chicken Alfredo", page: 84, serves: 10, cal: 520, protein: 45, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Garlic powder", 0.667, "tbsp", "Pantry"], ["Onion powder", 0.667, "tbsp", "Pantry"], ["Italian seasoning", 0.333, "tbsp", "Pantry"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Garlic", 1, "clove", "Produce"], ["Avocado or olive oil", 0.333, "tbsp", "Pantry"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4.23, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 4.23, "oz", "Dairy & eggs"], ["Asiago", 2.12, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Pasta (any shape)", 23.7, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh85', name: "Sundried Tomato Chicken Alfredo", page: 85, serves: 10, cal: 540, protein: 46, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["San Marzano tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Sundried tomatoes", 3, "oz", "Canned & dry"], ["Olive oil", 1, "tbsp", "Pantry"], ["Oregano", 1, "tbsp", "Pantry"], ["Garlic powder", 1, "tbsp", "Pantry"], ["Red pepper flakes", 1, "tbsp", "Pantry"], ["Parmesan (Parmigiano Reggiano)", 4, "oz", "Dairy & eggs"], ["2% cottage cheese", 28.22, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 1.5, "cup", "Dairy & eggs"], ["Linguine", 24, "oz", "Bread & grains"], ["Salt", 1, "tbsp", "Pantry"], ["Black pepper", 0.333, "tbsp", "Pantry"]] },
  { id: 'sh86', name: "Chicken Taco Bowls", page: 86, serves: 10, cal: 535, protein: 44, ing: [["Chicken thighs (boneless, skinless)", 48, "oz", "Meat & seafood"], ["Taco seasoning", 3, "packet", "Pantry"], ["Red enchilada sauce", 2, "cup", "Canned & dry"], ["Frozen corn", 12, "oz", "Frozen"], ["Black beans (15 oz can)", 1.03, "can", "Canned & dry"], ["Jasmine rice", 2.5, "cup", "Bread & grains"], ["Chicken bone broth", 3.75, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 15.87, "oz", "Dairy & eggs"], ["Limes", 1, "each", "Produce"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Adobo sauce", 1.5, "tbsp", "Pantry"], ["Honey", 1.5, "tbsp", "Pantry"], ["Avocado or olive oil", 0.667, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 0.25, "cup", "Dairy & eggs"], ["Cilantro", 2, "bunch", "Produce"]] },
  { id: 'sh87', name: "Chili Crisp Chicken & Rice", page: 87, serves: 8, cal: 550, protein: 48, ing: [["Chicken breast", 48, "oz", "Meat & seafood"], ["Chili crisp", 7, "tbsp", "Pantry"], ["Honey", 4, "tbsp", "Pantry"], ["Soy sauce", 4, "tbsp", "Pantry"], ["Sriracha", 7, "tbsp", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Short-grain (sushi) rice", 2.5, "cup", "Bread & grains"], ["Chicken bone broth", 3, "cup", "Canned & dry"], ["Light mayo", 3, "tbsp", "Pantry"], ["Plain 0% Greek yogurt or skyr", 5.29, "oz", "Dairy & eggs"], ["Sugar-free ketchup", 2, "tbsp", "Pantry"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Rice vinegar", 2, "tbsp", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Sesame seeds", 0, "", "Pantry"]] },
  { id: 'sh88', name: "Butter Chicken Mac N Cheese", page: 88, serves: 10, cal: 545, protein: 42, ing: [["Chicken breast", 32, "oz", "Meat & seafood"], ["Onions", 2, "each", "Produce"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Garlic purée (tube)", 2, "tbsp", "Pantry"], ["Ginger purée (tube)", 1, "tbsp", "Pantry"], ["Butter", 2, "tbsp", "Dairy & eggs"], ["Crushed fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Sugar or sweetener", 1, "tbsp", "Pantry"], ["Paprika", 2, "tbsp", "Pantry"], ["Chili powder", 1, "tbsp", "Pantry"], ["Spicy curry powder", 1, "tbsp", "Pantry"], ["Cumin", 0.667, "tbsp", "Pantry"], ["Shell pasta", 24, "oz", "Bread & grains"], ["Plain 0% Greek yogurt or skyr", 14.11, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 4.23, "oz", "Dairy & eggs"], ["Sharp cheddar", 8.01, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 2.82, "oz", "Dairy & eggs"], ["Garam masala", 0.333, "tbsp", "Pantry"], ["Cilantro", 1, "bunch", "Produce"], ["Green onions", 1, "bunch", "Produce"], ["Salt", 1, "tbsp", "Pantry"]] }
];
// Dinners: The Original Stealth Health Cookbook (Tom Walsh), 74 of its recipes: sandwiches, wraps, quesadillas,
// pizzas, pasta and rice dishes, and the real meals from the miscellaneous section. Left out: breakfasts, dips, sauces,
// desserts, oats, the burritos (as for meal prep) and the plain honey chipotle chicken (it's the sandwich's filling). The book is scanned images, so each ingredient list was read from
// the page and written here in shopping units, for the whole recipe; `serves` is how many dinners it makes (the book's
// count, or for small pieces like tacos and mini pizzas, how many people the whole batch feeds), with calories and
// protein per dinner. Spices, sauces and oils carry the page's spoon amount in tbsp (0 = "to taste"). Only names, pages,
// servings, nutrition and ingredient amounts are stored; cook from the book.
// Entries can also take a website `link`, a star `rating` and `mins`.
const DINNER_BOOK = [
  { id: 'og9', name: "Crispy Chicken Sandwiches", source: 'Stealth Health Cookbook', page: 9, serves: 2, cal: 440, protein: 50, ing: [["Chicken breast", 12, "oz", "Meat & seafood"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Corn flakes", 1, "box", "Canned & dry"], ["Egg whites (carton)", 0.25, "cup", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 3.2, "oz", "Dairy & eggs"], ["Flour", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Hot sauce", 0, "", "Pantry"], ["Sriracha", 2, "tbsp", "Pantry"], ["Gochujang", 0.33, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"]] },
  { id: 'og18', name: "Buffalo Ranch Chicken Sandwich", source: 'Stealth Health Cookbook', page: 18, serves: 2, cal: 520, protein: 46, ing: [["Chicken breast", 8, "oz", "Meat & seafood"], ["Eggs", 1, "each", "Dairy & eggs"], ["Quest ranch protein chips", 1, "bag", "Canned & dry"], ["Panko breadcrumbs", 1, "oz", "Canned & dry"], ["Buffalo wing sauce", 0.33, "cup", "Canned & dry"], ["Light butter", 3, "tbsp", "Dairy & eggs"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Bolthouse Farms ranch", 2.5, "tbsp", "Pantry"], ["Flour", 1, "tbsp", "Pantry"], ["Honey", 0.5, "tbsp", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og23', name: "Meatball Sub Bread Boat", source: 'Stealth Health Cookbook', page: 23, serves: 5, cal: 480, protein: 43, ing: [["Lean ground beef (93–96%)", 16, "oz", "Meat & seafood"], ["Panko breadcrumbs", 1, "oz", "Canned & dry"], ["Milk (1% or fat-free)", 0.25, "cup", "Dairy & eggs"], ["Eggs", 1, "each", "Dairy & eggs"], ["Onions", 1, "each", "Produce"], ["Bolillo rolls", 5, "each", "Bread & grains"], ["2% cottage cheese", 10.6, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 1.8, "oz", "Dairy & eggs"], ["Provolone", 5, "slice", "Dairy & eggs"], ["Tomato sauce", 0.4, "cup", "Canned & dry"], ["Italian seasoning", 0.5, "tbsp", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Black pepper", 0.33, "tbsp", "Pantry"]] },
  { id: 'og24', name: "Meatball Sub", source: 'Stealth Health Cookbook', page: 24, serves: 6, cal: 350, protein: 34, ing: [["Hot dog buns", 6, "each", "Bread & grains"], ["San Marzano tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Onions", 1, "each", "Produce"], ["Celery", 1, "stalk", "Produce"], ["Carrots", 1, "each", "Produce"], ["Garlic", 9, "clove", "Produce"], ["Provolone", 6, "slice", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 2.1, "oz", "Dairy & eggs"], ["Basil", 1, "bunch", "Produce"], ["Lean ground beef (93–96%)", 24, "oz", "Meat & seafood"], ["Panko breadcrumbs", 1, "oz", "Canned & dry"], ["Milk (1% or fat-free)", 0.33, "cup", "Dairy & eggs"], ["Gochujang", 1, "tbsp", "Pantry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Red pepper flakes", 0.33, "tbsp", "Pantry"], ["Salt", 0.67, "tbsp", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og27', name: "Chipotle Chicken Burger", source: 'Stealth Health Cookbook', page: 27, serves: 1, cal: 450, protein: 48, ing: [["Ground chicken", 6, "oz", "Meat & seafood"], ["Pepper jack", 1, "oz", "Dairy & eggs"], ["Buns (brioche or burger)", 1, "each", "Bread & grains"], ["Butter", 3, "tbsp", "Dairy & eggs"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 1, "oz", "Dairy & eggs"], ["Onions", 1, "each", "Produce"], ["Limes", 1, "each", "Produce"], ["Cumin", 0.42, "tbsp", "Pantry"], ["Smoked paprika", 0.17, "tbsp", "Pantry"], ["Sugar-free ketchup", 0.17, "tbsp", "Pantry"], ["Light mayo", 0.67, "tbsp", "Pantry"], ["Honey", 0.17, "tbsp", "Pantry"], ["Salt", 0.083, "tbsp", "Pantry"], ["Garlic powder", 0.083, "tbsp", "Pantry"]] },
  { id: 'og30', name: "BBQ Bacon Cheeseburgers", source: 'Stealth Health Cookbook', page: 30, serves: 2, cal: 380, protein: 32, ing: [["Lean ground beef (93–96%)", 6, "oz", "Meat & seafood"], ["Turkey bacon", 2, "slice", "Meat & seafood"], ["English muffins", 2, "each", "Bread & grains"], ["Provolone", 2, "slice", "Dairy & eggs"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Sugar-free BBQ sauce", 0.125, "cup", "Canned & dry"], ["Light mayo", 2, "tbsp", "Pantry"], ["Adobo sauce", 0.67, "tbsp", "Pantry"], ["Hot sauce", 0, "", "Pantry"], ["Worcestershire", 0.333, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og31', name: "BBQ Chicken & Mac N Cheese Sandwich", source: 'Stealth Health Cookbook', page: 31, serves: 2, cal: 575, protein: 52, ing: [["Chicken breast", 8, "oz", "Meat & seafood"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Banza mac n cheese (box)", 1, "each", "Bread & grains"], ["2% cottage cheese", 2.8, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.2, "cup", "Dairy & eggs"], ["Sharp cheddar", 1, "oz", "Dairy & eggs"], ["Corn flakes", 1, "box", "Canned & dry"], ["Egg whites (carton)", 0.25, "cup", "Dairy & eggs"], ["Sugar-free BBQ sauce", 0.25, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 3.2, "oz", "Dairy & eggs"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Cheddar powder", 1, "tbsp", "Pantry"], ["Sriracha", 2, "tbsp", "Pantry"], ["Gochujang", 0.33, "tbsp", "Pantry"], ["Honey", 0.33, "tbsp", "Pantry"], ["Flour", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Cayenne", 0, "", "Pantry"], ["Hot sauce", 0, "", "Pantry"]] },
  { id: 'og34', name: "Pizza Burger", source: 'Stealth Health Cookbook', page: 34, serves: 1, cal: 490, protein: 43, ing: [["Buns (brioche or burger)", 1, "each", "Bread & grains"], ["Lean ground beef (93–96%)", 4, "oz", "Meat & seafood"], ["Tomato sauce", 0.2, "cup", "Canned & dry"], ["Reduced-fat mozzarella", 0.7, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.4, "oz", "Dairy & eggs"], ["Turkey pepperoni", 6, "slice", "Meat & seafood"], ["Basil", 1, "bunch", "Produce"], ["Tomato paste", 0.67, "tbsp", "Pantry"], ["Hot honey", 0.33, "tbsp", "Pantry"], ["Bolthouse Farms ranch", 0.67, "tbsp", "Pantry"], ["Oregano", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Dried basil", 0, "", "Pantry"]] },
  { id: 'og40', name: "Creamy Chipotle Chicken Tacos", source: 'Stealth Health Cookbook', page: 40, serves: 3, cal: 684, protein: 68, ing: [["Chicken thighs (boneless, skinless)", 32, "oz", "Meat & seafood"], ["Garlic", 6, "clove", "Produce"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Limes", 3, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Plain 0% Greek yogurt or skyr", 1.8, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.2, "cup", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Tortillas", 6, "each", "Bread & grains"], ["Olive oil", 1, "tbsp", "Pantry"], ["Honey", 2.33, "tbsp", "Pantry"], ["Cumin", 0.67, "tbsp", "Pantry"], ["Smoked paprika", 0.83, "tbsp", "Pantry"], ["Chili powder", 0.67, "tbsp", "Pantry"], ["Light mayo", 1, "tbsp", "Pantry"], ["Adobo sauce", 5, "tbsp", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.17, "tbsp", "Pantry"]] },
  { id: 'og47', name: "Extra Cheesy Cheese Pizza", source: 'Stealth Health Cookbook', page: 47, serves: 1, cal: 820, protein: 55, ing: [["Plain 0% Greek yogurt or skyr", 4.2, "oz", "Dairy & eggs"], ["San Marzano tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Tomato sauce", 0.4, "cup", "Canned & dry"], ["Reduced-fat mozzarella", 3.5, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Flour", 12, "tbsp", "Pantry"], ["Baking powder", 0.5, "tbsp", "Pantry"], ["Tomato paste", 2, "tbsp", "Pantry"], ["Olive oil", 0.33, "tbsp", "Pantry"], ["Italian seasoning", 0.5, "tbsp", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"], ["Red pepper flakes", 0.17, "tbsp", "Pantry"], ["Salt", 0.67, "tbsp", "Pantry"], ["Dried basil", 0, "", "Pantry"], ["Onion powder", 0.33, "tbsp", "Pantry"]] },
  { id: 'og48', name: "Buffalo Chicken & Ranch Flatbread", source: 'Stealth Health Cookbook', page: 48, serves: 1, cal: 560, protein: 66, ing: [["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Buffalo wing sauce", 0.167, "cup", "Canned & dry"], ["Flatbreads", 1, "each", "Bread & grains"], ["Green onions", 1, "bunch", "Produce"], ["2% cottage cheese", 1.8, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 1.8, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.063, "cup", "Dairy & eggs"], ["Bolthouse Farms ranch", 0, "", "Pantry"], ["Honey", 0.33, "tbsp", "Pantry"], ["Worcestershire", 0.333, "tbsp", "Pantry"], ["Cayenne", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"]] },
  { id: 'og49', name: "White Truffle Chicken & Bacon Pizza", source: 'Stealth Health Cookbook', page: 49, serves: 1, cal: 900, protein: 91, ing: [["Plain 0% Greek yogurt or skyr", 4.2, "oz", "Dairy & eggs"], ["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Turkey bacon", 2, "slice", "Meat & seafood"], ["2% cottage cheese", 3.5, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.083, "cup", "Dairy & eggs"], ["Gruyère", 0.7, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Flour", 12, "tbsp", "Pantry"], ["Baking powder", 0.5, "tbsp", "Pantry"], ["White truffle oil", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.17, "tbsp", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Dried basil", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og51', name: "Avocado Cream Flatbread with Chicken & Bacon", source: 'Stealth Health Cookbook', page: 51, serves: 1, cal: 525, protein: 53, ing: [["Chicken thighs (boneless, skinless)", 5, "oz", "Meat & seafood"], ["Turkey bacon", 2, "slice", "Meat & seafood"], ["Avocados", 1, "each", "Produce"], ["Plain 0% Greek yogurt or skyr", 1.8, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.2, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Lemons", 1, "each", "Produce"], ["Tomatoes", 1, "each", "Produce"], ["Flatbreads", 1, "each", "Bread & grains"], ["Balsamic glaze", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"]] },
  { id: 'og56', name: "The Ultimate Flatbread", source: 'Stealth Health Cookbook', page: 56, serves: 1, cal: 485, protein: 40, ing: [["Flatbreads", 1, "each", "Bread & grains"], ["Tomato sauce", 0.4, "cup", "Canned & dry"], ["Pepperoncini (jar)", 1, "each", "Canned & dry"], ["Roasted red peppers (jar)", 1, "each", "Canned & dry"], ["Deli ham", 2, "oz", "Meat & seafood"], ["Reduced-fat mozzarella", 1, "oz", "Dairy & eggs"], ["Turkey pepperoni", 16, "slice", "Meat & seafood"], ["Honey goat cheese", 0.7, "oz", "Dairy & eggs"], ["Hot honey", 1, "tbsp", "Pantry"]] },
  { id: 'og59', name: "Buffalo Chicken Mac N Cheese", source: 'Stealth Health Cookbook', page: 59, serves: 2, cal: 450, protein: 36, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 1.8, "oz", "Dairy & eggs"], ["Laughing Cow cheese wedges", 2, "each", "Dairy & eggs"], ["Buffalo wing sauce", 0.125, "cup", "Canned & dry"], ["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Cheddar powder", 0.33, "tbsp", "Pantry"], ["Ranch seasoning", 0.33, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Ancho chili powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og60', name: "Creamy Bacon Avocado Pasta", source: 'Stealth Health Cookbook', page: 60, serves: 2, cal: 335, protein: 27, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["Center-cut bacon", 1, "slice", "Meat & seafood"], ["Turkey bacon", 2, "slice", "Meat & seafood"], ["Avocados", 1, "each", "Produce"], ["2% cottage cheese", 1.8, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.083, "cup", "Dairy & eggs"], ["Lemons", 1, "each", "Produce"], ["Garlic", 1, "clove", "Produce"], ["Parmesan (Parmigiano Reggiano)", 0.3, "oz", "Dairy & eggs"], ["Chili powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og62', name: "Fettuccine Alfredo", source: 'Stealth Health Cookbook', page: 62, serves: 2, cal: 370, protein: 20, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Pecorino Romano or Gruyère", 0.5, "oz", "Dairy & eggs"], ["Laughing Cow cheese wedges", 1, "each", "Dairy & eggs"], ["Garlic", 1, "clove", "Produce"], ["Lemons", 1, "each", "Produce"], ["Parsley", 1, "bunch", "Produce"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og64', name: "BBQ Chicken & Bacon Mac N Cheese", source: 'Stealth Health Cookbook', page: 64, serves: 2, cal: 460, protein: 51, ing: [["Chicken thighs (boneless, skinless)", 5, "oz", "Meat & seafood"], ["Turkey bacon", 2, "slice", "Meat & seafood"], ["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["Laughing Cow cheese wedges", 1, "each", "Dairy & eggs"], ["Sugar-free BBQ sauce", 0.167, "cup", "Canned & dry"], ["Sharp cheddar", 1, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 1, "oz", "Dairy & eggs"], ["Green onions", 1, "bunch", "Produce"], ["Cheddar powder", 0.67, "tbsp", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og65', name: "Chimichurri Pasta with BBQ Chicken", source: 'Stealth Health Cookbook', page: 65, serves: 2, cal: 620, protein: 44, ing: [["Chicken thighs (boneless, skinless)", 12, "oz", "Meat & seafood"], ["Sugar-free BBQ sauce", 0.125, "cup", "Canned & dry"], ["Pasta (any shape)", 6, "oz", "Bread & grains"], ["Cilantro", 1, "bunch", "Produce"], ["Garlic", 4, "clove", "Produce"], ["Soy sauce", 0.67, "tbsp", "Pantry"], ["Worcestershire", 0.33, "tbsp", "Pantry"], ["Olive oil", 1.33, "tbsp", "Pantry"], ["Red wine vinegar", 3, "tbsp", "Pantry"], ["Red pepper flakes", 0.17, "tbsp", "Pantry"], ["Oregano", 0.25, "tbsp", "Pantry"], ["Honey", 0.5, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Black pepper", 0.08, "tbsp", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"]] },
  { id: 'og67', name: "Chipotle-Style Burrito Bowl", source: 'Stealth Health Cookbook', page: 67, serves: 1, cal: 655, protein: 40, ing: [["Chicken thighs (boneless, skinless)", 4, "oz", "Meat & seafood"], ["Rice", 0.55, "cup", "Bread & grains"], ["Avocados", 1, "each", "Produce"], ["Limes", 1, "each", "Produce"], ["Plain 0% Greek yogurt or skyr", 1.8, "oz", "Dairy & eggs"], ["Sharp cheddar", 0.75, "oz", "Dairy & eggs"], ["Salsa", 0.063, "cup", "Canned & dry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og69', name: "Sweet & Spicy Korean Chicken & Rice", source: 'Stealth Health Cookbook', page: 69, serves: 2, cal: 325, protein: 29, ing: [["Jasmine rice", 0.5, "cup", "Bread & grains"], ["Chicken breast", 8, "oz", "Meat & seafood"], ["Gochugaru (Korean chili flakes)", 1, "tbsp", "Pantry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Rice vinegar", 1, "tbsp", "Pantry"], ["Honey", 1, "tbsp", "Pantry"], ["Sriracha", 0, "", "Pantry"], ["Sesame seeds", 0, "", "Pantry"], ["Green onions", 1, "bunch", "Produce"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Neutral oil", 0.33, "tbsp", "Pantry"]] },
  { id: 'og70', name: "Taco Mac N Cheese", source: 'Stealth Health Cookbook', page: 70, serves: 4, cal: 450, protein: 31, ing: [["Bell peppers", 2, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Lean ground beef (93–96%)", 8, "oz", "Meat & seafood"], ["Pasta (any shape)", 8, "oz", "Bread & grains"], ["2% cottage cheese", 8.5, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 2.8, "oz", "Dairy & eggs"], ["Laughing Cow cheese wedges", 4, "each", "Dairy & eggs"], ["Taco seasoning", 0.5, "packet", "Pantry"], ["Adobo sauce", 1, "tbsp", "Pantry"], ["Cheddar powder", 0.67, "tbsp", "Pantry"]] },
  { id: 'og73', name: "Lemon Pepper Chicken & Rice", source: 'Stealth Health Cookbook', page: 73, serves: 2, cal: 365, protein: 30, ing: [["Rice", 0.55, "cup", "Bread & grains"], ["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Lemons", 1, "each", "Produce"], ["White wine vinegar", 1, "tbsp", "Pantry"], ["Honey", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.17, "tbsp", "Pantry"], ["Red pepper flakes", 0.083, "tbsp", "Pantry"], ["Onion powder", 0.083, "tbsp", "Pantry"], ["Black pepper", 0.083, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"]] },
  { id: 'og75', name: "Queso Chicken & Rice", source: 'Stealth Health Cookbook', page: 75, serves: 2, cal: 777, protein: 56, ing: [["Rice", 1.1, "cup", "Bread & grains"], ["Chicken thighs (boneless, skinless)", 12, "oz", "Meat & seafood"], ["Red onions", 1, "each", "Produce"], ["Canned corn", 1.8, "oz", "Canned & dry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Diced green chiles (4 oz cans)", 1.4, "oz", "Canned & dry"], ["Pickled jalapeños (jar)", 1, "each", "Canned & dry"], ["Red enchilada sauce", 0.25, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 5.3, "oz", "Dairy & eggs"], ["Sharp cheddar", 2, "oz", "Dairy & eggs"], ["⅓-fat cream cheese", 1, "oz", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Taco seasoning", 1, "packet", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"]] },
  { id: 'og76', name: "Queso Steak & Rice", source: 'Stealth Health Cookbook', page: 76, serves: 2, cal: 783, protein: 47, ing: [["Flank or lean steak", 16, "oz", "Meat & seafood"], ["Limes", 3, "each", "Produce"], ["Garlic", 3, "clove", "Produce"], ["Rice", 1.1, "cup", "Bread & grains"], ["Red onions", 1, "each", "Produce"], ["Canned corn", 1.8, "oz", "Canned & dry"], ["Diced fire-roasted tomatoes (14 oz can)", 1, "can", "Canned & dry"], ["Diced green chiles (4 oz cans)", 1.4, "oz", "Canned & dry"], ["Pickled jalapeños (jar)", 1, "each", "Canned & dry"], ["Red enchilada sauce", 0.21, "cup", "Canned & dry"], ["⅓-fat cream cheese", 1, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 5.3, "oz", "Dairy & eggs"], ["Sharp cheddar", 2, "oz", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Olive oil", 0.67, "tbsp", "Pantry"], ["Cumin", 2, "tbsp", "Pantry"], ["Smoked paprika", 1, "tbsp", "Pantry"], ["Oregano", 0.67, "tbsp", "Pantry"], ["Chipotle chili powder", 0.17, "tbsp", "Pantry"], ["Salt", 1, "tbsp", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og79', name: "Chicken Fettuccine Alfredo", source: 'Stealth Health Cookbook', page: 79, serves: 2, cal: 500, protein: 56, ing: [["Chicken breast", 10, "oz", "Meat & seafood"], ["Pasta (any shape)", 4, "oz", "Bread & grains"], ["Parmesan (Parmigiano Reggiano)", 1, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.21, "cup", "Dairy & eggs"], ["2% cottage cheese", 2.8, "oz", "Dairy & eggs"], ["Lemons", 1, "each", "Produce"], ["Parsley", 1, "bunch", "Produce"], ["Olive oil", 0.67, "tbsp", "Pantry"], ["Garlic powder", 0.42, "tbsp", "Pantry"], ["Rosemary", 0.083, "tbsp", "Pantry"], ["Paprika", 0.17, "tbsp", "Pantry"], ["Salt", 0.17, "tbsp", "Pantry"], ["Onion powder", 0.17, "tbsp", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og83', name: "Tomato Basil Bisque", source: 'Stealth Health Cookbook', page: 83, serves: 1, cal: 550, protein: 40, ing: [["San Marzano tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Onions", 1, "each", "Produce"], ["Garlic", 2, "clove", "Produce"], ["Basil", 1, "bunch", "Produce"], ["2% cottage cheese", 7, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.7, "oz", "Dairy & eggs"], ["Smoked paprika", 0.33, "tbsp", "Pantry"], ["Olive oil", 0.67, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og105', name: "Chili Cheese Fries", source: 'Stealth Health Cookbook', page: 105, serves: 1, cal: 800, protein: 59, ing: [["Yukon gold potatoes", 12, "oz", "Produce"], ["2% cottage cheese", 2.8, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Laughing Cow cheese wedges", 2, "each", "Dairy & eggs"], ["Lean ground beef (93–96%)", 6, "oz", "Meat & seafood"], ["Cheddar powder", 0.67, "tbsp", "Pantry"], ["Hot sauce", 0.33, "tbsp", "Pantry"], ["Taco seasoning", 0.5, "packet", "Pantry"], ["Olive oil", 0.33, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og107', name: "Garlic Parmesan Breaded Chicken", source: 'Stealth Health Cookbook', page: 107, serves: 2, cal: 290, protein: 40, ing: [["Chicken breast", 8, "oz", "Meat & seafood"], ["Eggs", 1, "each", "Dairy & eggs"], ["Panko breadcrumbs", 1, "oz", "Canned & dry"], ["Parmesan (Parmigiano Reggiano)", 0.9, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.188, "cup", "Dairy & eggs"], ["White wine vinegar", 2, "tbsp", "Pantry"], ["Flour", 1, "tbsp", "Pantry"], ["Honey", 0.67, "tbsp", "Pantry"], ["Oregano", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.67, "tbsp", "Pantry"], ["Cooking spray", 0, "", "Pantry"], ["Salt", 0.5, "tbsp", "Pantry"], ["Onion powder", 0.17, "tbsp", "Pantry"], ["Black pepper", 0.17, "tbsp", "Pantry"]] },
  { id: 'og10', name: "Air Fryer Creamy Chicken Quesadillas", source: 'Stealth Health Cookbook', page: 10, serves: 2, cal: 305, protein: 29, ing: [["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Plain 0% Greek yogurt or skyr", 2.8, "oz", "Dairy & eggs"], ["Red enchilada sauce", 0.167, "cup", "Canned & dry"], ["Salsa", 0.063, "cup", "Canned & dry"], ["Sharp cheddar", 1, "oz", "Dairy & eggs"], ["Tortillas", 2, "each", "Bread & grains"], ["Taco seasoning", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"]] },
  { id: 'og11', name: "\"Lazy\" Chicken Parmesan Sandwiches", source: 'Stealth Health Cookbook', page: 11, serves: 2, cal: 400, protein: 42, ing: [["English muffins", 2, "each", "Bread & grains"], ["Tomato sauce", 0.5, "cup", "Canned & dry"], ["Chicken thighs (boneless, skinless)", 9, "oz", "Meat & seafood"], ["Reduced-fat mozzarella", 1.5, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Paprika", 0, "", "Pantry"], ["Rosemary", 0, "", "Pantry"], ["Oregano", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og12', name: "Chicken Avocado Sandwiches", source: 'Stealth Health Cookbook', page: 12, serves: 2, cal: 460, protein: 37, ing: [["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Chicken thighs (boneless, skinless)", 10, "oz", "Meat & seafood"], ["Avocados", 1, "each", "Produce"], ["Green enchilada sauce", 0.21, "cup", "Canned & dry"], ["Provolone", 1, "slice", "Dairy & eggs"], ["Hot sauce", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Chipotle chili powder", 0, "", "Pantry"]] },
  { id: 'og13', name: "\"Lazy\" Hot Chicken Sandwiches", source: 'Stealth Health Cookbook', page: 13, serves: 2, cal: 360, protein: 37, ing: [["Chicken thighs (boneless, skinless)", 10, "oz", "Meat & seafood"], ["Coleslaw mix", 1, "bag", "Produce"], ["Bolthouse Farms ranch", 1.5, "tbsp", "Pantry"], ["Hot honey", 0.67, "tbsp", "Pantry"], ["Hot sauce", 2, "tbsp", "Pantry"], ["Light mayo", 1.5, "tbsp", "Pantry"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["English muffins", 2, "each", "Bread & grains"], ["Cayenne", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og14', name: "Chicken Parmesan Wraps", source: 'Stealth Health Cookbook', page: 14, serves: 2, cal: 425, protein: 52, ing: [["Chicken thighs (boneless, skinless)", 10, "oz", "Meat & seafood"], ["Rosemary", 1, "sprig", "Pantry"], ["Basil", 1, "bunch", "Produce"], ["Parmesan (Parmigiano Reggiano)", 1, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 1, "oz", "Dairy & eggs"], ["Flatbreads", 2, "each", "Bread & grains"], ["Tomato sauce", 0.25, "cup", "Canned & dry"], ["2% cottage cheese", 0.7, "oz", "Dairy & eggs"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og15', name: "Chicken Bacon Ranch Quesadillas", source: 'Stealth Health Cookbook', page: 15, serves: 2, cal: 440, protein: 39, ing: [["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Center-cut bacon", 2, "slice", "Meat & seafood"], ["Plain 0% Greek yogurt or skyr", 1.4, "oz", "Dairy & eggs"], ["Bolthouse Farms ranch", 2, "tbsp", "Pantry"], ["Reduced-fat mozzarella", 0.75, "oz", "Dairy & eggs"], ["Tortillas", 2, "each", "Bread & grains"], ["Ranch seasoning", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og16', name: "Ham & Swiss Melt", source: 'Stealth Health Cookbook', page: 16, serves: 1, cal: 340, protein: 26, ing: [["English muffins", 1, "each", "Bread & grains"], ["Swiss cheese", 1, "slice", "Dairy & eggs"], ["Deli ham", 3, "oz", "Meat & seafood"], ["Light mayo", 1, "tbsp", "Pantry"], ["Sriracha", 0.67, "tbsp", "Pantry"]] },
  { id: 'og17', name: "Buffalo Chicken Melt", source: 'Stealth Health Cookbook', page: 17, serves: 2, cal: 410, protein: 35, ing: [["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Buffalo wing sauce", 0.167, "cup", "Canned & dry"], ["Laughing Cow cheese wedges", 2, "each", "Dairy & eggs"], ["Sharp cheddar", 1.4, "oz", "Dairy & eggs"], ["Provolone", 2, "slice", "Dairy & eggs"], ["Bread (sandwich, sub or sourdough)", 4, "slice", "Bread & grains"], ["Light butter", 1.3, "tbsp", "Dairy & eggs"], ["Honey", 0.75, "tbsp", "Pantry"], ["Tomato paste", 1, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og19', name: "Honey Chipotle Chicken Sandwich", source: 'Stealth Health Cookbook', page: 19, serves: 8, cal: 325, protein: 28, ing: [["Chicken thighs (boneless, skinless)", 32, "oz", "Meat & seafood"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["English muffins", 8, "each", "Bread & grains"], ["Light sour cream", 8.5, "oz", "Dairy & eggs"], ["Chives", 1, "bunch", "Produce"], ["Adobo sauce", 4, "tbsp", "Pantry"], ["Worcestershire", 2, "tbsp", "Pantry"], ["Hot honey", 3, "tbsp", "Pantry"], ["Dijon mustard", 0.67, "tbsp", "Pantry"], ["Light mayo", 2.67, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"]] },
  { id: 'og20', name: "Nashville Hot Chicken Sandwich", source: 'Stealth Health Cookbook', page: 20, serves: 2, cal: 500, protein: 49, ing: [["Chicken breast", 12, "oz", "Meat & seafood"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Egg whites (carton)", 0.25, "cup", "Dairy & eggs"], ["Corn flakes", 1, "box", "Canned & dry"], ["Coleslaw mix", 1, "bag", "Produce"], ["Plain 0% Greek yogurt or skyr", 2.1, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Buffalo wing sauce", 0.25, "cup", "Canned & dry"], ["Light butter", 1, "tbsp", "Dairy & eggs"], ["Flour", 0, "", "Pantry"], ["Hot sauce", 0, "", "Pantry"], ["Ranch seasoning", 0, "", "Pantry"], ["Hot honey", 0.33, "tbsp", "Pantry"], ["Brown sugar", 0.67, "tbsp", "Pantry"], ["Smoked paprika", 0.33, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og21', name: "In-N-Out \"Animal Style\" Double-Double", source: 'Stealth Health Cookbook', page: 21, serves: 1, cal: 500, protein: 45, ing: [["Lean ground beef (93–96%)", 5, "oz", "Meat & seafood"], ["Onions", 1, "each", "Produce"], ["American cheese", 2, "slice", "Dairy & eggs"], ["Buns (brioche or burger)", 1, "each", "Bread & grains"], ["Light mayo", 1.33, "tbsp", "Pantry"], ["Sugar-free ketchup", 1.33, "tbsp", "Pantry"], ["Sweet relish", 0.67, "tbsp", "Pantry"], ["White vinegar", 0.08, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og22', name: "Chicken Parmesan Sandwiches", source: 'Stealth Health Cookbook', page: 22, serves: 2, cal: 520, protein: 49, ing: [["Chicken breast", 8, "oz", "Meat & seafood"], ["Eggs", 1, "each", "Dairy & eggs"], ["Quest ranch protein chips", 1, "bag", "Canned & dry"], ["Parmesan (Parmigiano Reggiano)", 0.9, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 1, "oz", "Dairy & eggs"], ["Tomato sauce", 0.5, "cup", "Canned & dry"], ["Light butter", 0.7, "tbsp", "Dairy & eggs"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["Flour", 0.67, "tbsp", "Pantry"], ["Thyme", 0, "", "Pantry"], ["Rosemary", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"]] },
  { id: 'og28', name: "Pepperoni Pizza Panini", source: 'Stealth Health Cookbook', page: 28, serves: 1, cal: 495, protein: 37, ing: [["Bread (sandwich, sub or sourdough)", 2, "slice", "Bread & grains"], ["Turkey pepperoni", 16, "slice", "Meat & seafood"], ["Reduced-fat mozzarella", 1, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Provolone", 1, "slice", "Dairy & eggs"], ["Marinara or pizza sauce", 0.2, "cup", "Canned & dry"], ["Roasted red peppers (jar)", 1, "each", "Canned & dry"], ["Garlic purée (tube)", 0.67, "tbsp", "Pantry"], ["Italian seasoning", 0, "", "Pantry"]] },
  { id: 'og33', name: "Crispy Curry Chicken Sandwich", source: 'Stealth Health Cookbook', page: 33, serves: 4, cal: 445, protein: 47, ing: [["Chicken breast", 20, "oz", "Meat & seafood"], ["Plain 0% Greek yogurt or skyr", 11.3, "oz", "Dairy & eggs"], ["Corn flakes", 1, "box", "Canned & dry"], ["Buns (brioche or burger)", 4, "each", "Bread & grains"], ["Cilantro", 1, "bunch", "Produce"], ["Spicy curry powder", 1.5, "tbsp", "Pantry"], ["Chili powder", 0.67, "tbsp", "Pantry"], ["Cumin", 0.33, "tbsp", "Pantry"], ["Ginger purée (tube)", 0.33, "tbsp", "Pantry"], ["Honey", 1.33, "tbsp", "Pantry"], ["Salt", 1, "tbsp", "Pantry"], ["Cooking spray", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og37', name: "Honey Habanero Chicken Avocado Sliders", source: 'Stealth Health Cookbook', page: 37, serves: 2, cal: 490, protein: 38, ing: [["Chicken thighs (boneless, skinless)", 12, "oz", "Meat & seafood"], ["Avocados", 1, "each", "Produce"], ["Limes", 1, "each", "Produce"], ["Pickled red onions", 0, "", "Canned & dry"], ["Bread (sandwich, sub or sourdough)", 2, "slice", "Bread & grains"], ["Light mayo", 1.5, "tbsp", "Pantry"], ["Habanero hot sauce", 4, "tbsp", "Pantry"], ["Honey", 1.5, "tbsp", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og38', name: "Creamy Buffalo Chicken Quesadillas", source: 'Stealth Health Cookbook', page: 38, serves: 2, cal: 633, protein: 65, ing: [["Chicken thighs (boneless, skinless)", 16, "oz", "Meat & seafood"], ["⅓-fat cream cheese", 2.8, "oz", "Dairy & eggs"], ["Light sour cream", 2.8, "oz", "Dairy & eggs"], ["Buffalo wing sauce", 0.188, "cup", "Canned & dry"], ["Tortillas", 2, "each", "Bread & grains"], ["Pico de gallo", 2, "oz", "Produce"], ["Butter", 0.7, "tbsp", "Dairy & eggs"], ["Habanero hot sauce", 0.5, "tbsp", "Pantry"], ["Smoked paprika", 0.67, "tbsp", "Pantry"], ["Chili powder", 0.67, "tbsp", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"], ["Onion powder", 0.33, "tbsp", "Pantry"]] },
  { id: 'og39', name: "Double Smashburgers", source: 'Stealth Health Cookbook', page: 39, serves: 2, cal: 525, protein: 49, ing: [["Lean ground beef (93–96%)", 12, "oz", "Meat & seafood"], ["Buns (brioche or burger)", 2, "each", "Bread & grains"], ["American cheese", 4, "slice", "Dairy & eggs"], ["Light mayo", 2, "tbsp", "Pantry"], ["Ketchup", 1.5, "tbsp", "Pantry"], ["Dijon mustard", 0.33, "tbsp", "Pantry"], ["Sweet relish", 0.67, "tbsp", "Pantry"], ["White wine vinegar", 0.33, "tbsp", "Pantry"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Lettuce or greens", 1, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Paprika", 0.5, "tbsp", "Pantry"], ["Smoked paprika", 0.5, "tbsp", "Pantry"], ["Brown sugar", 0.25, "tbsp", "Pantry"], ["Cumin", 0.17, "tbsp", "Pantry"], ["Salt", 0.5, "tbsp", "Pantry"], ["Onion powder", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"], ["Black pepper", 0.08, "tbsp", "Pantry"]] },
  { id: 'og41', name: "Lazy Chicken Cordon Bleu Sandwiches", source: 'Stealth Health Cookbook', page: 41, serves: 2, cal: 455, protein: 46, ing: [["Chicken breast", 10, "oz", "Meat & seafood"], ["Deli ham", 1, "oz", "Meat & seafood"], ["Swiss cheese", 2, "slice", "Dairy & eggs"], ["English muffins", 2, "each", "Bread & grains"], ["Light mayo", 3, "tbsp", "Pantry"], ["Hot sauce", 1.5, "tbsp", "Pantry"], ["Dijon mustard", 0.33, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og42', name: "Caramelized Onion Patty Melt", source: 'Stealth Health Cookbook', page: 42, serves: 1, cal: 540, protein: 54, ing: [["Butter", 1.5, "tbsp", "Dairy & eggs"], ["Onions", 3, "each", "Produce"], ["Beef bone broth", 2, "cup", "Canned & dry"], ["Lean ground beef (93–96%)", 6, "oz", "Meat & seafood"], ["Bread (sandwich, sub or sourdough)", 2, "slice", "Bread & grains"], ["American cheese", 1, "slice", "Dairy & eggs"], ["Light mayo", 1.5, "tbsp", "Pantry"], ["Sugar-free ketchup", 1, "tbsp", "Pantry"], ["Sweet relish", 0.17, "tbsp", "Pantry"], ["Soy sauce", 0.167, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og45', name: "Flatbread Pepperoni Pizza", source: 'Stealth Health Cookbook', page: 45, serves: 1, cal: 420, protein: 30, ing: [["Flatbreads", 1, "each", "Bread & grains"], ["Tomato sauce", 0.33, "cup", "Canned & dry"], ["Roasted red peppers (jar)", 1, "each", "Canned & dry"], ["2% cottage cheese", 1.4, "oz", "Dairy & eggs"], ["Pecorino Romano or Gruyère", 0.5, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Turkey pepperoni", 12, "slice", "Meat & seafood"], ["Habanero hot sauce", 0.33, "tbsp", "Pantry"], ["Oregano", 0, "", "Pantry"], ["Dried basil", 0, "", "Pantry"]] },
  { id: 'og46', name: "\"Lazy\" Personal Pizzas", source: 'Stealth Health Cookbook', page: 46, serves: 1, cal: 810, protein: 54, ing: [["English muffins", 3, "each", "Bread & grains"], ["Tomato sauce", 0.6, "cup", "Canned & dry"], ["2% cottage cheese", 2.8, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.7, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 3, "oz", "Dairy & eggs"], ["Italian seasoning", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"]] },
  { id: 'og50', name: "Buffalo Ranch Mini Pizzas", source: 'Stealth Health Cookbook', page: 50, serves: 1, cal: 720, protein: 72, ing: [["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Buffalo wing sauce", 0.25, "cup", "Canned & dry"], ["Bolthouse Farms ranch", 3, "tbsp", "Pantry"], ["English muffins", 2, "each", "Bread & grains"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Reduced-fat mozzarella", 2, "oz", "Dairy & eggs"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og52', name: "Taco Pizza", source: 'Stealth Health Cookbook', page: 52, serves: 1, cal: 570, protein: 51, ing: [["Tortillas", 1, "each", "Bread & grains"], ["Lean ground beef (93–96%)", 5, "oz", "Meat & seafood"], ["Taco seasoning", 0.5, "packet", "Pantry"], ["Red enchilada sauce", 0.25, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 0.9, "oz", "Dairy & eggs"], ["Sharp cheddar", 1, "oz", "Dairy & eggs"], ["Pico de gallo", 2.1, "oz", "Produce"], ["Hot sauce", 0, "", "Pantry"], ["Bolthouse Farms cilantro avocado dressing", 1.33, "tbsp", "Pantry"]] },
  { id: 'og53', name: "\"Lazy\" Pepperoni Pizzas", source: 'Stealth Health Cookbook', page: 53, serves: 1, cal: 780, protein: 54, ing: [["English muffins", 3, "each", "Bread & grains"], ["Marinara or pizza sauce", 0.5, "cup", "Canned & dry"], ["Reduced-fat mozzarella", 2, "oz", "Dairy & eggs"], ["Turkey pepperoni", 18, "slice", "Meat & seafood"], ["Parmesan (Parmigiano Reggiano)", 0.4, "oz", "Dairy & eggs"], ["Hot honey", 0.67, "tbsp", "Pantry"], ["Hot sauce", 1, "tbsp", "Pantry"], ["Oregano", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"], ["Dried basil", 0, "", "Pantry"]] },
  { id: 'og54', name: "Flatbread Creamy Chicken Enchilada", source: 'Stealth Health Cookbook', page: 54, serves: 1, cal: 475, protein: 58, ing: [["Chicken breast", 5, "oz", "Meat & seafood"], ["2% cottage cheese", 2.1, "oz", "Dairy & eggs"], ["Sharp cheddar", 0.7, "oz", "Dairy & eggs"], ["Flatbreads", 1, "each", "Bread & grains"], ["Red enchilada sauce", 0.125, "cup", "Canned & dry"], ["Habanero hot sauce", 1, "tbsp", "Pantry"], ["Bolthouse Farms cilantro avocado dressing", 1, "tbsp", "Pantry"], ["Olive oil", 0.33, "tbsp", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og55', name: "Hot Honey Pepperoni Pizza", source: 'Stealth Health Cookbook', page: 55, serves: 1, cal: 850, protein: 60, ing: [["Plain 0% Greek yogurt or skyr", 4.2, "oz", "Dairy & eggs"], ["Tomato sauce", 0.4, "cup", "Canned & dry"], ["2% cottage cheese", 2.6, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 2.1, "oz", "Dairy & eggs"], ["Turkey pepperoni", 15, "slice", "Meat & seafood"], ["Flour", 12, "tbsp", "Pantry"], ["Baking powder", 0.5, "tbsp", "Pantry"], ["Hot honey", 1.33, "tbsp", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Dried basil", 0, "", "Pantry"]] },
  { id: 'og58', name: "Classic Mac N Cheese", source: 'Stealth Health Cookbook', page: 58, serves: 2, cal: 340, protein: 20, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["Sharp cheddar", 0.7, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.2, "oz", "Dairy & eggs"], ["Light butter", 1, "tbsp", "Dairy & eggs"], ["Cheddar powder", 0.67, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og61', name: "Hatch Chile White Mac N Cheese", source: 'Stealth Health Cookbook', page: 61, serves: 3, cal: 470, protein: 29, ing: [["Pasta (any shape)", 8, "oz", "Bread & grains"], ["2% cottage cheese", 8.5, "oz", "Dairy & eggs"], ["White cheddar", 1.5, "oz", "Dairy & eggs"], ["Laughing Cow cheese wedges", 2, "each", "Dairy & eggs"], ["Green enchilada sauce", 0.063, "cup", "Canned & dry"], ["Diced green chiles (4 oz cans)", 1.6, "oz", "Canned & dry"], ["Sharp cheddar", 0.5, "oz", "Dairy & eggs"], ["Quest chili lime protein chips", 1, "bag", "Canned & dry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og63', name: "Mexican-Italian Chicken & Rice", source: 'Stealth Health Cookbook', page: 63, serves: 2, cal: 350, protein: 28, ing: [["Chicken thighs (boneless, skinless)", 5, "oz", "Meat & seafood"], ["Orzo", 4, "oz", "Bread & grains"], ["Hot sauce", 1.33, "tbsp", "Pantry"], ["⅓-fat cream cheese", 1.4, "oz", "Dairy & eggs"], ["Limes", 1, "each", "Produce"], ["Bolthouse Farms cilantro avocado dressing", 1.33, "tbsp", "Pantry"], ["Cumin", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og66', name: "Creamy Southwestern Chicken & Veggie Orzo", source: 'Stealth Health Cookbook', page: 66, serves: 2, cal: 550, protein: 39, ing: [["Orzo", 4, "oz", "Bread & grains"], ["Amy’s Southwestern Vegetable soup (can)", 1, "can", "Canned & dry"], ["Chicken bone broth", 0.5, "cup", "Canned & dry"], ["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Sharp cheddar", 1.5, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 2.8, "oz", "Dairy & eggs"], ["Hot sauce", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Cumin", 0, "", "Pantry"], ["Cinnamon", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og68', name: "Chipotle Cheddar Mac N Cheese", source: 'Stealth Health Cookbook', page: 68, serves: 2, cal: 360, protein: 25, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["Pepper jack", 0.7, "oz", "Dairy & eggs"], ["Sharp cheddar", 0.5, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.083, "cup", "Dairy & eggs"], ["Chipotle peppers in adobo (7 oz can)", 1, "can", "Canned & dry"], ["Cheddar powder", 0.33, "tbsp", "Pantry"], ["Lemons", 1, "each", "Produce"], ["Chili powder", 0.042, "tbsp", "Pantry"], ["Garlic powder", 0.083, "tbsp", "Pantry"]] },
  { id: 'og71', name: "Spicy Chicken Alfredo", source: 'Stealth Health Cookbook', page: 71, serves: 2, cal: 340, protein: 28, ing: [["Chicken thighs (boneless, skinless)", 5, "oz", "Meat & seafood"], ["Pasta (any shape)", 4, "oz", "Bread & grains"], ["2% cottage cheese", 4.2, "oz", "Dairy & eggs"], ["Roasted red peppers (jar)", 1, "each", "Canned & dry"], ["Pecorino Romano or Gruyère", 0.5, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.5, "oz", "Dairy & eggs"], ["Tomato paste", 0.67, "tbsp", "Pantry"], ["Habanero hot sauce", 0.67, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Red pepper flakes", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og74', name: "Pasta with Meat Sauce", source: 'Stealth Health Cookbook', page: 74, serves: 2, cal: 350, protein: 32, ing: [["Olive oil", 1, "tbsp", "Pantry"], ["San Marzano tomatoes (28 oz can)", 1, "can", "Canned & dry"], ["Sweet onions", 1, "each", "Produce"], ["Garlic", 4, "clove", "Produce"], ["Pasta (any shape)", 4, "oz", "Bread & grains"], ["Lean ground beef (93–96%)", 4, "oz", "Meat & seafood"], ["Turkey bacon", 1, "slice", "Meat & seafood"], ["Milk (1% or fat-free)", 0.125, "cup", "Dairy & eggs"], ["Pecorino Romano or Gruyère", 0.4, "oz", "Dairy & eggs"], ["Tomato sauce", 0.5, "cup", "Canned & dry"], ["Basil", 1, "bunch", "Produce"], ["Parmesan (Parmigiano Reggiano)", 0.3, "oz", "Dairy & eggs"], ["Smoked paprika", 0.33, "tbsp", "Pantry"], ["Salt", 0.75, "tbsp", "Pantry"], ["Garlic powder", 0.33, "tbsp", "Pantry"], ["Onion powder", 0.33, "tbsp", "Pantry"]] },
  { id: 'og77', name: "Chicken Burrito Bowls", source: 'Stealth Health Cookbook', page: 77, serves: 2, cal: 840, protein: 61, ing: [["Rice", 1.1, "cup", "Bread & grains"], ["Chicken thighs (boneless, skinless)", 16, "oz", "Meat & seafood"], ["Avocados", 1, "each", "Produce"], ["Green enchilada sauce", 0.125, "cup", "Canned & dry"], ["Plain 0% Greek yogurt or skyr", 1.8, "oz", "Dairy & eggs"], ["Pepper jack", 1, "oz", "Dairy & eggs"], ["Cilantro", 1, "bunch", "Produce"], ["Hot sauce", 0, "", "Pantry"], ["Cumin", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og78', name: "Spicy Tuna Poke Bowls", source: 'Stealth Health Cookbook', page: 78, serves: 3, cal: 530, protein: 44, ing: [["Short-grain (sushi) rice", 0.75, "cup", "Bread & grains"], ["Sushi-grade tuna", 16, "oz", "Meat & seafood"], ["Onions", 1, "each", "Produce"], ["Mangoes", 1, "each", "Produce"], ["Green onions", 1, "bunch", "Produce"], ["Crispy fried shallots", 0.75, "cup", "Canned & dry"], ["Soy sauce", 2, "tbsp", "Pantry"], ["Yuzu ponzu", 1.33, "tbsp", "Pantry"], ["Sesame oil", 0.67, "tbsp", "Pantry"], ["Honey", 0.5, "tbsp", "Pantry"], ["Light mayo", 2, "tbsp", "Pantry"], ["Gochujang", 1, "tbsp", "Pantry"], ["Sriracha", 0.67, "tbsp", "Pantry"]] },
  { id: 'og80', name: "Creamy Cajun Chicken Alfredo", source: 'Stealth Health Cookbook', page: 80, serves: 2, cal: 545, protein: 56, ing: [["Pasta (any shape)", 4, "oz", "Bread & grains"], ["⅓-fat cream cheese", 2, "oz", "Dairy & eggs"], ["Parmesan (Parmigiano Reggiano)", 0.7, "oz", "Dairy & eggs"], ["Reduced-fat mozzarella", 1.5, "oz", "Dairy & eggs"], ["Milk (1% or fat-free)", 0.63, "cup", "Dairy & eggs"], ["Parsley", 1, "bunch", "Produce"], ["Chives", 1, "bunch", "Produce"], ["Chicken breast", 6, "oz", "Meat & seafood"], ["Lemons", 1, "each", "Produce"], ["Andouille chicken sausage", 1, "each", "Meat & seafood"], ["Cajun seasoning", 0.67, "tbsp", "Pantry"], ["Olive oil", 0.33, "tbsp", "Pantry"], ["Salt", 0, "", "Pantry"]] },
  { id: 'og81', name: "Chicken & Cheese Grits", source: 'Stealth Health Cookbook', page: 81, serves: 1, cal: 500, protein: 48, ing: [["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Instant cheddar grits (packets)", 2, "each", "Bread & grains"], ["Velveeta shreds or reduced-fat cheddar", 1, "oz", "Dairy & eggs"], ["Plain 0% Greek yogurt or skyr", 1, "oz", "Dairy & eggs"], ["Cajun seasoning", 0.33, "tbsp", "Pantry"], ["Hot honey", 0.5, "tbsp", "Pantry"], ["Nutritional yeast", 1, "tbsp", "Pantry"], ["Hot sauce", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og93', name: "Sweet & Spicy Chicken Avocado Soup", source: 'Stealth Health Cookbook', page: 93, serves: 1, cal: 690, protein: 52, ing: [["Chicken thighs (boneless, skinless)", 8, "oz", "Meat & seafood"], ["Amy’s Southwestern Vegetable soup (can)", 1, "can", "Canned & dry"], ["Avocados", 1, "each", "Produce"], ["Plain 0% Greek yogurt or skyr", 1.4, "oz", "Dairy & eggs"], ["Hot honey", 1, "tbsp", "Pantry"], ["Ancho chili powder", 0, "", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og94', name: "Crispy Chicken Tenders", source: 'Stealth Health Cookbook', page: 94, serves: 2, cal: 432, protein: 66, ing: [["Chicken breast", 24, "oz", "Meat & seafood"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Egg whites (carton)", 0.5, "cup", "Dairy & eggs"], ["Corn flakes", 1, "box", "Canned & dry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Chicken seasoning", 0, "", "Pantry"], ["Cornstarch", 5, "tbsp", "Pantry"]] },
  { id: 'og95', name: "Buffalo Chicken Strips", source: 'Stealth Health Cookbook', page: 95, serves: 1, cal: 770, protein: 93, ing: [["Chicken breast", 10, "oz", "Meat & seafood"], ["Eggs", 1, "each", "Dairy & eggs"], ["Quest ranch protein chips", 1, "bag", "Canned & dry"], ["Panko breadcrumbs", 1, "oz", "Canned & dry"], ["Buffalo wing sauce", 0.4, "cup", "Canned & dry"], ["Light butter", 2, "tbsp", "Dairy & eggs"], ["Light mayo", 1.33, "tbsp", "Pantry"], ["Hot sauce", 1, "tbsp", "Pantry"], ["Flour", 1, "tbsp", "Pantry"], ["Baking powder", 0.17, "tbsp", "Pantry"], ["Honey", 0.5, "tbsp", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"]] },
  { id: 'og97', name: "Sweet & Spicy Asian Wings", source: 'Stealth Health Cookbook', page: 97, serves: 5, cal: 305, protein: 39, ing: [["Chicken drumsticks", 5, "each", "Meat & seafood"], ["Baking powder", 1, "tbsp", "Pantry"], ["Garlic powder", 0.5, "tbsp", "Pantry"], ["Onion powder", 0.5, "tbsp", "Pantry"], ["Honey", 2, "tbsp", "Pantry"], ["Gochujang", 1.5, "tbsp", "Pantry"], ["Soy sauce", 1, "tbsp", "Pantry"], ["Rice vinegar", 0.67, "tbsp", "Pantry"], ["Mirin", 0.67, "tbsp", "Pantry"], ["Sesame oil", 0.33, "tbsp", "Pantry"], ["Sriracha", 1, "tbsp", "Pantry"], ["Salt", 0.33, "tbsp", "Pantry"], ["Black pepper", 0, "", "Pantry"]] },
  { id: 'og101', name: "Chicken Tostadas", source: 'Stealth Health Cookbook', page: 101, serves: 1, cal: 480, protein: 48, ing: [["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Tortillas", 3, "each", "Bread & grains"], ["Laughing Cow cheese wedges", 2, "each", "Dairy & eggs"], ["Pico de gallo", 2, "oz", "Produce"], ["Cilantro", 1, "bunch", "Produce"], ["Hot sauce", 0, "", "Pantry"], ["Cumin", 0, "", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"], ["Cooking spray", 0, "", "Pantry"]] },
  { id: 'og102', name: "Massive Roasted Chicken Salad", source: 'Stealth Health Cookbook', page: 102, serves: 1, cal: 715, protein: 78, ing: [["Lettuce or greens", 1, "each", "Produce"], ["Bell peppers", 4, "each", "Produce"], ["Onions", 1, "each", "Produce"], ["Chicken bone broth", 2, "cup", "Canned & dry"], ["Chicken breast", 10, "oz", "Meat & seafood"], ["Balsamic vinegar", 2, "tbsp", "Pantry"], ["Olive oil", 0.33, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og103', name: "Loaded Buffalo Ranch Fries", source: 'Stealth Health Cookbook', page: 103, serves: 1, cal: 590, protein: 44, ing: [["Frozen fries", 6, "oz", "Frozen"], ["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Buffalo wing sauce", 0.167, "cup", "Canned & dry"], ["Bolthouse Farms ranch", 1.33, "tbsp", "Pantry"], ["Reduced-fat mozzarella", 0.7, "oz", "Dairy & eggs"], ["Pickles (jar)", 1, "each", "Canned & dry"], ["Green onions", 1, "bunch", "Produce"], ["Worcestershire", 0.333, "tbsp", "Pantry"], ["Smoked paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Black pepper", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] },
  { id: 'og104', name: "Loaded Enchilada Fries", source: 'Stealth Health Cookbook', page: 104, serves: 1, cal: 620, protein: 49, ing: [["Frozen fries", 6, "oz", "Frozen"], ["Chicken thighs (boneless, skinless)", 6, "oz", "Meat & seafood"], ["Sharp cheddar", 0.7, "oz", "Dairy & eggs"], ["Pico de gallo", 2, "oz", "Produce"], ["2% cottage cheese", 1.4, "oz", "Dairy & eggs"], ["Red enchilada sauce", 0.083, "cup", "Canned & dry"], ["Hot sauce", 0.33, "tbsp", "Pantry"], ["Bolthouse Farms cilantro avocado dressing", 1.33, "tbsp", "Pantry"], ["Chili powder", 0, "", "Pantry"], ["Paprika", 0, "", "Pantry"], ["Salt", 0, "", "Pantry"], ["Garlic powder", 0, "", "Pantry"], ["Onion powder", 0, "", "Pantry"]] }
];
function mealById(id) { return DINNER_BOOK.filter(function (m) { return m.id === id; })[0]; }
function prepById(id) { return PREP_BOOK.filter(function (m) { return m.id === id; })[0]; }
// "What I have" matching: loose word match, so "chicken" finds "Chicken breast" and "tomato" finds "Cherry tomatoes".
const FOOD_WORDS = new Map(); // recipe and item names are split into words over and over (matching, suggestions)
function foodWords(x) {
  const key = String(x || ''); let w = FOOD_WORDS.get(key); if (!w) { w = splitFoodWords(key); if (FOOD_WORDS.size > 20000) FOOD_WORDS.clear(); FOOD_WORDS.set(key, w); } return w;
}
function splitFoodWords(x) {
  return String(x || '').toLowerCase().replace(/\(.*?\)/g, ' ').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 1; })
    .map(function (w) { return /ies$/.test(w) ? w.slice(0, -3) + 'y' : /oes$/.test(w) ? w.slice(0, -2) : /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; });
}
function haveMatch(name, have) {
  const nw = foodWords(name); if (!nw.length) return false;
  return (have || []).some(function (h) { const hw = foodWords(h); return hw.length > 0 && (hw.every(function (w) { return nw.indexOf(w) >= 0; }) || nw.every(function (w) { return hw.indexOf(w) >= 0; })); });
}
function buyNames(ing) { return ing.filter(function (g) { return g[2] && g[3] !== 'Pantry'; }).map(function (g) { return g[0]; }); } // pantry staples don't count
// Score a dinner against what's already in the week: +2 for each ingredient you have, +1.5 for each one already being
// bought for another day or the meal prep, -1 for each new thing to buy. A little randomness keeps weeks varied.
function dinnerScore(m, have, bought, R) {
  return buyNames(m.ing).reduce(function (t, n) { return t + (haveMatch(n, have) ? 2 : bought.indexOf(n) >= 0 ? 1.5 : -1); }, 0) + R() * 1.5;
}
function prepNames(prep) { return [].concat.apply([], (prep || []).map(function (x) { const r = prepById(x.id); return r ? buyNames(r.ing) : []; })); }
// 7 dinners (fewer if the book is small), no meal twice, chosen one at a time to share ingredients with each other, the meal prep and what you have.
function planDinners(R, have, prep) {
  R = R || Math.random; const left = DINNER_BOOK.slice(); const out = []; const bought = prepNames(prep);
  for (let i = 0; i < Math.min(7, DINNER_BOOK.length); i++) {
    let best = 0, bs = -1e9; left.forEach(function (m, j) { const sc = dinnerScore(m, have, bought, R); if (sc > bs) { bs = sc; best = j; } });
    const m = left.splice(best, 1)[0]; out.push(m.id); buyNames(m.ing).forEach(function (n) { bought.push(n); });
  }
  return out;
}
// have: items you said you have, remembered as { 'Ingredient name': 'YYYY-MM-DD' }. haveOk: the ones you've confirmed
// for the current plan. A remembered item that shows up in a new plan asks "Still have this?" before leaving the list.
function recipeSub(r) { return [r.mine ? 'My recipe' : '', r.edited ? 'Edited' : '', r.page ? 'p. ' + r.page : '', r.cal ? r.cal + ' cal, ' + r.protein + 'g protein' : '', r.rating ? r.rating + '★' : '', 'makes ' + r.serves].filter(Boolean).join(' · '); }
// Directory groups, by the main meat (the one with the most ounces): Chicken, Beef, Pork, Turkey, Seafood, Meatless.
const MEAT_GROUPS = [['Chicken', /chicken/i], ['Beef', /beef|steak|brisket|chuck/i], ['Pork', /pork|bacon(?!.*turkey)|ham\b|chorizo|prosciutto/i], ['Turkey', /turkey/i], ['Seafood', /tuna|shrimp|salmon|cod|fish/i]];
const RECIPE_GROUP = new WeakMap(); // a recipe's group never changes (edited recipes are new objects)
function recipeGroup(r) { let g = RECIPE_GROUP.get(r); if (!g) { g = findGroup(r); RECIPE_GROUP.set(r, g); } return g; }
function findGroup(r) {
  let best = null, oz = -1;
  r.ing.forEach(function (g) { if (g[3] !== 'Meat & seafood') return; const q = g[2] === 'oz' ? g[1] : g[2] === 'slice' ? g[1] * 0.5 : g[1] * 4; if (q > oz) { oz = q; best = g[0]; } });
  if (!best) return 'Meatless';
  const m = MEAT_GROUPS.filter(function (x) { return x[1].test(best) && !(x[0] === 'Pork' && /turkey/i.test(best)); })[0];
  return m ? m[0] : 'Chicken';
}
// Dinner ideas that go with what's already picked: +2 per ingredient you have, +1.5 per ingredient already on the list
// (picked dinners and the meal prep), -1 per new item; best first. Returns [{ m, shared: [names] }].
function suggestDinners(food, n, gl) {
  const picked = food.dinner || []; if (!picked.length) return [];
  const bought = prepNames(food.prep).concat([].concat.apply([], picked.map(function (id) { const m = mealById(id); return m ? buyNames(m.ing) : []; })));
  const have = haveNames(food);
  // packages with a good amount left over (a quarter pack or more): dinners that use them up rank first
  const left = {}; (gl || groceryList(food)).forEach(function (x) { if (x.lots && !x.have) left[x.name] = x; });
  return DINNER_BOOK.filter(function (m) { return picked.indexOf(m.id) < 0 && !(food.hidden || {})[m.id]; }).map(function (m) {
    const items = buyNames(m.ing); const shared = items.filter(function (x) { return bought.indexOf(x) >= 0 || haveMatch(x, have); });
    const uses = []; let bonus = 0;
    m.ing.forEach(function (g) { const x = left[g[0]]; if (!x || !g[2]) return; const need = g[1] * (g[2] === 'cup' ? 16 : 1) * food.people / m.serves;
      uses.push(g[0]); bonus += need <= x.left + 1e-6 ? 2 : 0.5; });
    return { m: m, shared: shared, uses: uses, sc: bonus + items.reduce(function (t, x) { return t + (haveMatch(x, have) ? 2 : bought.indexOf(x) >= 0 ? 1.5 : -1); }, 0) };
  }).sort(function (a, b) { return b.sc - a.sc || (a.m.name < b.m.name ? -1 : 1); }).slice(0, n || 5);
}
function freshFood() { return { week: weekKey(TODAY), people: 1, dinner: null, prep: [], got: {}, have: {}, haveOk: {}, fav: {}, hidden: {}, mine: [], edits: {} }; }
function haveNames(f) { return Object.keys(f.have || {}); }
// Older saves (lunch + dinner plan) keep their dinners; lunches now come from meal prep.
function migrateFood(f) {
  syncMine(f && Array.isArray(f.mine) ? f.mine : []); // my recipes join the books before picks are checked
  syncEdits(f && f.edits && typeof f.edits === 'object' ? f.edits : {});
  if (!f) return freshFood();
  if (f.plan) return Object.assign(freshFood(), { people: f.people || 1 }); // the old written-in-app meals were removed
  const din = f.dinner && f.dinner.every(function (id) { return mealById(id); }) ? f.dinner : null;
  return Object.assign(freshFood(), f, { dinner: din, prep: (f.prep || []).filter(function (x) { return prepById(x.id); }).slice(0, 1), fav: f.fav || {}, hidden: f.hidden || {}, mine: Array.isArray(f.mine) ? f.mine : [], edits: f.edits && typeof f.edits === 'object' ? f.edits : {}, have: f.have && !Array.isArray(f.have) ? f.have : {}, haveOk: f.haveOk || {} });
}
// Shopping amounts: add up every meal x people, then round UP to what you'd buy (quarter cups, whole items).
// ---- My recipes: Lance adds his own from a photo, screenshot or a website's ingredient list (Nov 2026) ----
// Saved in food.mine on the phone and added to PREP_BOOK / DINNER_BOOK at load (syncMine), so they work everywhere a
// cookbook recipe does: directory, scaled details, grocery list, store packs and suggestions.
const RFR = { '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6 };
const RUNIT = [[/^(cups?|c\.?)$/i, 'cup'], [/^(tablespoons?|tbsps?|tbs|tbl)$/i, 'tbsp'], [/^T$/, 'tbsp'], [/^(teaspoons?|tsps?)$/i, 'tsp'], [/^t$/, 'tsp'],
  [/^(ounces?|oz)$/i, 'oz'], [/^(pounds?|lbs?|ibs?|1bs?)$/i, 'lb'], [/^(grams?|g|gr)$/i, 'g'], [/^(kilograms?|kgs?)$/i, 'kg'], [/^(ml|milliliters?|millilitres?)$/i, 'ml'], [/^(l|liters?|litres?)$/i, 'l'],
  [/^cans?$/i, 'can'], [/^cloves?$/i, 'clove'], [/^slices?$/i, 'slice'], [/^(packets?|packages?|pkgs?|envelopes?)$/i, 'packet'], [/^(bunch|bunches)$/i, 'bunch'], [/^(heads?)$/i, 'each'],
  [/^(sprigs?)$/i, 'sprig'], [/^(stalks?|ribs?)$/i, 'stalk'], [/^(pinch|pinches|dash|dashes|splash|drizzle)$/i, 'pinch'], [/^(large|medium|small|whole|pieces?|jars?|bottles?)$/i, 'each'], [/^(bags?)$/i, 'bag'], [/^(box|boxes)$/i, 'box']];
const PREP_WORDS = /^(not |or |thick|thin |we |such as|preferably|see |about |if |use |more or less|chopped|diced|minced|sliced|grated|shredded|melted|softened|divided|to taste|optional|peeled|drained|rinsed|cubed|cut|for|at room|room temperature|beaten|crushed|halved|quartered|trimmed|thinly|finely|roughly|packed|cooked|uncooked|fresh|plus|or more|seeded|deveined|patted|torn|julienned|zested|juiced|warmed|cold|frozen and thawed|thawed)\b/i;
const PANTRY_RE = /\b(salt|pepper(corns)?|paprika|cumin|oregano|basil leaves dried|dried|powder|seasoning|spice|flakes|cinnamon|nutmeg|thyme|rosemary|bay lea|turmeric|coriander|cayenne|curry|garam|sugar|sweetener|honey|syrup|oil|vinegar|soy sauce|tamari|aminos|worcestershire|sriracha|hot sauce|ketchup|mustard|mayo|mayonnaise|tomato paste|miso|gochujang|harissa|extract|vanilla|baking (soda|powder)|corn ?starch|flour|yeast|bouillon|stock cube|sesame seeds|fish sauce|oyster sauce|hoisin|ponzu|mirin|relish|ranch|dressing|cooking spray|red pepper flakes|chili crisp|everything bagel)\b/i;
const AISLE_GUESS = [[/\b(broth|stock|bouillon)\b/i, 'Canned & dry'], [/\b(chicken|beef|steak|pork|turkey|bacon|sausage|ham|shrimp|salmon|tuna|cod|tilapia|fish|lamb|chorizo|prosciutto|pepperoni|meatball|brisket|ribs?)\b/i, 'Meat & seafood'],
  [/\b(milk|cheese|cheddar|mozzarella|parmesan|parmigiano|yogurt|skyr|cream|butter|eggs?|egg whites|feta|ricotta|cottage|sour cream|half and half|kefir)\b/i, 'Dairy & eggs'],
  [/\b(frozen)\b/i, 'Frozen'],
  [/\b(pasta|spaghetti|penne|noodles?|rice|quinoa|oats|bread|buns?|rolls?|tortillas?|pita|naan|wraps?|bagels?|muffins?|couscous|orzo|macaroni|lasagna|crackers?|flatbreads?)\b/i, 'Bread & grains'],
  [/\b(canned|can|beans|broth|stock|sauce|salsa|tomatoes, crushed|crushed tomatoes|diced tomatoes|chiles|chickpeas|lentils|coconut milk|peanut butter|jam|chips|breadcrumbs|panko|olives|pickles?)\b/i, 'Canned & dry'],
  [/\b(onions?|garlic|ginger|lemons?|limes?|peppers?|tomato(es)?|lettuce|spinach|kale|cilantro|parsley|basil|mint|dill|chives|scallions?|green onions?|carrots?|celery|potato(es)?|cucumbers?|avocados?|mushrooms?|zucchini|broccoli|cauliflower|cabbage|corn|apples?|bananas?|berries|mango(es)?|pineapple|jalape(ñ|n)os?|shallots?|squash|greens|arugula|slaw)\b/i, 'Produce']];
function recipeQty(s) {
  // "1 1/2", "1½", "3/4", "2-3" (the larger), "0.5", "½"
  const m = s.match(/^~?\s*((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d*\.?\d+\s*[½⅓⅔¼¾⅛⅕⅖⅗⅘⅙⅚]?)|[½⅓⅔¼¾⅛⅕⅖⅗⅘⅙⅚])(?:\s*(?:-|–|to)\s*((?:\d+\/\d+)|(?:\d*\.?\d+\s*[½⅓⅔¼¾⅛]?)|[½⅓⅔¼¾⅛]))?\s*/);
  if (!m) return null;
  const val = function (t) { let tot = 0; (t.match(/\d+\/\d+|\d*\.?\d+|[½⅓⅔¼¾⅛⅕⅖⅗⅘⅙⅚]/g) || []).forEach(function (p) { if (RFR[p]) tot += RFR[p]; else if (p.indexOf('/') > 0) { const a = p.split('/'); tot += +a[0] / +a[1]; } else tot += +p; }); return tot; };
  return { q: val(m[2] || m[1]), rest: s.slice(m[0].length) };
}
function recipeUnit(s) {
  const m = s.match(/^([A-Za-z]+)\.?(?:\s+|$)/); if (!m) return null;
  for (let i = 0; i < RUNIT.length; i++) if (RUNIT[i][0].test(m[1])) return { u: RUNIT[i][1], rest: s.slice(m[0].length) };
  return null;
}
// Every item the cookbooks already use (so a new recipe's "boneless chicken thighs" joins the same grocery line).
const FILLER = ['low', 'sodium', 'reduced', 'fat', 'free', 'lean', 'plain', 'light', 'fresh', 'freshly', 'organic', 'large', 'small', 'medium', 'extra', 'boneless', 'skinless', 'grated', 'shredded', 'package', 'raw', 'natural', 'sharp', 'store', 'bought', 'homemade', 'good', 'quality', 'your', 'favorite', 'choice', 'cooked', 'uncooked', 'of', 'the', 'an', 'to', 'for', 'with', 'and', 'in', 'into', 'about'];
function itemWords(n) { return foodWords(String(n).split(/ or /i)[0]).filter(function (w) { return FILLER.indexOf(w) < 0; }); }
function itemAlts(n) { return String(n).replace(/\(.*?\)/g, ' ').split(/ or /i).map(function (p) { return foodWords(p).filter(function (w) { return FILLER.indexOf(w) < 0; }); }).filter(function (w) { return w.length; }); }
let KNOWN = null, KNOWN_N = -1; // built once (the cookbooks don't change; my recipes aren't used for matching)
function knownItems() {
  const n = PREP_BOOK.length + DINNER_BOOK.length - PREP_BOOK.concat(DINNER_BOOK).filter(function (r) { return r.mine; }).length;
  if (KNOWN && n === KNOWN_N) return KNOWN; KNOWN_N = n; KNOWN = buildKnown(); return KNOWN;
}
function buildKnown() {
  const k = {}; PREP_BOOK.concat(DINNER_BOOK).forEach(function (r) { if (r.mine) return; r.ing.forEach(function (g) { const x = k[g[0]]; if (!x || (!x.unit && g[2])) k[g[0]] = { name: g[0], unit: g[2], aisle: g[3], w: itemWords(g[0]), alts: itemAlts(g[0]) }; }); });
  return Object.keys(k).map(function (n) { return k[n]; });
}
// The book item a line means: its last word (the thing itself: "cheese", "thighs") must be there; then the most words
// in common, minus book words that are missing and a little for extra words on the line.
function matchItem(name, known) {
  const t = name.replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^corn ?starch$/i.test(t)) return known.filter(function (x) { return x.name === 'Cornstarch'; })[0] || null;
  if (/^(freshly )?(ground )?(black )?pepper$/i.test(t)) return known.filter(function (x) { return x.name === 'Black pepper'; })[0] || null;
  if (/crushed red pepper|red (chili|chile) flakes|chil[ie] flakes/i.test(t)) return known.filter(function (x) { return x.name === 'Red pepper flakes'; })[0] || null;
  if (/^(kosher |sea |coarse |fine |table |pink himalayan )?salt\b/i.test(t) && !/salted|pepper/i.test(t)) return known.filter(function (x) { return x.name === 'Salt'; })[0] || null;
  const uw = itemWords(name); if (!uw.length) return null;
  let best = null, bs = 1.5;
  known.forEach(function (x) { (x.alts || [x.w]).forEach(function (bw) { if (!bw.length || uw.indexOf(bw[bw.length - 1]) < 0) return; const hit = bw.filter(function (w) { return uw.indexOf(w) >= 0; }).length;
    const sc = 2 * hit - (bw.length - hit) - 0.25 * (uw.length - hit); if (sc > bs + 1e-9 || (best && Math.abs(sc - bs) < 1e-9 && x.name.length < best.name.length)) { bs = sc; best = x; } }); });
  return best;
}
// rough cup weights for items the books buy by the ounce
function cupOz(n) { return /yogurt|skyr|cottage|ricotta|sour cream|cream cheese/i.test(n) ? 8 : /cheddar|mozzarella|parm|cheese|feta|gruy|pecorino|asiago|cotija|jack/i.test(n) ? 4 : /spinach|greens|lettuce|arugula|kale|slaw/i.test(n) ? 1 : /pasta|penne|macaroni|orzo|noodle|shell|rigatoni|linguine/i.test(n) ? 4 : /breadcrumb|panko|chips|flakes/i.test(n) ? 2 : 8; }
const TO_OZ = { oz: 1, lb: 16, g: 1 / 28.35, kg: 35.27 }, TO_CUP = { cup: 1, tbsp: 1 / 16, tsp: 1 / 48, ml: 1 / 240, l: 4.227 };
const COUNTS = ['each', 'clove', 'slice', 'can', 'bunch', 'packet', 'box', 'bag', 'stalk', 'sprig'];
function cleanName(n) {
  n = n.replace(/\(.*?\)/g, ' ').replace(/^\s*(of|a|an)\s+/i, '').replace(/\s+/g, ' ').trim();
  const parts = n.split(/\s*,\s*/); n = parts[0]; for (let i = 1; i < parts.length; i++) { if (PREP_WORDS.test(parts[i])) break; n += ', ' + parts[i]; }
  n = n.replace(/\b(to taste|optional|for (garnish|serving|topping))\b.*$/i, '').replace(/[\s,.;:*-]+$/, '').trim();
  return n ? n[0].toUpperCase() + n.slice(1) : '';
}
// One ingredient -> [name, amount, unit, aisle] in the books' shopping units (unit '' with 0 = to taste).
function recipeItem(name, q, u, known) {
  if (/^(cold |warm |hot |boiling )?water\b/i.test(cleanName(name))) return null;
  let k = matchItem(cleanName(name), known) || matchItem(name, known);
  if (k && k.unit === 'each' && TO_OZ[u]) k = null; // "1 lb baby carrots": keep it by weight
  const nm = k ? k.name : cleanName(name); if (!nm) return null;
  const pantry = k ? k.aisle === 'Pantry' : PANTRY_RE.test(nm) && !/\b(chicken|beef|pork|turkey)\b/i.test(nm);
  const aisle = k ? k.aisle : pantry ? 'Pantry' : (AISLE_GUESS.filter(function (a) { return a[0].test(nm); })[0] || [0, 'Canned & dry'])[1];
  const cu = k ? (k.unit || (pantry ? 'tbsp' : '')) : '';
  if (!q || u === 'pinch') { if (k && (cu === 'bunch' || cu === 'each') && !pantry) return [nm, 1, cu, aisle]; return [nm, 0, '', aisle]; }
  if (u === 'g' && pantry) return [nm, Math.round(q / 15 * 1000) / 1000, 'tbsp', aisle];
  const r3 = function (x) { return Math.round(x * 1000) / 1000; };
  if (cu === 'oz' && TO_OZ[u]) return [nm, r3(q * TO_OZ[u]), 'oz', aisle];
  if (cu === 'oz' && TO_CUP[u]) return [nm, r3(q * TO_CUP[u] * cupOz(nm)), 'oz', aisle];
  if ((cu === 'cup' || cu === 'tbsp') && TO_CUP[u]) return [nm, r3(q * TO_CUP[u] * (cu === 'tbsp' ? 16 : 1)), cu, aisle];
  if (cu === 'bunch' && (!u || u === 'each' || u === 'sprig' || u === 'stalk')) return [nm, 1, cu, aisle]; // '2 green onions' = 1 bunch
  if (COUNTS.indexOf(cu) >= 0) { if (!u || COUNTS.indexOf(u) >= 0) return [nm, r3(q), cu, aisle]; return [nm, cu === 'bunch' ? 1 : Math.max(1, Math.ceil(TO_CUP[u] ? q * TO_CUP[u] * (/lime/i.test(nm) ? 8 : /lemon/i.test(nm) ? 5 : 1) : 1)), cu, aisle]; }
  // not a known item (or a different kind of unit): weight -> oz, volume -> tbsp for pantry or cups, counts as they are
  if (TO_OZ[u]) return [nm, r3(q * TO_OZ[u]), 'oz', aisle === 'Pantry' && u === 'g' ? 'Pantry' : aisle];
  if (TO_CUP[u]) return pantry ? [nm, r3(q * TO_CUP[u] * 16), 'tbsp', aisle] : [nm, r3(q * TO_CUP[u]), 'cup', aisle];
  return [nm, r3(q), COUNTS.indexOf(u) >= 0 ? u : 'each', aisle];
}
// Reads pasted or photographed recipe text: ingredient lines become items; headers, steps and notes are skipped.
// Photo text fix-ups: bullets read as "¢", "e", "*" or "[1" (checkboxes), and fractions read as "Y2", "%", "34".
function cleanRecipeLine(raw, letterBullets, info) {
  let L = String(raw || '').replace(/[\u2044\u2215]/g, '/').replace(/\s+/g, ' ').trim(); const L0 = L;
  L = L.replace(/^\[\s*[\]1lIJj|]?\]?\s*/, ''); // a checkbox: "[]", "[1", "[J", "[J]"
  if (/^\(\s*[1lIJj|]?\]?\s+/.test(L) && L.indexOf(')') < 0) L = L.replace(/^\(\s*[1lIJj|]?\]?\s+/, ''); // "(1 " is a checkbox too, unless it's a bracket that closes
  L = L.replace(/^[J\]]\]?\s+(?=[\d½⅓⅔¼¾⅛¥])/, '');
  L = L.replace(/^[•●○◦▪▫■□▢☐☑✓✔*·>¢©®°«»"'|~_\-–—]+\s*/, '');
  if (/^[eoc]\s+(?=[\d½⅓⅔¼¾⅛])/.test(L) || (letterBullets && /^[eoc]\s+(?=[a-z])/.test(L))) L = L.slice(2);
  if (info) info.marked = L !== L0;
  L = L.replace(/(^|\s)11%(?=\s)/g, '$11½').replace(/(^|\s|-)1%(?=\s)/g, '$11½').replace(/(^|\s)11[bB](?=\s)/g, '$11 lb').replace(/¥2/g, '½')
    .replace(/(^|\s)[YV]2(?=\s)/g, '$1½').replace(/(^|\s)[YV][4a](?=\s)/g, '$1¼').replace(/(\d)\s?%(?=\s)/g, '$1½').replace(/(^|\s)%(?=\s)/g, '$1½')
    .replace(/(\d|½|¼|¾)\s*[1I]b(s?)\b/g, '$1 lb$2');
  // "34 cup" / "14 tsp" are ¾ and ¼ read without the slash
  L = L.replace(/^(12|14|34|13|23)(?=\s*(cups?|tbsps?|tablespoons?|tsps?|teaspoons?)\b)/i, function (m) { return { '12': '½', '14': '¼', '34': '¾', '13': '⅓', '23': '⅔' }[m]; });
  return L.trim();
}
function joinRecipeLines(lines) {
  const letter = lines.filter(function (l) { return /^\s*[eoc¢•*]\s+[\d½⅓⅔¼¾⅛]/.test(l); }).length >= 2; const out = [];
  const marks = lines.filter(function (l) { const i = {}; cleanRecipeLine(l, letter, i); return i.marked; }).length;
  lines.forEach(function (raw) {
    const info = {}; const L = cleanRecipeLine(raw, letter, info); if (!L) { out.push({ raw: raw, L: '' }); return; }
    const prev = out.length ? out[out.length - 1] : null; const P = prev && prev.L;
    const open = P && (P.match(/\(/g) || []).length > (P.match(/\)/g) || []).length;
    // a long line the website wrapped onto the next line: join it back
    const qtyFirst = /^[\d½⅓⅔¼¾⅛]/.test(L);
    const bulletless = marks >= 3 && !info.marked && !qtyFirst && (/^[a-z]/.test(L) || /(\d|,|\bor|\band)$/i.test(P || '')); // the list marks each ingredient, this line has no mark
    if (P && !/:$|^\W*(ingredients|scale)\b/i.test(P) && P.length < 200 && ((open && !qtyFirst) || /^\(/.test(L) || bulletless || (/(\b(if|or|and|of|for|with|to|the|a|plus|into|use)|[,\-–])$/i.test(P) && !qtyFirst))) { prev.L = P + ' ' + L; prev.raw += ' ' + raw.trim(); return; }
    out.push({ raw: raw, L: L });
  });
  return out;
}
function parseRecipeText(text) {
  const known = knownItems(); const lines = String(text || '').split(/\r?\n/); const out = []; let stop = false; const seen = {};
  const meta = { serves: 0, cal: 0, protein: 0, title: '' };
  const all = String(text || '');
  const sv = all.match(/\b(?:serves|servings|makes|yield|yields)\s*:?\s*(\d{1,2})\b/i) || all.match(/\b(\d{1,2})\s*(?:servings|portions)\b/i); if (sv) meta.serves = +sv[1];
  const cl = all.match(/\b(\d{2,4})\s*(?:k?cal|calories)\b/i) || all.match(/\bcalories\s*:?\s*(\d{2,4})\b/i); if (cl) meta.cal = +cl[1];
  const pr = all.match(/\b(\d{1,3})\s*g\s*(?:of\s*)?protein\b/i) || all.match(/\bprotein\s*:?\s*(\d{1,3})\s*g?\b/i); if (pr) meta.protein = +pr[1];
  const add = function (raw, it, check) { if (!it) return; const key = it[0] + '|' + it[2]; if (seen[key] != null) { const g = out[seen[key]].ing; g[1] = Math.round((g[1] + it[1]) * 1000) / 1000; out.push({ raw: raw, ing: null, note: 'added to ' + it[0] + ' above' }); return; } seen[key] = out.length; out.push({ raw: raw, ing: it, check: !!check }); };
  const hdr = lines.findIndex(function (l) { return /^\W*ingredients\b/i.test(l.trim()); });
  // a title is a short line of words above "Ingredients" (not an ad, a price, a menu or the nutrition line)
  const titleLike = function (t) { return t.length >= 4 && t.length <= 60 && t.split(/\s+/).length >= 2 && /^[A-Z0-9"“'(]/.test(t) && !/[:$>|©®]|[,;]$/.test(t) && (t.match(/[A-Za-z]/g) || []).length / t.length > 0.7 &&
    !/\b(calories|protein|serves|servings|time|cal|ad|ads|sponsored|members?|shop|buy|sale|subscribe|print|pin|jump to|rate)\b/i.test(t); };
  lines.slice(0, Math.max(0, hdr)).forEach(function (raw) { const t = raw.trim(); if (!meta.title && titleLike(t)) meta.title = t; });
  joinRecipeLines(hdr >= 0 ? lines.slice(hdr) : lines).forEach(function (o) {
    const raw = o.raw; let L = o.L;
    if (!L) return;
    if (/^(instructions|directions|method|steps|preparation|how to make|notes?)\b/i.test(L)) { stop = true; return; }
    if (stop) return;
    if (!/[a-z]/i.test(L) || /:$/.test(L) || /^ingredients\b/i.test(L) || /^(\d+\.|step \d)/i.test(L) || L.length > 160 || /\b(calories|protein|carbs|fat|serves|servings|prep time|cook time|total time)\b/i.test(L) && !/^\d/.test(L.replace(/^~/, ''))) {
      if (!meta.title && !out.length && hdr < 0 && titleLike(L) && !/^ingredients\b/i.test(L)) meta.title = L;
      return;
    }
    if (/^\W*scale\b/i.test(L)) return;
    L = L.replace(/^[a-z][a-z ]{2,30}:\s+(?=[\d½⅓⅔¼¾⅛])/i, ''); // "flavor enhancers: 1/3 cup red wine…" -> the first choice
    // "112g (4 oz) chicken" -> use the amount in brackets
    let q = null, u = null, rest = L;
    const gp = L.match(/^~?(\d+(?:\.\d+)?)\s*(g|ml)\s*\(([^)]*)\)\s*(.*)$/i);
    if (gp) { const inner = recipeQty(gp[3]); const iu = inner && recipeUnit(inner.rest + ' '); if (inner && iu) { q = inner.q; u = iu.u; } else { q = +gp[1]; u = gp[2].toLowerCase(); } rest = gp[4]; }
    else { const qq = recipeQty(L); if (qq) { q = qq.q; rest = qq.rest; const uu = recipeUnit(rest); if (uu) { u = uu.u; rest = uu.rest; } else { const br = rest.match(/^\(([^)]*)\)\s*(.*)$/); if (br) { const iq = recipeQty(br[1]); const iu = iq && recipeUnit(iq.rest + ' '); if (iq && iu) { q = q * iq.q; u = iu.u; } rest = br[2]; const u2 = recipeUnit(rest); if (u2 && !iu) { u = u2.u; rest = u2.rest; } } } } }
    rest = rest.replace(/^of\s+/i, ''); { const pk = recipeUnit(rest); if (pk && ['packet', 'can', 'each', 'box', 'bag'].indexOf(pk.u) >= 0 && u && u !== pk.u) rest = pk.rest; }
    if (u === 'lb') { q = q * 16; u = 'oz'; }
    const each = rest.match(/^each:?\s*(.*)$/i) || (q == null && rest.match(/^(?:season(?:ed)? (?:to taste )?with|to taste|pinch(?:es)? of|dash(?:es)? of|splash of|drizzle(?: of| with)?|garnish(?: with)?|sprinkle(?: of| with)?)\s*:?\s*(.*)$/i));
    const multi = (each || (q == null && /\b(to taste|season)\b/i.test(rest))) ? (each ? each[1] : rest).replace(/\bto taste\b/ig, '').split(/\s*(?:,|&|\band\b|\+|\/)\s*/).filter(function (x) { return /[a-z]/i.test(x); }) : null;
    if (multi && multi.length > 1 || each) { (multi || []).forEach(function (n) { add(raw, recipeItem(n, each && q != null && !/^(season|to taste|pinch|dash|splash|drizzle|garnish|sprinkle)/i.test(rest) ? q : 0, u, known)); }); return; }
    if (q == null && !/\b(to taste|season|garnish|optional)\b/i.test(rest) && !matchItem(rest, known)) {
      if (!meta.title && !out.length && hdr < 0 && titleLike(L)) meta.title = L; else out.push({ raw: raw, ing: null, note: 'skipped (no amount)' }); return; }
    const tasteish = /\b(to taste|season|garnish|optional|as needed|for serving|for topping|pinch|dash|splash|drizzle|sprinkle)\b/i.test(rest);
    const it = recipeItem(rest, q, u, known); if (it && /\bcooked\b/i.test(rest) && /rice$/i.test(it[0]) && it[2] === 'cup') it[1] = Math.round(it[1] / 3 * 1000) / 1000; // the books buy rice dry: 1 cup dry makes about 3 cooked
    // no amount found on a line that should have one, or an amount that's surely misread (2+ cups of a spice or sauce,
    // 10+ cups of anything): Lance checks it
    add(raw, it, (q == null && !tasteish && it && !it[1]) || (it && ((it[3] === 'Pantry' && it[2] === 'tbsp' && it[1] >= 32) || (it[2] === 'cup' && it[1] >= 10))));
  });
  return { rows: out, meta: meta };
}
function syncMine(mine) {
  [PREP_BOOK, DINNER_BOOK].forEach(function (B) { for (let i = B.length - 1; i >= 0; i--) if (B[i].mine) B.splice(i, 1); });
  (mine || []).forEach(function (r) { (r.kind === 'prep' ? PREP_BOOK : DINNER_BOOK).push(Object.assign({}, r, { mine: true, source: 'My recipe' })); });
}
// Lance's changes to cookbook recipes (food.edits = { id: { name, serves, cal, protein, link, steps, ing } }) replace the
// book's entry; the original is kept so "Reset to book" can bring it back.
const BOOK_ORIG = {};
function syncEdits(edits) {
  edits = edits || {};
  [PREP_BOOK, DINNER_BOOK].forEach(function (B) { for (let i = 0; i < B.length; i++) { const r = B[i]; if (r.mine) continue;
    if (BOOK_ORIG[r.id] && B[i] !== BOOK_ORIG[r.id]) B[i] = BOOK_ORIG[r.id];
    const e = edits[B[i].id]; if (e) { BOOK_ORIG[B[i].id] = B[i]; B[i] = Object.assign({}, B[i], e, { edited: true }); } } });
}
// Ingredient rows in the recipe sheet: one editable line per ingredient (amount, unit, name, aisle).
function fmtNum(x) {
  if (!(x > 0)) return ''; const w = Math.floor(x + 1e-6); const f = x - w;
  const F = [[0.125, '1/8'], [0.25, '1/4'], [1 / 3, '1/3'], [0.5, '1/2'], [2 / 3, '2/3'], [0.75, '3/4']].filter(function (p) { return Math.abs(p[0] - f) < 0.01; })[0];
  if (f < 0.01) return String(w); if (F) return (w ? w + ' ' : '') + F[1]; return String(Math.round(x * 100) / 100);
}
// a stored ingredient -> an editable row (small spoon amounts as tsp, big ones as cups)
function toRow(g, k, check) {
  let q = g[1], u = g[2];
  if (u === 'tbsp' && q > 0 && q < 1 - 1e-6) { q = q * 3; u = 'tsp'; } else if (u === 'tbsp' && q >= 4 && Math.abs(q / 4 - Math.round(q / 4)) < 0.01) { q = q / 16; u = 'cup'; }
  return { k: k, name: g[0], amt: u ? fmtNum(q) : '', unit: u, aisle: g[3], aisleSet: true, check: !!check };
}
function parseAmt(t) { const s = String(t || '').trim(); if (!s) return 0; const r = recipeQty(s); return r && !r.rest.trim() ? r.q : (r ? r.q : 0); }
// an edited row -> the stored shopping units (lb -> oz, tsp -> tbsp, g -> oz or tbsp for pantry, ml -> cups)
function rowToIng(row) {
  const name = String(row.name || '').trim(); if (!name) return null; const aisle = row.aisle || 'Produce'; const q = parseAmt(row.amt); const u = row.unit;
  const r3 = function (x) { return Math.round(x * 1000) / 1000; };
  if (!u || !(q > 0)) return [name, 0, '', aisle];
  if (u === 'lb') return [name, r3(q * 16), 'oz', aisle]; if (u === 'tsp') return [name, r3(q / 3), 'tbsp', aisle];
  if (u === 'g') return aisle === 'Pantry' ? [name, r3(q / 15), 'tbsp', aisle] : [name, r3(q / 28.35), 'oz', aisle];
  if (u === 'ml') return aisle === 'Pantry' ? [name, r3(q / 15), 'tbsp', aisle] : [name, r3(q / 240), 'cup', aisle];
  return [name, r3(q), u, aisle];
}
function guessAisle(name) { const k = matchItem(name, knownItems()); if (k) return k.aisle; const n = cleanName(name); return PANTRY_RE.test(n) && !/\b(chicken|beef|pork|turkey)\b/i.test(n) ? 'Pantry' : (AISLE_GUESS.filter(function (a) { return a[0].test(n); })[0] || [0, 'Canned & dry'])[1]; }
// Usual store package for an item (US grocery sizes), in the item's own unit: [name pattern, unit, size, label].
// The list rounds what the recipes need up to whole packages and says what's left over (Lance, Nov 2026: "I'm never
// gonna be able to find 3 ounces of ground beef"). Items not listed (produce counts, pantry spoons) are bought as needed.
const PACKS = [
  [/^(Lean ground beef|Ground chicken|Ground turkey|Chicken breast|Chicken thighs|Flank or lean steak|Pork loin|Flat-cut brisket)/, 'oz', 16, '1 lb pack'],
  [/^Pork chorizo/, 'oz', 9, '9 oz pack'], [/^Deli ham/, 'oz', 8, '8 oz pack'], [/^Prosciutto/, 'oz', 3, '3 oz pack'], [/^Bacon bits/, 'oz', 3, '3 oz bag'],
  [/^(Turkey bacon|Center-cut bacon)/, 'slice', 12, '12-slice pack'], [/^Turkey pepperoni/, 'oz', 5, '5 oz bag'], [/^Turkey pepperoni/, 'slice', 70, '5 oz bag (about 70 slices)'],
  [/^Andouille chicken sausage/, 'each', 4, '4-link pack'], [/^Chicken drumsticks/, 'each', 6, '6-pack'],
  [/^2% cottage cheese/, 'oz', 16, '16 oz tub'], [/^Plain 0% Greek yogurt/, 'oz', 16, '16 oz tub'], [/^Light sour cream/, 'oz', 16, '16 oz tub'], [/^Low-fat ricotta/, 'oz', 15, '15 oz tub'],
  [/^⅓-fat cream cheese/, 'oz', 8, '8 oz block'], [/^(Sharp cheddar|White cheddar|Reduced-fat mozzarella|Pepper jack|Velveeta)/, 'oz', 8, '8 oz bag'],
  [/^(Parmesan|Gruyère|Pecorino|Asiago)/, 'oz', 6, '6 oz wedge'], [/^Feta/, 'oz', 6, '6 oz tub'], [/^(Goat cheese|Honey goat cheese)/, 'oz', 4, '4 oz log'], [/^Cotija/, 'oz', 10, '10 oz pack'], [/^Tzatziki/, 'oz', 8, '8 oz tub'],
  [/^American cheese/, 'slice', 16, '16-slice pack'], [/^(Provolone|Swiss cheese)/, 'slice', 10, '10-slice pack'], [/^Laughing Cow/, 'each', 8, '8-wedge box'],
  [/^Eggs$/, 'each', 12, 'dozen'], [/^Egg whites/, 'cup', 2, '16 oz carton'], [/^(Milk|Whole milk)/, 'cup', 4, 'quart'], [/^Fat-free evaporated milk/, 'cup', 1.5, '12 oz can'], [/^Orange juice/, 'cup', 6.5, '52 oz bottle'],
  [/^Butter$/, 'tbsp', 32, '1 lb box (4 sticks)'], [/^Light butter/, 'tbsp', 28, '15 oz tub'],
  [/^(Pasta \(any shape\)|Bow tie pasta|Rigatoni|Penne|Macaroni|Linguine|Shell pasta|Orzo)/, 'oz', 16, '1 lb box'], [/^Oven-ready lasagna/, 'oz', 9, '9 oz box'],
  [/rice$/i, 'cup', 2.25, '1 lb bag'], [/^Momofuku/, 'packet', 5, '5-pack'], [/^Instant cheddar grits/, 'each', 12, '12-packet box'],
  [/^(Buns|Hot dog buns)/, 'each', 8, '8-pack'], [/^(Hoagie rolls|English muffins)/, 'each', 6, '6-pack'], [/^Tortillas/, 'each', 10, '10-pack'], [/^Flatbreads/, 'each', 4, '4-pack'], [/^Bread \(/, 'slice', 20, 'loaf'],
  [/enchilada sauce$/, 'cup', 1.25, '10 oz can'], [/bone broth$/, 'cup', 4, '32 oz carton'], [/^Peanut butter/, 'cup', 1.75, '16 oz jar'], [/^Sundried tomatoes/, 'oz', 8.5, '8.5 oz jar'],
  [/^Buffalo wing sauce/, 'cup', 1.5, '12 oz bottle'], [/^Tomato sauce/, 'cup', 1, '8 oz can'], [/^Sugar-free BBQ sauce/, 'cup', 1.5, 'bottle'], [/^Salsa/, 'cup', 1.75, '16 oz jar'],
  [/^Marinara/, 'cup', 3, '24 oz jar'], [/^Coconut cream/, 'cup', 1.5, '13.5 oz can'], [/^Applesauce/, 'cup', 2.5, '24 oz jar'], [/^Canned corn/, 'oz', 15, '15 oz can'], [/^Diced green chiles/, 'oz', 4, '4 oz can'],
  [/^Panko/, 'oz', 8, '8 oz canister'], [/^Crispy fried shallots/, 'cup', 1, '4 oz tub'],
  [/^Frozen fries/, 'oz', 32, '2 lb bag'], [/^Frozen (mixed|corn)/, 'oz', 12, '12 oz bag'],
  [/^Spinach/, 'oz', 5, '5 oz box'], [/^Broccoli florets/, 'oz', 12, '12 oz bag'], [/^Pico de gallo/, 'oz', 10, '10 oz tub'], [/^Garlic$/, 'clove', 10, 'head']];
// Leftovers worth planning around are the ones that spoil; rice, pasta and canned goods keep.
function perishable(x) { return ['Meat & seafood', 'Dairy & eggs', 'Produce'].indexOf(x.aisle) >= 0 || /buns|rolls|tortillas|flatbreads|muffins|^bread/i.test(x.name); }
function packFor(name, unit) { return PACKS.filter(function (p) { return p[1] === unit && p[0].test(name); })[0] || null; }
// What's left in the packages, rounded down so it never promises more than there is.
function fmtLeft(q, unit) {
  if (unit === 'oz') return Math.floor(q + 1e-6) + ' oz'; if (unit === 'tbsp') { const c = Math.floor(q / 4 + 1e-6) / 4; return c >= 0.25 ? fmtAmt(c, 'cup') : fmtAmt(Math.floor(q + 1e-6) || q, 'tbsp'); }
  if (unit === 'cup') return fmtLeft(q * 16, 'tbsp'); const n = Math.floor(q + 1e-6); return n + (unit === 'each' ? '' : ' ' + unit + (n === 1 ? '' : 's'));
}
function shortName(n) { return n.replace(/\s*\(.*?\)/g, '').replace(/^(Lean|Plain 0%|⅓-fat|2%|Reduced-fat|Sharp) /, '').toLowerCase(); }
// Shopping amount in packages: "1 lb pack", "2 × 8 oz bag".
function packTxt(x) { return x.packs === 1 ? x.packLabel : x.packs + ' × ' + x.packLabel; }
function groceryList(food) {
  // jars (pickles, roasted peppers...) and a box of corn flakes last the week: count them once, not once per meal
  const once = function (n) { return /\(jar\)$|^Corn flakes$/.test(n); };
  // Spoon and cup amounts (and unmeasured "to taste" rows) of the same item add up as tablespoons, so salt from two
  // recipes is one line; fmtAmt shows the total in tsp, Tbsp or cups.
  const map = {}; const add = function (g, mult) {
    const vol = g[2] === 'tbsp' || g[2] === 'cup' || (!g[2] && !once(g[0])); const unit = vol ? 'tbsp' : g[2]; const k = g[0] + '|' + unit;
    if (!map[k]) map[k] = { name: g[0], unit: '', aisle: g[3], qty: 0 };
    if (g[2]) map[k].unit = unit;
    if (map[k].aisle === 'Pantry' && g[3] !== 'Pantry') map[k].aisle = g[3];
    map[k].qty = once(g[0]) ? Math.max(map[k].qty, g[1] ? 1 : 0) : map[k].qty + (g[2] === 'cup' ? 16 : 1) * g[1] * mult; };
  (food.dinner || []).forEach(function (id) { const m = mealById(id); if (m) m.ing.forEach(function (g) { add(g, food.people / m.serves); }); });
  (food.prep || []).forEach(function (x) { const r = prepById(x.id); if (r) r.ing.forEach(function (g) { add(g, x.portions / r.serves); }); });
  return Object.keys(map).map(function (k) { const x = map[k];
    // whole store packages and what's left over (tbsp rows hold spoon amounts; cups were turned into tbsp above)
    const pk = x.qty > 0 ? packFor(x.name, x.unit) || (x.unit === 'tbsp' ? packFor(x.name, 'cup') : null) : null;
    if (pk) { const per = x.unit === 'tbsp' && pk[1] === 'cup' ? pk[2] * 16 : pk[2]; x.packs = Math.max(1, Math.ceil(x.qty / per - 1e-6)); x.packLabel = pk[3]; x.left = x.packs * per - x.qty; x.lots = x.left >= per * 0.25 && perishable(x); }
    x.have = !!(food.haveOk || {})[x.name]; x.ask = !x.have && !!(food.have || {})[x.name]; return x; }).sort(function (a, b) { return AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle) || (a.name < b.name ? -1 : 1); });
}
function fmtAmt(q, unit) {
  if (!unit) return 'check you have';
  const up = function (x, step) { return Math.ceil(x / step - 1e-9) * step; };
  if (unit === 'oz') { const n = q > 0 && q < 1 ? 1 : Math.round(q); return n + ' oz' + (n >= 16 ? ' (' + (Math.round(n / 16 * 10) / 10) + ' lb)' : ''); }
  const frac = function (n) { const w = Math.floor(n + 1e-9), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[Math.round((n - w) * 100) / 100] || ''; return (w || !f ? w : '') + f; };
  if (unit === 'tbsp') {
    // book amounts are in tablespoons: under 1 Tbsp show tsp (¼ steps under 1 tsp, then ½), under ¼ cup ½ Tbsp steps
    const t = Math.round(q * 72) / 24; if (t < 3 - 1e-9) { const n = up(t, t < 1 ? 0.25 : 0.5); if (n < 3) return frac(n) + ' tsp'; }
    const r = Math.round(q * 48) / 48; if (r < 4 - 1e-9) { const n = up(r, 0.5); if (n < 4) return frac(n) + ' Tbsp'; } // ignore rounding dust in stored amounts (0.063 cup is 1 Tbsp)
    return cups(q / 16);
  }
  if (unit === 'cup' && q < 0.25 - 1e-9) return fmtAmt(q * 16, 'tbsp'); // under ¼ cup reads better in spoons
  if (unit === 'cup') return cups(q);
  function cups(q) { const n = up(q, 0.25); const w = Math.floor(n), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[Math.round((n - w) * 100) / 100] || ''; return (w || !f ? w : '') + f + (n > 1 ? ' cups' : ' cup'); }
  const n = up(q, 1); const plural = { each: '', can: n > 1 ? ' cans' : ' can', slice: n > 1 ? ' slices' : ' slice', clove: n > 1 ? ' cloves' : ' clove', stalk: n > 1 ? ' stalks' : ' stalk', bunch: n > 1 ? ' bunches' : ' bunch', box: n > 1 ? ' boxes' : ' box', bag: n > 1 ? ' bags' : ' bag', packet: n > 1 ? ' packets' : ' packet' };
  return n + (plural[unit] != null ? plural[unit] : ' ' + unit);
}
// Weight log: { 'Exercise name': [{ date, w }] }, one entry per day (newest last). Shared by name across areas.
function parseWeight(v) { const m = String(v || '').replace(',', '.').match(/\d+(\.\d+)?/); const n = m ? +m[0] : NaN; return n > 0 && n < 2000 ? Math.round(n * 10) / 10 : null; }
function logLift(lifts, name, date, w) {
  const list = (lifts[name] || []).filter(function (x) { return x.date !== date; });
  if (w != null) { list.push({ date: date, w: w }); list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
  const out = Object.assign({}, lifts); if (list.length) out[name] = list; else delete out[name]; return out;
}
// The last weight logged for this exercise before the given day.
function lastLift(lifts, name, date) { const l = (lifts[name] || []).filter(function (x) { return x.date < date; }); return l.length ? l[l.length - 1] : null; }
function fmtLb(n) { return (Math.round(n * 10) / 10) + ' lb'; }
// Pick one exercise for a slot, never repeating one already in the workout.
function pickExercise(group, taken, R, block, wx) {
  let pool = exPool(group, wx).filter(function (x) { return taken.indexOf(x[0]) < 0; }); if (!pool.length) pool = EXERCISES[group].filter(function (x) { return taken.indexOf(x[0]) < 0; });
  const pick = pool[Math.floor(R() * pool.length)] || exPool(group, wx)[0];
  const big = BIG_GROUPS.indexOf(group) >= 0;
  const it = { name: pick[0], scheme: pick[1], rest: block === 'strength' ? (big ? 'rest 2–3 min' : 'rest 90 s–2 min') : '', group: group, block: block, done: false };
  if (pick[2]) it.mins = pick[2]; return it;
}
// Minutes for one strength exercise: about 45 s per set, rest between sets (2.5 min big lifts, 1.75 min others),
// plus a minute to set up and move on.
function strengthMinutes(it) { const sets = +(String(it.scheme).match(/^(\d+)/) || [0, 3])[1]; return 1 + sets * 0.75 + (sets - 1) * (BIG_GROUPS.indexOf(it.group) >= 0 ? 2.5 : 1.75); }
function itemMinutes(it) { return it.mins ? it.mins : it.block === 'strength' ? strengthMinutes(it) : it.block === 'finish' ? (it.group === 'run' ? 10 : 11) : it.group === 'cardio' ? 5 : 1.25; }
function workoutMinutes(w) { return Math.round(w.items.reduce(function (t, it) { return t + itemMinutes(it); }, 0)); }
// 1 hour: 5 min cardio + 4 mobility drills (about 10 min), 5 strength exercises (about 35-45 min),
// then a finisher (about 10 min): heavy bag rounds or a short run.
// Cardio day: same warm-up (leg mobility), a main session (~25-32 min) plus a short second piece (~8-11 min), then an
// easy walk. About 50-60 min, all counted toward the weekly aerobic guideline (HHS Physical Activity Guidelines).
function generateWorkout(area, finisher, R, wx) {
  R = R || Math.random; const items = []; const taken = () => items.map(function (x) { return x.name; });
  items.push({ name: CARDIO[0], scheme: CARDIO[1], rest: '', group: 'cardio', block: 'warm', done: false });
  if (area === 'Cardio') {
    for (let i = 0; i < 4; i++) items.push(pickExercise('mobLegs', taken(), R, 'warm', wx));
    items.push(pickExercise('cardioMain', taken(), R, 'cardio', wx)); items.push(pickExercise('cardioShort', taken(), R, 'cardio', wx));
    items.push({ name: 'Easy walk', scheme: '5 min, let your breathing settle', rest: '', group: 'walk', block: 'cool', mins: 5, done: false });
    return { area: area, finisher: null, items: items };
  }
  const plan = WORKOUT_PLAN[area];
  for (let i = 0; i < 4; i++) items.push(pickExercise(plan.mob, taken(), R, 'warm', wx));
  plan.str.forEach(function (g) { items.push(pickExercise(g, taken(), R, 'strength', wx)); });
  const kind = finisher === 'run' ? 'run' : 'bag'; items.push(finisherItem(kind));
  return { area: area, finisher: kind, items: items };
}
// "$45", "45.50", "45" -> 45.5; anything else -> null
function parsePrice(t) { const m = String(t || '').replace(/[, ]/g, '').match(/^\$?(\d+(?:\.\d{1,2})?)$/); return m ? +m[1] : null; }
function fmtMoney(v) { return v == null ? '' : '$' + (Math.round(v * 100) % 100 ? v.toFixed(2) : String(Math.round(v))); }
// Sample weights from about a week ago for the demo Back workout, so the comparison shows.
function makeLifts() {
  const w = generateWorkout('Back', false, rng(7)); let L = {}; const base = [185, 135, 100, 90, 70];
  w.items.filter(function (x) { return x.block === 'strength'; }).forEach(function (x, i) { L = logLift(L, x.name, addDays(TODAY, -7), base[i]); L = logLift(L, x.name, addDays(TODAY, -14), base[i] - 10); });
  return L;
}
// Sample logged workout a week ago (matches makeLifts), so History shows one in the preview.
function makeWlog() {
  const w = generateWorkout('Back', 'bag', rng(7)); const base = [185, 135, 100, 90, 70]; let i = 0;
  const items = w.items.map(function (x) { return { name: x.name, scheme: x.scheme, block: x.block, w: x.block === 'strength' ? base[i++] : null }; });
  return [{ wid: 1, date: addDays(TODAY, -7), area: 'Back', mins: workoutMinutes(w), of: items.length, items: items }];
}
function makeFood() {
  const f = freshFood(); if (!DINNER_BOOK.length) return f;
  f.prep = [{ id: 'sh24', portions: 7 }]; f.fav = { sh33: true, sh61: true }; f.have = { 'Short-grain (sushi) rice': addDays(TODAY, -6) }; f.dinner = planDinners(rng(11), [], f.prep).slice(0, 2); return f;
}
// ---- Budget (Lance, Dec 2026): fixed costs and paydays, to see when bills are coming and what's left of each check ----
// budget = { items: [{ id, kind: 'bill' | 'income', name, amt, rep, day, day2, month, start, cat, auto }], nextId }
//   rep: monthly (day), semimonthly (day + day2), yearly (month 0-11 + day), weekly / biweekly (start = a date it falls on)
const BUDGET_CATS = ['Credit card', 'Housing', 'Utilities', 'Phone & internet', 'Insurance', 'Transportation', 'Debt', 'Subscriptions', 'Health', 'Savings', 'Other'];
const REPEAT_LABEL = { monthly: 'Monthly', semimonthly: 'Twice a month', biweekly: 'Every 2 weeks', weekly: 'Weekly', yearly: 'Yearly' };
// Roommates (Dec 2026): Lance pays shared bills in full and gets Venmo'd later; a bill's `back` is what comes back,
// `backDays` (whole budget) after it's due. `bal` / `balDate`: what was in the bank on a day, for the balance projection
// (overdraft check). Bills whose amount changes each month (credit card, power) are `varies` with
// `amts` = { 'YYYY-MM': amount }; a month without an amount stays blank ("not known yet") and isn't counted until
// Lance fills it in. Roommates pay back a set amount (`back`, $) or a share (`backShare`, 0-1, e.g. 2/3 of the power bill).
function freshBudget() { return { items: [], nextId: 1, backDays: 3, bal: null, balDate: null }; }
function migrateBudget(b) {
  if (!b || !Array.isArray(b.items)) return freshBudget();
  const items = b.items.filter(function (x) { return x && x.name && (x.amt > 0 || x.varies) && REPEAT_LABEL[x.rep]; });
  return { items: items, nextId: Math.max(b.nextId || 1, items.reduce(function (m, x) { return Math.max(m, (x.id || 0) + 1); }, 1)),
    backDays: b.backDays >= 0 && b.backDays <= 30 ? b.backDays : 3, bal: typeof b.bal === 'number' ? b.bal : null, balDate: b.bal != null && /^\d{4}-\d{2}-\d{2}$/.test(b.balDate || '') ? b.balDate : null };
}
// A bill's amount on a date: fixed, or for a bill that changes each month, that month's amount (else the latest one
// entered, marked as an estimate).
function amtFor(it, k) {
  if (!it.varies) return { amt: it.amt, unknown: false }; const a = (it.amts || {})[k.slice(0, 7)];
  return a > 0 ? { amt: a, unknown: false } : { amt: 0, unknown: true };
}
// What roommates send back for one bill of `amt`.
function backFor(it, amt) { return it.backShare > 0 ? Math.round(amt * it.backShare * 100) / 100 : it.back > 0 ? Math.min(it.back, amt) : 0; }
// "2/3", "67%", "$1,000" -> { share } or { amt }; blank -> {}; anything else -> null
function parseBack(t) {
  const v = String(t || '').trim(); if (!v) return {}; let m = v.match(/^(\d+)\s*\/\s*(\d+)$/); if (m && +m[2] > 0 && +m[1] <= +m[2]) return { share: +m[1] / +m[2] };
  m = v.match(/^(\d+(?:\.\d+)?)\s*%$/); if (m && +m[1] > 0 && +m[1] <= 100) return { share: +m[1] / 100 }; const a = parsePrice(v); return a > 0 ? { amt: a } : null;
}
function fmtShare(x) { const F = [[1 / 2, '1/2'], [1 / 3, '1/3'], [2 / 3, '2/3'], [1 / 4, '1/4'], [3 / 4, '3/4'], [1 / 5, '1/5'], [4 / 5, '4/5']].filter(function (p) { return Math.abs(p[0] - x) < 0.002; })[0]; return F ? F[1] : Math.round(x * 100) + '%'; }
// Money in and out from..to: paydays (+), bills in full (−) and roommates paying back (+, backDays after the bill).
function cashEvents(B, from, to) {
  const ev = budgetEvents(B.items, from, to).map(function (e) { return { date: e.date, kind: e.it.kind, name: e.it.name, amt: e.amt, unknown: e.unknown, it: e.it }; });
  const d = B.backDays || 0;
  B.items.forEach(function (it) { if (it.kind !== 'bill' || !(it.back > 0 || it.backShare > 0)) return;
    budgetDates(it, addDays(from, -d), addDays(to, -d)).forEach(function (k) { const a = backFor(it, amtFor(it, k).amt); if (a > 0) ev.push({ date: addDays(k, d), kind: 'back', name: 'Roommates pay back · ' + it.name, amt: a, it: it, due: k }); }); });
  const rank = { income: 0, back: 1, bill: 2 };
  return ev.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : rank[a.kind] - rank[b.kind] || a.name.localeCompare(b.name); });
}
function signed(e) { return e.kind === 'bill' ? -e.amt : e.amt; }
// Bank balance from the last balance Lance entered, through `to`, after each day's money moves.
// Returns { byDate: { date: balance at the end of that day }, low: { date, v } from `today` on }.
function projectBalance(B, today, to) {
  if (B.bal == null || !B.balDate) return null; const ev = cashEvents(B, addDays(B.balDate, 1), to);
  let bal = B.bal, k = B.balDate, i = 0; const byDate = {}; let low = null;
  while (k < to) { k = addDays(k, 1); while (i < ev.length && ev[i].date === k) bal += signed(ev[i++]);
    byDate[k] = bal; if (k >= today && (!low || bal < low.v)) low = { date: k, v: bal }; }
  if (B.balDate >= today) { byDate[B.balDate] = B.bal; if (!low || B.bal < low.v) low = { date: B.balDate, v: B.bal }; }
  return { byDate: byDate, low: low };
}
function daysInMonth(y, m0) { return new Date(Date.UTC(y, m0 + 1, 0)).getUTCDate(); }
// The dates an item falls on from..to (inclusive). A day past the end of a month (31 in a 30-day month) is the last day.
function budgetDates(it, from, to) {
  const out = []; if (from > to) return out;
  if (it.rep === 'weekly' || it.rep === 'biweekly') {
    const step = it.rep === 'weekly' ? 7 : 14; if (!it.start) return out; let k = it.start; const d = dayDiff(k, from);
    k = addDays(k, Math.ceil(d / step) * step); // any one date on the schedule works, before or after `from`
    for (; k <= to; k = addDays(k, step)) out.push(k); return out;
  }
  let y = +from.slice(0, 4), m = +from.slice(5, 7) - 1; const ty = +to.slice(0, 4), tm = +to.slice(5, 7) - 1;
  while (y < ty || (y === ty && m <= tm)) {
    const dim = daysInMonth(y, m); const days = it.rep === 'semimonthly' ? [it.day, it.day2] : it.rep === 'yearly' ? (m === it.month ? [it.day] : []) : [it.day];
    days.forEach(function (d) { if (!d) return; const k = ymd(y, m, Math.min(d, dim)); if (k >= from && k <= to && out.indexOf(k) < 0) out.push(k); });
    m++; if (m > 11) { m = 0; y++; }
  }
  return out.sort();
}
// What an item costs (or brings in) in an average month.
function monthlyAmt(it) { return it.amt * ({ monthly: 1, semimonthly: 2, biweekly: 26 / 12, weekly: 52 / 12, yearly: 1 / 12 }[it.rep] || 1); }
// Every bill and payday from..to, in date order (paydays first on a shared day).
function budgetEvents(items, from, to) {
  const ev = []; items.forEach(function (it) { budgetDates(it, from, to).forEach(function (k) { const a = amtFor(it, k); ev.push({ date: k, it: it, amt: a.amt, unknown: a.unknown }); }); });
  return ev.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.it.kind === 'income' ? -1 : 0) - (b.it.kind === 'income' ? -1 : 0) || a.it.name.localeCompare(b.it.name); });
}
// Paychecks from the last one on or before `today` through `days` ahead; each covers the bills due until the next payday.
function paycheckPeriods(items, today, days, B) {
  B = B || { items: items, backDays: 3 };
  const inc = items.filter(function (x) { return x.kind === 'income'; }); if (!inc.length) return [];
  const bills = items.filter(function (x) { return x.kind === 'bill'; });
  const pays = budgetEvents(inc, addDays(today, -62), addDays(today, days + 62)); const dates = [];
  pays.forEach(function (e) { if (dates.indexOf(e.date) < 0) dates.push(e.date); });
  let first = 0; for (let i = 0; i < dates.length; i++) if (dates[i] <= today) first = i;
  const out = [];
  for (let i = first; i < dates.length - 1 && dates[i] <= addDays(today, days); i++) {
    const from = dates[i], to = addDays(dates[i + 1], -1); const income = pays.filter(function (e) { return e.date === from; }).reduce(function (t, e) { return t + e.amt; }, 0);
    const due = budgetEvents(bills, from, to); const total = due.reduce(function (t, e) { return t + e.amt; }, 0);
    const backs = cashEvents(B, from, to).filter(function (e) { return e.kind === 'back'; }); const back = backs.reduce(function (t, e) { return t + e.amt; }, 0);
    out.push({ from: from, to: to, next: dates[i + 1], income: income, names: pays.filter(function (e) { return e.date === from; }).map(function (e) { return e.it.name; }), bills: due, total: total,
      backs: backs, back: back, left: income + back - total });
  }
  return out;
}
function makeBudget() {
  const b = freshBudget(); let id = 1; const add = (x) => b.items.push(Object.assign({ id: id++, kind: 'bill', rep: 'monthly', day: 1, auto: false, cat: 'Other' }, x));
  const fri = (function () { let k = TODAY; while (new Date(k + 'T12:00:00Z').getUTCDay() !== 5) k = addDays(k, -1); return k; })();
  add({ kind: 'income', name: 'Paycheck', amt: 2150, rep: 'biweekly', start: fri, cat: '' });
  add({ name: 'Rent', amt: 1500, day: 1, cat: 'Housing' }); add({ name: 'Car payment', amt: 389, day: 12, cat: 'Transportation', auto: true });
  add({ name: 'Car insurance', amt: 142, day: 18, cat: 'Insurance', auto: true }); add({ name: 'Electric', amt: 95, day: 22, cat: 'Utilities' });
  add({ name: 'Phone', amt: 70, day: 8, cat: 'Phone & internet', auto: true }); add({ name: 'Internet', amt: 65, day: 15, cat: 'Phone & internet', auto: true });
  add({ name: 'Gym', amt: 45, day: 5, cat: 'Health', auto: true }); add({ name: 'Spotify', amt: 11.99, day: 14, cat: 'Subscriptions', auto: true });
  add({ name: 'Student loan', amt: 210, day: 25, cat: 'Debt' }); add({ name: 'Amazon Prime', amt: 139, rep: 'yearly', month: 2, day: 9, cat: 'Subscriptions', auto: true });
  b.items[1].back = 1000; b.items[6].back = 43; // rent and internet are split with 2 roommates
  Object.assign(b.items[4], { varies: true, amts: {}, amt: 0, backShare: 2 / 3 }); // power: a different amount each month, roommates pay 2/3
  const m0 = TODAY.slice(0, 7); add({ name: 'Credit card', amt: 1240, day: 20, cat: 'Credit card', varies: true, amts: { [m0]: 1240 } });
  b.bal = 1850; b.balDate = TODAY; b.nextId = id; return b;
}
function makeNotes() {
  const n = defaultNotes(); let id = 10;
  const add = (sid, text, extra) => n.items.push(Object.assign({ id: id++, sid: sid, text: text, detail: '', done: false, who: '', price: null }, extra || {}));
  add(1, 'Cozy scarf', { who: 'Mom', price: 35 }); add(1, 'Cookbook', { who: 'Mom', price: 28, done: true }); add(1, 'Running watch', { who: 'Me', price: 199 }); add(1, 'Board game', { who: 'Sarah', price: 40 });
  add(2, 'See the Northern Lights', { detail: 'Iceland or Norway' }); add(2, 'Run a half marathon'); add(2, 'Learn to surf', { done: true });
  add(4, 'Wi-Fi password: on the router'); add(4, 'Book recs from Dan', { detail: 'Atomic Habits, Deep Work' });
  n.nextId = id; return n;
}
// Focus ("Big Three") is one factor from each pillar.
function focusMissing(list) { return PILLARS.filter(function (p) { return !list.some(function (id) { return pillarOfFactor(id) === p.id; }); }); }
function focusOk(list) { return list.length === 3 && focusMissing(list).length === 0; }
function factorName(id) { const f = FACTORS.filter(function (x) { return x.id === id; })[0]; return f ? f.name : ''; }
const GCOL = new Map();
function gcol(p) { if (p == null) return '#636366'; let c = GCOL.get(p); if (!c) { c = 'rgb(' + rgbOf(p).join(',') + ')'; if (GCOL.size > 5000) GCOL.clear(); GCOL.set(p, c); } return c; }
function badge(p) { return { pct: p == null ? '–' : Math.round(p) + '%', letter: p == null ? '–' : letter(p), bg: gcol(p), missed: p == null ? '–' : (100 - Math.round(p)) + '%' }; }
// Whole-number change arrow for percentages (e.g. "▲ 2").
function delta(d) {
  if (d == null || isNaN(d)) return { txt: '', col: NEU };
  const r = Math.round(d);
  if (r > 0) return { txt: '▲ ' + Math.abs(r), col: UP };
  if (r < 0) return { txt: '▼ ' + Math.abs(r), col: DOWN };
  return { txt: '0', col: NEU };
}
function p1(v) { return (Math.round(v * 10) / 10).toFixed(1) + '%'; }
// Comparisons are shown as a general up / down, not a size (swipe answers have no fine-grained numbers).
// Decided from the shown (rounded) percentages so they always match what's on screen.
// Day-to-day comparison (replaced expected vs. actual, Nov 2026): the shown, rounded percentages.
function prevWord(prev, cur) {
  if (prev == null || cur == null) return { txt: '–', col: NEU };
  const d = Math.round(cur) - Math.round(prev);
  return d > 0 ? { txt: '\u25B2 Up', col: UP } : d < 0 ? { txt: '\u25BC Down', col: DOWN } : { txt: 'Same', col: NEU };
}
function prevLine(prev, cur, label) {
  if (prev == null || cur == null) return { txt: '', col: NEU };
  const d = Math.round(cur) - Math.round(prev);
  return d > 0 ? { txt: '\u25B2 Better than ' + label, col: UP } : d < 0 ? { txt: '\u25BC Worse than ' + label, col: DOWN } : { txt: 'Same as ' + label, col: NEU };
}
// The check-in day before k (the most recent logged day before it), and how to name it next to k.
function prevLogged(days, k) { let best = null; Object.keys(days).forEach(function (d) { if (d < k && (!best || d > best)) best = d; }); return best; }
function prevLabel(pk, k) { return pk === addDays(k, -1) ? 'the day before' : fmtShort(pk); }
// A factor's average as a share of its possible points, turned into words.
function mostlyWord(pct) { return pct == null ? '–' : pct >= 89 ? 'Mostly Good' : pct >= 61 ? 'Mostly Okay' : 'Mostly Bad'; }
function trendWord(prev, cur) {
  if (prev == null || cur == null) return { txt: '', col: NEU };
  const d = cur - prev; return d >= 3 ? { txt: '\u25B2 Up', col: UP } : d <= -3 ? { txt: '\u25BC Down', col: DOWN } : { txt: 'Steady', col: NEU };
}
function rings(sd, big) {
  const R = big ? [62, 45, 28] : [16, 11, 6];
  return PILLARS.map(function (p, i) {
    const v = sd ? sd.pillars[p.id] : null; const r = R[i]; const c = 2 * Math.PI * r;
    const frac = v == null ? 0 : Math.max(0.02, Math.min(1, v / 100));
    return { r: r, col: gcol(v), dash: (c * frac).toFixed(1) + ' ' + (c + 1).toFixed(1) };
  });
}
function makeData() {
  const R = rng(42); const days = {};
  const missed = ['2026-09-14', '2026-09-27', '2026-10-09', '2026-10-17', '2026-10-25'];
  const notes = {
    '2026-10-20': 'Paid off the credit card balance.',
    '2026-10-29': 'Late shift, only 5 hours of sleep. Planned for it.',
    '2026-10-31': 'Halloween with the family. Too much candy, skipped the gym.',
    '2026-11-01': 'Good long run this morning. Meal-prepped for the week.'
  };
  for (let i = 0; i < 60; i++) {
    const key = addDays(START, i);
    if (missed.indexOf(key) >= 0) continue;
    const trend = i / 60 * 1.2; const dm = (R() - 0.5) * 2;
    const e = { date: key, score: {}, imp: {}, exp: {}, note: notes[key] || '', edited: key === '2026-10-20' ? 'Oct 22' : '' };
    FACTORS.forEach(function (f) {
      let imp = DEF_IMP[f.id];
      if (R() < 0.1) imp = imp === 'M' ? (R() < 0.5 ? 'H' : 'L') : 'M';
      const v = BASE[f.id] + trend + dm * 0.8 + (R() - 0.5) * 3.4;
      const x = v + 0.6 + (R() - 0.5) * 2;
      if (f.id === 'saving' && R() < 0.35) { e.score[f.id] = null; e.exp[f.id] = null; }
      else { e.score[f.id] = r1(v); e.exp[f.id] = r1(x); }
      e.imp[f.id] = imp;
    });
    days[key] = e;
  }
  const o29 = days['2026-10-29']; if (o29) { o29.score.sleep = 3.5; o29.imp.sleep = 'L'; o29.exp.sleep = 4.0; }
  function setDay(k, sc, ex, imp) { const e = days[k]; if (!e) return; FACTORS.forEach(function (f, i) { e.score[f.id] = sc[i]; e.exp[f.id] = ex[i]; e.imp[f.id] = imp[f.id] || DEF_IMP[f.id]; }); }
  setDay('2026-10-31',
    [6.0, 4.0, 3.5, 5.0, 6.0, 8.5, 7.0, 9.0, 6.5, 7.0, 5.0, null, 6.0, 8.5, 5.0],
    [6.5, 5.0, 5.0, 6.0, 6.5, 8.0, 7.0, 8.5, 6.0, 7.0, 6.0, null, 6.0, 8.5, 5.5],
    { exercise: 'L', nutrition: 'L' });
  setDay('2026-11-01',
    [7.5, 9.0, 8.0, 6.5, 8.0, 8.0, 6.0, 7.5, 8.5, 5.5, 6.5, 8.0, 7.0, 9.0, 7.5],
    [7.0, 8.5, 7.5, 7.0, 7.5, 7.5, 6.5, 7.0, 7.5, 6.0, 7.5, 7.0, 6.5, 9.0, 7.0],
    {});
  return days;
}
function makePlans() {
  const ex = [4.5, 7.5, 7.0, 7.0, 6.5, 7.5, 6.0, 7.0, 7.5, 5.0, 7.5, 8.0, 8.0, 9.0, 7.0];
  const p = { exp: {} };
  FACTORS.forEach(function (f, i) { p.exp[f.id] = ex[i]; });
  const out = {}; out[TODAY] = p; return out;
}
function buildChart(keys, valf, W, H, withTrend, r) {
  const n = keys.length;
  const xs = function (i) { return n <= 1 ? W / 2 : 8 + i * (W - 16) / (n - 1); };
  let lo = 30; keys.forEach(function (k) { const v = valf(k); if (v != null && v < lo) lo = Math.max(0, Math.floor(v / 10) * 10); });
  const ys = function (v) { const c = Math.max(lo, Math.min(100, v)); return 6 + (100 - c) / (100 - lo) * (H - 12); };
  let path = ''; let pen = false; const dots = []; const pts = [];
  keys.forEach(function (k, i) {
    const v = valf(k);
    if (v == null) { pen = false; return; }
    const x = xs(i), y = ys(v);
    path += (pen ? ' L' : ' M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true;
    dots.push({ cx: x.toFixed(1), cy: y.toFixed(1), fill: gcol(v) });
    pts.push([i, v]);
  });
  const out = { path: path.trim() || 'M0 0', dots: dots, r: r, y70: ys(70).toFixed(1), t: { x1: 0, y1: 0, x2: 0, y2: 0, op: 0 } };
  if (withTrend && pts.length > 2) {
    let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = pts.length;
    pts.forEach(function (q) { sx += q[0]; sy += q[1]; sxx += q[0] * q[0]; sxy += q[0] * q[1]; });
    const b = (m * sxy - sx * sy) / (m * sxx - sx * sx); const a = (sy - b * sx) / m;
    out.t = { x1: xs(0).toFixed(1), y1: ys(a).toFixed(1), x2: xs(n - 1).toFixed(1), y2: ys(a + b * (n - 1)).toFixed(1), op: 1 };
  }
  return out;
}

class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.busy = false;
    let S = SAVED || {};
    // Preview builds (window.BD_DEMO) start with sample data so every screen has something to show.
    if (!SAVED && typeof window !== 'undefined' && window.BD_DEMO) {
      START = addDays(TODAY, -60); // sample data runs up to yesterday
      S = { days: makeData(), plans: makePlans(), tasks: makeTasks(), work: makeWork(), notes: makeNotes(), workout: generateWorkout('Back', false, rng(7)), lifts: makeLifts(), wlog: makeWlog(), food: makeFood(), budget: makeBudget(), series: makeSeries(), seriesNextId: 100, nextId: 100, workNextId: 100, setupDone: true };
    }
    const tParts = TODAY.split('-');
    this.state = { tab: 'summary', filter: 'all', open: {}, days: S.days || {}, plans: S.plans || {}, inp: null, month: { y: +tParts[0], m: +tParts[1] - 1 }, sel: null,
      tasks: carryOver((S.tasks || []).map(migrateTask), TODAY), work: carryOver((S.work || []).map(function (w) { return w.date ? w : Object.assign({}, w, { date: TODAY, carried: '' }); }), TODAY),
      workNextId: S.workNextId || 1, workText: '', wDate: TODAY, pMode: 'personal', hMode: 'personal', pick: null, scan: null, rAdd: null, notes: migrateNotes(S.notes) || defaultNotes(), workout: (S.workout && S.workout.items && S.workout.items.some(function (x) { return x.block === 'finish' || x.block === 'cool'; }) && S.workout.items.every(function (x) { return EXERCISES[x.group] || ['cardio', 'bag', 'run', 'walk'].indexOf(x.group) >= 0; })) ? S.workout : null, wOpen: -1, lifts: S.lifts || {}, wx: { off: (S.wx && S.wx.off) || {}, mine: (S.wx && Array.isArray(S.wx.mine)) ? S.wx.mine.filter(function (m) { return EXERCISES[m.group]; }) : [] }, wAdd: null, wList: null, wlMsg: '', wlog: S.wlog || [], food: migrateFood(S.food), budget: migrateBudget(S.budget), bView: 'upcoming', bEdit: null, bBal: null, fView: 'prep', fOpen: null, fSearch: '', fGroups: {}, wArea: (S.workout && S.workout.area) || 'Back', wFinisher: 'bag', nSel: null, nDraft: { text: '', detail: '', who: '', price: '' }, nNew: null, nRename: null, nDel: 0, nDoneOpen: false, journal: S.journal || {}, series: S.series || [], seriesNextId: S.seriesNextId || 1, delAsk: null, nextId: S.nextId || 1, pView: 'day', pDate: TODAY, pWeek: weekKey(TODAY),
      draftC: { text: '', pillar: '' },
      online: (typeof navigator === 'undefined' || navigator.onLine !== false),
      tipPos: S.tipPos || tipPosFromSeen(S.seen), set: this.freshDraft(), msg: '', setup: S.setupDone ? null : { step: 0 }, setupDone: !!S.setupDone, delStep: 0, csv: '',
      hist: S.hist || [],
      add: { open: false, text: '', day: TODAY, week: weekKey(TODAY), pillar: '' } };
  }
  persist() {
    const s = this.state; const names = {}; FACTORS.forEach(function (f) { names[f.id] = f.name; });
    const data = { v: 1, start: START, days: s.days, plans: s.plans, tasks: s.tasks, nextId: s.nextId, work: s.work, workNextId: s.workNextId, notes: s.notes, workout: s.workout, lifts: s.lifts, wlog: s.wlog, wx: s.wx, budget: s.budget, food: s.food, series: s.series, seriesNextId: s.seriesNextId, journal: s.journal, hist: s.hist, tipPos: s.tipPos,
      setupDone: s.setupDone, whist: WHIST, fhist: FHIST, names: names, defImp: DEF_IMP, focus0: FOCUS };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) {}
  }
  componentDidMount() {
    const tick = () => { const t = localToday(); if (t !== TODAY) { TODAY = t; this.setState({ tasks: carryOver(this.state.tasks, t), work: carryOver(this.state.work, t) }); } };
    try { document.addEventListener('visibilitychange', tick); setInterval(tick, 60000); } catch (e) {}
    this._on = () => this.setState({ online: true });
    this._off = () => this.setState({ online: false });
    try { window.addEventListener('online', this._on); window.addEventListener('offline', this._off); } catch (e) {}
  }
  componentWillUnmount() {
    try { window.removeEventListener('online', this._on); window.removeEventListener('offline', this._off); } catch (e) {}
  }

  freshDraft() {
    const names = {}, imp = {}; FACTORS.forEach(function (f) { names[f.id] = f.name; imp[f.id] = DEF_IMP[f.id]; });
    return { w: Object.assign({}, wFor(TODAY)), focus: focusFor(TODAY).slice(), names: names, imp: imp };
  }
  setDraft(p) { this.setState({ set: Object.assign({}, this.state.set, p), msg: '' }); }
  draftValid() { const d = this.state.set; return d.w.physical + d.w.emotional + d.w.financial === 100 && focusOk(d.focus); }
  commitSettings(origin) {
    const s = this.state, d = s.set; const out = [];
    if (!this.draftValid()) { this.setState({ msg: !focusOk(d.focus) ? 'Pick one Focus factor from each pillar.' : 'Pillar weights must add up to 100%.' }); return false; }
    const cw = wFor(TODAY);
    if (cw.physical !== d.w.physical || cw.emotional !== d.w.emotional || cw.financial !== d.w.financial) {
      WHIST = WHIST.filter(function (h) { return h.from !== TODAY; }).concat([{ from: TODAY, w: Object.assign({}, d.w) }]); bumpScores();
      out.push('Pillar weights ' + cw.physical + '/' + cw.emotional + '/' + cw.financial + ' → ' + d.w.physical + '/' + d.w.emotional + '/' + d.w.financial + ' (past days keep old weights)');
    }
    const cf = focusFor(TODAY); const wk = weekKey(TODAY);
    if (cf.slice().sort().join() !== d.focus.slice().sort().join()) {
      FHIST = FHIST.filter(function (h) { return h.from !== wk; }).concat([{ from: wk, list: d.focus.slice() }]); bumpScores();
      out.push('Focus for week of ' + fmtShort(wk) + ': ' + d.focus.map(factorName).join(', '));
    }
    // Importance applies from today on: today's saved check-in (if any) picks up the change; earlier days keep theirs.
    let days = s.days; const td = s.days[TODAY] ? Object.assign({}, s.days[TODAY], { imp: Object.assign({}, s.days[TODAY].imp) }) : null;
    FACTORS.forEach(function (f) {
      const nn = (d.names[f.id] || '').trim();
      if (nn && nn !== f.name) { out.push('Renamed ' + f.name + ' → ' + nn); f.name = nn; }
      if (d.imp[f.id] !== DEF_IMP[f.id]) { out.push(f.name + ' importance ' + INAME[DEF_IMP[f.id]] + ' → ' + INAME[d.imp[f.id]] + ' (from today on)'); DEF_IMP[f.id] = d.imp[f.id]; if (td) td.imp[f.id] = d.imp[f.id]; }
    });
    if (td) { days = Object.assign({}, s.days); days[TODAY] = td; }
    if (origin === 'setup') out.push('Setup completed');
    const hist = out.map(function (t) { return { date: fmtShort(TODAY), txt: t }; }).reverse().concat(s.hist);
    this.setState({ days: days, hist: hist, msg: origin === 'setup' ? '' : (out.length ? 'Saved ' + out.length + (out.length === 1 ? ' change.' : ' changes.') : 'No changes to save.'), setup: null, set: this.freshDraft() });
    return true;
  }
  buildCsv() {
    const s = this.state; const head = ['date', 'overall_pct', 'physical_pct', 'emotional_pct', 'financial_pct'];
    FACTORS.forEach(function (f) { head.push(f.id + '_score', f.id + '_importance', f.id + '_expected'); });
    head.push('note', 'edited_on', 'journal');
    const q = function (v) { const t = v == null ? '' : String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const r1d = function (v) { return v == null ? '' : (Math.round(v * 10) / 10).toFixed(1); };
    const rows = Object.keys(s.days).sort().map(function (k) {
      const e = s.days[k]; const sd = scoreDay(e, 'score');
      const row = [k, r1d(sd.overall), r1d(sd.pillars.physical), r1d(sd.pillars.emotional), r1d(sd.pillars.financial)];
      FACTORS.forEach(function (f) { row.push(e.score[f.id] == null ? 'N/A' : e.score[f.id], e.imp[f.id], e.exp[f.id] == null ? '' : e.exp[f.id]); });
      row.push(e.note || '', e.edited || '', s.journal[k] || '');
      return row.map(q).join(',');
    });
    return [head.join(',')].concat(rows).join('\n');
  }
  // Tips never run out: walk through the factor's library, then start a new shuffled round.
  tipFor(fid) { const lib = TIPLIB[fid] || []; if (!lib.length) return null; const p = this.state.tipPos[fid] || { r: 0, i: 0 }; return lib[tipOrder(fid, p.r)[p.i]]; }
  newTip(fid) {
    const n = (TIPLIB[fid] || []).length; if (!n) return;
    const p = this.state.tipPos[fid] || { r: 0, i: 0 }; const np = p.i + 1 < n ? { r: p.r, i: p.i + 1 } : { r: p.r + 1, i: 0 };
    const pos = Object.assign({}, this.state.tipPos); pos[fid] = np; this.setState({ tipPos: pos });
  }
  patchAdd(p) { this.setState({ add: Object.assign({}, this.state.add, p) }); }
  openAdd(kind) {
    const s = this.state; kind = kind || 'personal';
    let day, wk;
    if (kind === 'work') { day = s.wDate; wk = weekKey(s.wDate); }
    else { day = s.pView === 'day' ? s.pDate : 'week'; wk = s.pView === 'day' ? weekKey(s.pDate) : s.pWeek; }
    this.setState({ add: { open: true, kind: kind, text: '', day: day, week: wk, pillar: '', time: '', rep: 'none', wdays: day === 'week' ? [] : [day] } });
  }
  addReady(a) { return !!a.text.trim() && (a.kind === 'work' || !!a.pillar) && (a.rep !== 'weekly' || a.wdays.length > 0); }
  submitAdd() {
    const a = this.state.add; if (!this.addReady(a)) return;
    if (a.rep !== 'none') {
      const start = a.rep === 'weekly' ? a.wdays.slice().sort()[0] : (a.day === 'week' ? a.week : a.day);
      this.addSeries(a.kind, a.text, a.pillar, { type: a.rep, days: a.rep === 'weekly' ? a.wdays.map(dow0) : [] }, start, a.time);
    } else if (a.kind === 'work') this.addWorkItem(a.text, a.day === 'week' ? a.week : a.day, a.time);
    else { const isWeek = a.day === 'week'; this.addTask(a.text, isWeek ? null : a.day, isWeek ? a.week : null, a.pillar, isWeek ? '' : a.time); }
    this.setState({ add: Object.assign({}, this.state.add, { open: false, text: '' }) });
  }
  addSeries(kind, text, pillar, rule, start, time) {
    if (!text || !text.trim() || (kind === 'personal' && !pillar)) return false;
    const sr = { id: this.state.seriesNextId, kind: kind, text: text.trim(), time: time || '', pillar: kind === 'personal' ? pillar : '', rule: rule, start: start, end: null, marks: {} };
    this.setState({ series: this.state.series.concat([sr]), seriesNextId: this.state.seriesNextId + 1 });
    return true;
  }
  // A day's copy of a repeating to-do looks like a normal one, with id 's<series>@<date>'.
  occurrences(kind, k) {
    return this.state.series.filter(function (sr) { return sr.kind === kind && repeatsOn(sr, k); }).map(function (sr) {
      const m = sr.marks[k] || null;
      return { id: 's' + sr.id + '@' + k, sid: sr.id, date: k, week: null, text: sr.text, time: sr.time || '', pillar: sr.pillar, done: m === 'done', mark: m, carried: '', rec: repeatLabel(sr.rule) };
    });
  }
  markSeries(sid, k, fn) {
    this.setState({ series: this.state.series.map(function (sr) { if (sr.id !== sid) return sr; const marks = Object.assign({}, sr.marks); const nm = fn(marks[k] || null); if (nm) marks[k] = nm; else delete marks[k]; return Object.assign({}, sr, { marks: marks }); }) });
  }
  addTask(text, date, week, pillar, time) {
    if (!text || !text.trim() || !pillar) return false;
    const t = { id: this.state.nextId, text: text.trim(), date: date, week: week, pillar: pillar, time: time || '', done: false, mark: null, carried: '' };
    this.setState({ tasks: this.state.tasks.concat([t]), nextId: this.state.nextId + 1 });
    return true;
  }
  toggleTask(t) {
    if (t.sid) { this.markSeries(t.sid, t.date, function (m) { return m === 'done' ? null : 'done'; }); return; }
    this.setState({ tasks: this.state.tasks.map(function (x) { return x.id === t.id ? Object.assign({}, x, { done: !x.done, mark: x.done ? null : 'done' }) : x; }) });
  }
  setMark(t, m) {
    if (t.sid) { this.markSeries(t.sid, t.date, function (cur) { return cur === m ? null : m; }); return; }
    this.setState({ tasks: this.state.tasks.map(function (x) { if (x.id !== t.id) return x; const nm = x.mark === m ? null : m; return Object.assign({}, x, { mark: nm, done: nm === 'done' }); }) });
  }
  delTask(t) {
    if (t.sid) { this.setState({ delAsk: { sid: t.sid, date: t.date, text: t.text } }); return; }
    this.setState({ tasks: this.state.tasks.filter(function (x) { return x.id !== t.id; }) });
  }
  // Removing a repeating to-do: skip just this day, or stop it from this day on (earlier days keep their ticks).
  skipOne() { const d = this.state.delAsk; this.markSeries(d.sid, d.date, function () { return 'skip'; }); this.setState({ delAsk: null }); }
  stopSeries() {
    const d = this.state.delAsk;
    this.setState({ delAsk: null, series: this.state.series.map(function (sr) { return sr.id === d.sid ? Object.assign({}, sr, { end: addDays(d.date, -1) }) : sr; }).filter(function (sr) { return !sr.end || sr.end >= sr.start; }) });
  }
  // Work to-dos: day by day, separate from personal to-dos and never part of the check-in.
  addWorkItem(text, date, time) {
    if (!text || !text.trim()) return false;
    this.setState({ work: this.state.work.concat([{ id: this.state.workNextId, text: text.trim(), date: date, time: time || '', done: false, carried: '' }]), workNextId: this.state.workNextId + 1 });
    return true;
  }
  addWork() { if (this.addWorkItem(this.state.workText, this.state.wDate)) this.setState({ workText: '' }); }
  toggleWork(w) {
    if (w.sid) { this.markSeries(w.sid, w.date, function (m) { return m === 'done' ? null : 'done'; }); return; }
    this.setState({ work: this.state.work.map(function (x) { return x.id === w.id ? Object.assign({}, x, { done: !x.done }) : x; }) });
  }
  delWork(w) {
    if (w.sid) { this.setState({ delAsk: { sid: w.sid, date: w.date, text: w.text } }); return; }
    this.setState({ work: this.state.work.filter(function (x) { return x.id !== w.id; }) });
  }
  // History shows only to-dos added for a specific date: no repeating copies, no anytime-this-week items.
  datedFor(work, k) { return byTime((work ? this.state.work : this.state.tasks).filter(function (t) { return t.date === k; })); }
  workForDay(k) { return byTime(this.state.work.filter(function (w) { return w.date === k; }).concat(this.occurrences('work', k))); }
  taskRow(t, showWhen) {
    const bits = [];
    if (t.time) bits.push(fmtTime(t.time));
    if (t.rec) bits.push('↻ ' + t.rec);
    if (t.carried) bits.push('Carried over from ' + t.carried);
    if (showWhen && t.week) bits.push('This week');
    return {
      hasTag: !!t.pillar, tag: pillarName(t.pillar), tagCol: PCOL[t.pillar] || '#8E8E93',
      text: t.text, done: t.done, notDone: !t.done, doneStr: t.done ? 'true' : 'false',
      aria: (t.done ? 'Mark not done: ' : 'Mark done: ') + t.text,
      textStyle: t.done ? 'color: #8E8E93; text-decoration: line-through' : 'color: #FFFFFF',
      hasSub: bits.length > 0, sub: bits.join(' · '),
      toggle: () => this.toggleTask(t), del: () => this.delTask(t),
      yes: () => this.setMark(t, 'done'), no: () => this.setMark(t, 'not'),
      yesP: t.mark === 'done' ? 'true' : 'false', noP: t.mark === 'not' ? 'true' : 'false',
      yesAria: 'Done: ' + t.text, noAria: 'Not done: ' + t.text,
      yesStyle: t.mark === 'done' ? 'background: #1FA34A; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
      noStyle: t.mark === 'not' ? 'background: #C4161C; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93'
    };
  }
  // Three big Physical / Emotional / Financial buttons used when adding a personal to-do.
  pillarPicks(cur, pick) {
    return PILLARS.map(function (p) { const on = cur === p.id; return { name: p.name, selStr: on ? 'true' : 'false', style: on ? 'background: ' + PCOL[p.id] + '; color: #000000' : 'background: #2C2C2E; color: ' + PCOL[p.id], pick: function () { pick(p.id); } }; });
  }
  addFromCheckin() {
    const s = this.state; const d = s.draftC; const tom = addDays(s.inp.date, 1);
    const ok = this.addTask(d.text, tom, null, d.pillar);
    if (ok) this.setState({ draftC: Object.assign({}, d, { text: '' }) });
  }
  tasksForDay(k, includeWeek) {
    const wk = weekKey(k);
    return byTime(this.state.tasks.filter(function (t) { return t.date === k || (includeWeek && t.week === wk); }).concat(this.occurrences('personal', k)));
  }

  // Importance is set in Settings. A saved day keeps the importance it was saved with; anything new uses Settings.
  impPrefill(date, f) { const d = this.state.days[date]; return d ? d.imp[f] : DEF_IMP[f]; }
  // Importance for the check-in being done: a change made on the card counts for that day only.
  impFor(inp, f) { return (inp.a.imp && inp.a.imp[f]) || this.impPrefill(inp.date, f); }
  startInput(date) {
    const e = this.state.days[date];
    const a = { score: {}, imp: {} };
    if (e) FACTORS.forEach(function (f) { a.score[f.id] = e.score[f.id] == null ? 'NA' : e.score[f.id]; });
    const from = this.state.tab === 'input' ? (this.state.inp && this.state.inp.from) || 'summary' : this.state.tab || 'summary';
    this.setState({ tab: 'input', sel: null, inp: { date: date, fi: 0, act: 0, a: a, phase: 'q', note: e ? e.note : '', from: from } });
  }
  patchInp(p) { this.setState({ inp: Object.assign({}, this.state.inp, p) }); }
  setAnswer(key, f, v) {
    const inp = this.state.inp; const a = Object.assign({}, inp.a); a[key] = Object.assign({}, a[key]); a[key][f] = v; return a;
  }
  // Swipe check-in: one answer per factor card, for the day being rated. (Predicting tomorrow was removed, Nov 2026.)
  answer(v) {
    const inp = this.state.inp; if (!inp || inp.phase !== 'q') return;
    const f = FACTORS[inp.fi].id; const a = this.setAnswer('score', f, v);
    if (inp.fi >= 14) { this.setState({ inp: Object.assign({}, inp, { a: a, act: 0, phase: 'plan' }) }); return; }
    this.setState({ inp: Object.assign({}, inp, { a: a, fi: inp.fi + 1, act: 0 }) });
  }
  back() {
    const inp = this.state.inp;
    if (inp.phase === 'note') { this.patchInp({ phase: 'plan' }); return; }
    if (inp.phase === 'plan') { this.patchInp({ phase: 'q', fi: 14, act: 0 }); return; }
    if (inp.fi > 0) this.patchInp({ fi: inp.fi - 1, act: 0 });
    else this.setState({ tab: inp.from || 'summary', inp: null }); // Back on the first card leaves the check-in
  }
  // Card drag: move the card directly while the finger is down (no re-render), decide on release.
  // Up = Good, right = Okay, down = Bad. Left and short drags snap back (Back is a button).
  swipeStart(ev) {
    if (this.busy) return; const el = ev.currentTarget;
    if (ev.target && ev.target.closest && ev.target.closest('select, label, button')) return; // the importance picker isn't a swipe
    this.drag = { x: ev.clientX, y: ev.clientY, el: el, id: ev.pointerId };
    try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    el.style.transition = 'none';
  }
  swipeMove(ev) {
    const d = this.drag; if (!d || ev.pointerId !== d.id) return;
    const dx = ev.clientX - d.x, dy = ev.clientY - d.y; d.dx = dx; d.dy = dy;
    d.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx / 22) + 'deg)';
    const dir = swipeDir(dx, dy, 24);
    d.el.style.boxShadow = dir === 'good' ? '0 0 0 4px #1FA34A' : dir === 'okay' ? '0 0 0 4px #FFD60A' : dir === 'bad' ? '0 0 0 4px #E0201B' : '';
  }
  swipeEnd(ev) {
    const d = this.drag; if (!d || (ev && ev.pointerId !== d.id)) return; this.drag = null;
    let dir = swipeDir(d.dx || 0, d.dy || 0, 70); if (dir === 'back') dir = null; // left does nothing; Back is a button
    d.el.style.transition = 'transform 0.18s ease-out'; d.el.style.boxShadow = '';
    if (!dir) { d.el.style.transform = ''; return; }
    const off = { good: 'translate(0,-140%)', okay: 'translate(140%,0) rotate(12deg)', bad: 'translate(0,140%)', back: 'translate(-140%,0) rotate(-12deg)' }[dir];
    d.el.style.transform = off; this.busy = true;
    setTimeout(() => { this.busy = false; d.el.style.transition = 'none'; d.el.style.transform = ''; this.choose(dir); }, 170);
  }
  choose(dir) { if (dir === 'back') this.back(); else this.answer(SWIPE_SCORE[dir]); }
  save() {
    const s = this.state; const inp = s.inp; const date = inp.date; const old = s.days[date];
    const e = { date: date, score: {}, imp: {}, exp: {}, scale: 9, note: inp.note || '', edited: old ? fmtShort(TODAY) : '' };
    FACTORS.forEach((f) => {
      const v = inp.a.score[f.id]; e.score[f.id] = (v === 'NA' || v == null) ? null : v;
      e.imp[f.id] = this.impFor(inp, f.id);
      e.exp[f.id] = old && old.exp && e.score[f.id] != null ? old.exp[f.id] : null; // past predictions are kept as history; none are made now
    });
    const days = Object.assign({}, s.days); days[date] = e;
    this.setState({ days: days, inp: Object.assign({}, inp, { phase: 'done' }) });
  }
  go(tab) {
    if (tab === 'input') { this.startInput(TODAY); return; } // Check-in starts from Summary; no tab of its own
    if (tab === 'notes') { this.setState({ tab: 'planner', pMode: 'notes', sel: null }); return; } // Notes live in Planner
    this.setState({ tab: tab, sel: null });
  }
  shiftMonth(n) {
    let y = this.state.month.y, m = this.state.month.m + n;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    const v = y * 12 + m; const sp = START.split('-'), tp = TODAY.split('-'); if (v < (+sp[0]) * 12 + (+sp[1] - 1) || v > (+tp[0]) * 12 + (+tp[1] - 1) + 12) return; // up to a year ahead, to see planned to-dos
    this.setState({ month: { y: y, m: m } });
  }
  // Scan: photo -> on-phone text reading -> review sheet -> to-dos on the right days.
  onScanFile(ev) {
    const f = ev && ev.target && ev.target.files && ev.target.files[0]; if (!f) return;
    try { ev.target.value = ''; } catch (e) {}
    const kind = this.state.pMode === 'work' ? 'work' : 'personal';
    const def = kind === 'work' ? this.state.wDate : this.state.pDate;
    this.setState({ scan: { step: 'reading', kind: kind, def: def, status: 'Getting ready…', pct: 0, rows: [] } });
    readPhoto(f, (st, p) => { if (!this.state.scan || this.state.scan.step !== 'reading') return; this.patchScan({ status: st === 'recognizing text' ? 'Reading your list…' : 'Getting ready… (first time takes a bit longer)', pct: Math.round(p * 100) }); })
      .then((txt) => { if (this.state.scan) this.showScan(txt); })
      .catch(() => { if (this.state.scan) this.patchScan({ step: 'error', msg: navigator.onLine === false ? 'The first scan needs internet to download the text reader. After that, scanning works offline.' : 'Couldn’t read that photo. Try again with the list flat, well lit and filling the frame.' }); });
  }
  showScan(txt) {
    const sc = this.state.scan; const rows = parseScan(txt, TODAY);
    let n = 0;
    this.setState({ scan: Object.assign({}, sc, { step: rows.length ? 'review' : 'error', msg: rows.length ? '' : 'No list found in that photo. Printed text works best; try a clearer, closer photo.',
      rows: rows.map(function (r) { return { id: ++n, on: true, text: r.text, date: r.date || sc.def, time: r.time, rep: r.rep, days: r.days, pillar: sc.kind === 'work' ? '' : r.pillar }; }) }) });
  }
  patchScan(p) { this.setState({ scan: Object.assign({}, this.state.scan, p) }); }
  patchScanRow(id, p) { this.patchScan({ rows: this.state.scan.rows.map(function (r) { return r.id === id ? Object.assign({}, r, p) : r; }) }); }
  scanRowOk(sc, r) { return !!r.text.trim() && !!r.date && (sc.kind === 'work' || !!r.pillar); }
  addScanned() {
    const sc = this.state.scan; let added = 0;
    sc.rows.forEach((r) => {
      if (!r.on || !this.scanRowOk(sc, r)) return;
      if (r.rep !== 'none') this.addSeries(sc.kind, r.text, r.pillar, { type: r.rep, days: r.rep === 'weekly' ? r.days : [] }, r.date, r.time);
      else if (sc.kind === 'work') this.addWorkItem(r.text, r.date, r.time);
      else this.addTask(r.text, r.date, null, r.pillar, r.time);
      added++;
    });
    if (added) this.setState({ scan: null });
  }
  // Notes
  patchNotes(p) { this.setState({ notes: Object.assign({}, this.state.notes, p) }); }
  addNoteItem() {
    const s = this.state, d = s.nDraft, sec = s.notes.sections.filter((x) => x.id === s.nSel)[0]; if (!sec || !d.text.trim()) return;
    const it = { id: s.notes.nextId, sid: sec.id, text: d.text.trim(), detail: (d.detail || '').trim(), done: false, added: TODAY, who: sec.kind === 'gift' ? ((d.who || '').trim() || 'Me') : '', price: sec.kind === 'gift' ? parsePrice(d.price) : null };
    this.setState({ notes: Object.assign({}, s.notes, { items: s.notes.items.concat([it]), nextId: s.notes.nextId + 1 }), nDraft: { text: '', detail: '', who: sec.kind === 'gift' ? d.who : '', price: '' } });
  }
  toggleNote(id) { this.patchNotes({ items: this.state.notes.items.map((x) => (x.id === id ? Object.assign({}, x, { done: !x.done, doneOn: x.done ? null : TODAY }) : x)) }); }
  delNote(id) { this.patchNotes({ items: this.state.notes.items.filter((x) => x.id !== id) }); }
  clearDoneNotes(sid) { this.patchNotes({ items: this.state.notes.items.filter((x) => !(x.sid === sid && x.done)) }); }
  addSection(name) {
    const n = (name || '').trim(); if (!n) return; const s = this.state.notes;
    this.setState({ notes: Object.assign({}, s, { sections: s.sections.concat([{ id: s.nextId, name: n, kind: /gift/i.test(n) ? 'gift' : 'list' }]), nextId: s.nextId + 1 }), nNew: null });
  }
  renameSection(id, name) { const n = (name || '').trim(); if (!n) return; this.patchNotes({ sections: this.state.notes.sections.map((x) => (x.id === id ? Object.assign({}, x, { name: n }) : x)) }); this.setState({ nRename: null }); }
  deleteSection(id) { const s = this.state.notes; this.setState({ notes: Object.assign({}, s, { sections: s.sections.filter((x) => x.id !== id), items: s.items.filter((x) => x.sid !== id) }), nSel: null, nDel: 0 }); }
  // Workout generator
  setWorkout(w) { this.setState({ workout: w }); }
  genWorkout() { this.setState({ wOpen: -1 }); this.setWorkout(Object.assign(generateWorkout(this.state.wArea, this.state.wFinisher, Math.random, this.state.wx), { wid: Date.now() })); }
  // Today's workout: take one out, or add one (from the area's lists, or typed in)
  removeExercise(i) { const w = this.state.workout; if (!w || w.items.length <= 1) return; this.setState({ wOpen: -1 }); this.setWorkout(Object.assign({}, w, { items: w.items.filter((x, j) => j !== i) })); }
  addExercise(group, name, scheme) {
    const w = this.state.workout; if (!w) return; const block = group === 'custom' ? 'strength' : blockOf(group);
    const pick = group === 'custom' ? null : exPool(group, this.state.wx).filter((x) => x[0] === name)[0];
    const it = { name: name, scheme: pick ? pick[1] : scheme, rest: block === 'strength' ? (BIG_GROUPS.indexOf(group) >= 0 ? 'rest 2–3 min' : 'rest 90 s–2 min') : '', group: group, block: block, done: false };
    if (pick && pick[2]) it.mins = pick[2];
    // goes at the end of its part (warm-up, strength or cardio), before the finisher / cool-down
    const items = w.items.slice(); let at = -1; items.forEach((x, j) => { if (x.block === block) at = j; });
    if (at < 0) { at = items.findIndex((x) => x.block === 'finish' || x.block === 'cool'); at = at < 0 ? items.length - 1 : at - 1; }
    items.splice(at + 1, 0, it); this.setWorkout(Object.assign({}, w, { items: items })); this.setState({ wAdd: null, wMsg: 'Added ' + name + '.' });
  }
  // My exercise list: remove built-in ones from future workouts, add my own
  patchWx(p) { this.setState({ wx: Object.assign({ off: {}, mine: [] }, this.state.wx, p) }); }
  toggleOff(group, name) {
    const wx = this.state.wx || {}; const off = Object.assign({}, wx.off || {}); const k = group + '|' + name;
    if (off[k]) delete off[k]; else { if (exPool(group, wx).length <= 1 && exPool(group, wx)[0][0] === name) { this.setState({ wlMsg: 'Keep at least one exercise in each part so every workout stays complete.' }); return; } off[k] = true; }
    this.patchWx({ off: off }); this.setState({ wlMsg: '' });
  }
  saveMyExercise() {
    const L = this.state.wList; if (!L || !L.addG) return; const name = (L.name || '').trim(); const scheme = (L.scheme || '').trim() || '3 × 10';
    if (!name) { this.setState({ wlMsg: 'Give the exercise a name.' }); return; }
    const wx = this.state.wx || {}; if (exPool(L.addG, wx).some((x) => x[0].toLowerCase() === name.toLowerCase())) { this.setState({ wlMsg: name + ' is already in that list.' }); return; }
    this.patchWx({ mine: (wx.mine || []).concat([{ group: L.addG, name: name.slice(0, 60), scheme: scheme.slice(0, 60), how: (L.how || '').trim().slice(0, 300) }]) });
    this.setState({ wList: Object.assign({}, L, { addG: null, name: '', scheme: '', how: '' }), wlMsg: 'Added ' + name + '.' });
  }
  deleteMyExercise(group, name) { const wx = this.state.wx || {}; this.patchWx({ mine: (wx.mine || []).filter((m) => !(m.group === group && m.name === name)) }); this.setState({ wlMsg: '' }); }
  // Everything else done on a day, for History: the other to-do list, logged workouts and notes activity.
  dayLog(k, hw) {
    const s = this.state; const out = []; const row = (text, sub, done) => ({ text: text, sub: sub || '', hasSub: !!sub, done: !!done, notDone: !done, textStyle: done ? 'color: #FFFFFF' : 'color: #C7C7CC' });
    const other = this.datedFor(!hw, k);
    if (other.length) out.push({ title: hw ? 'To-dos' : 'Work to-dos', count: k > TODAY ? other.length + ' planned' : other.filter((t) => t.done).length + ' of ' + other.length + ' done', rows: other.map((t) => this.taskRow(t, true)) });
    s.wlog.filter((e) => e.date === k).forEach((e) => {
      out.push({ title: workoutTitle(e.area), count: '≈ ' + e.mins + ' min · ' + e.items.length + ' of ' + e.of + ' done', rows: e.items.map((x) => {
        let sub = x.scheme; if (x.w != null) { const last = lastLift(s.lifts, x.name, k); const d = last ? Math.round((x.w - last.w) * 10) / 10 : null;
          sub += ' · ' + fmtLb(x.w) + (d == null ? '' : d > 0 ? ' (▲ ' + fmtLb(d) + ')' : d < 0 ? ' (▼ ' + fmtLb(-d) + ')' : ' (same)'); }
        return row(x.name, sub, true);
      }) });
    });
    const secName = (id) => (s.notes.sections.filter((x) => x.id === id)[0] || { name: 'Notes' }).name;
    const nRows = [];
    s.notes.items.forEach((x) => { if (x.added === k) nRows.push(row(x.text + (x.who && x.who !== 'Me' ? ' for ' + x.who : ''), 'Added to ' + secName(x.sid), false)); if (x.doneOn === k) nRows.push(row(x.text, 'Checked off in ' + secName(x.sid), true)); });
    if (nRows.length) out.push({ title: 'Notes', count: nRows.length === 1 ? '1 change' : nRows.length + ' changes', rows: nRows });
    return out;
  }
  // Food: meal prep picks, dinner plan, grocery checks. Changing what's planned clears the checks.
  patchFood(p, keepGot) { const f = Object.assign({}, this.state.food, p); if (!keepGot) { f.got = {}; f.haveOk = {}; } if (p.dinner || p.prep) f.week = weekKey(TODAY); this.setState({ food: f }); }
  // Dinners are picked from the list: up to 7 a week. Tapping again takes one off.
  toggleDinner(id) {
    const d = (this.state.food.dinner || []).slice(); const i = d.indexOf(id);
    if (i >= 0) d.splice(i, 1); else if (d.length < 7) d.push(id); else return;
    this.patchFood({ dinner: d.length ? d : null });
  }
  // One meal prep a week (it covers lunches). Picking another recipe replaces it and keeps the portion count.
  addPrep(id) { const p = this.state.food.prep; if (p.length && p[0].id === id) return; this.patchFood({ prep: [{ id: id, portions: p.length ? p[0].portions : 5 }] }); }
  // Remove a recipe from my list (kept in a Hidden group to bring back). Hiding also takes it off this week's picks.
  hideRecipe(id, on) {
    const f = this.state.food; const h = Object.assign({}, f.hidden); if (on) h[id] = true; else delete h[id];
    const p = { hidden: h };
    if (on && f.prep.some((x) => x.id === id)) p.prep = [];
    if (on && f.dinner && f.dinner.indexOf(id) >= 0) { const d = f.dinner.filter((x) => x !== id); p.dinner = d.length ? d : null; }
    this.patchFood(p, !(p.prep || p.dinner)); this.setState({ fOpen: null });
  }
  // ---- Budget: add / edit / delete a bill or payday ----
  openBill(kind) { const d = +TODAY.slice(8, 10); this.setState({ bEdit: { id: null, kind: kind, name: '', amt: '', rep: kind === 'income' ? 'biweekly' : 'monthly', day: d, day2: d <= 15 ? d + 15 : d - 15, month: +TODAY.slice(5, 7) - 1, start: TODAY, cat: 'Other', auto: false, back: '', varies: false, amtMonth: TODAY.slice(0, 7), err: '', delAsk: false } }); }
  // `date`: the due date tapped in Upcoming / Paychecks, so a changing bill (credit card) edits that month's amount
  editBill(id, date) { const x = this.state.budget.items.filter((i) => i.id === id)[0]; if (!x) return;
    const k = date || budgetDates(x, TODAY, addDays(TODAY, 400))[0] || TODAY; const m = k.slice(0, 7);
    const a = x.varies ? amtFor(x, k).amt : x.amt;
    this.setState({ bEdit: Object.assign({ day: 1, day2: 15, month: 0, start: TODAY, cat: 'Other' }, x, { amt: a > 0 ? String(a) : '', back: x.backShare > 0 ? fmtShare(x.backShare) : x.back > 0 ? String(x.back) : '', amtMonth: m, err: '', delAsk: false }) }); }
  saveBalance() { const v = parsePrice(String(this.state.bBal != null ? this.state.bBal : '').replace(/^-/, '')); const neg = /^\s*-/.test(this.state.bBal || '');
    if (v == null) { this.setState({ bBal: null }); return; } this.setState({ budget: Object.assign({}, this.state.budget, { bal: neg ? -v : v, balDate: TODAY }), bBal: null }); }
  patchB(p) { if (this.state.bEdit) this.setState({ bEdit: Object.assign({}, this.state.bEdit, p, { err: '' }) }); }
  saveBill() {
    const E = this.state.bEdit; if (!E) return; const name = (E.name || '').trim(); const amt = parsePrice(E.amt);
    if (!name) { this.setState({ bEdit: Object.assign({}, E, { err: 'Give it a name.' }) }); return; }
    const blankOk = E.kind === 'bill' && E.varies && !String(E.amt || '').trim(); // a changing bill can wait for its amount
    if (!(amt > 0) && !blankOk) { this.setState({ bEdit: Object.assign({}, E, { err: E.varies ? 'Enter the amount, like 92.40, or leave it blank until you know.' : 'Enter the amount, like 1500 or 11.99.' }) }); return; }
    if ((E.rep === 'weekly' || E.rep === 'biweekly') && !/^\d{4}-\d{2}-\d{2}$/.test(E.start || '')) { this.setState({ bEdit: Object.assign({}, E, { err: 'Pick a date it’s due.' }) }); return; }
    const B = this.state.budget; const id = E.id || B.nextId;
    const back = parseBack(E.back); if (E.kind === 'bill' && back == null) { this.setState({ bEdit: Object.assign({}, E, { err: 'Enter what roommates pay back, like 1000, 2/3 or 67%, or leave it blank.' }) }); return; }
    const it = { id: id, kind: E.kind, name: name.slice(0, 40), amt: amt || 0, rep: E.rep, day: +E.day || 1, auto: E.kind === 'bill' && !!E.auto, cat: E.kind === 'bill' ? E.cat : '' };
    if (E.kind === 'bill' && back.amt) it.back = back.amt; if (E.kind === 'bill' && back.share) it.backShare = back.share;
    if (E.kind === 'bill' && E.varies) { const old = B.items.filter((x) => x.id === id)[0]; it.varies = true; it.amts = Object.assign({}, old && old.amts); const m = E.amtMonth || TODAY.slice(0, 7);
      if (amt > 0) it.amts[m] = amt; else delete it.amts[m]; const ks = Object.keys(it.amts).sort(); it.amt = ks.length ? it.amts[ks[ks.length - 1]] : 0; }
    if (E.rep === 'semimonthly') it.day2 = +E.day2 || 15; if (E.rep === 'yearly') it.month = +E.month || 0; if (E.rep === 'weekly' || E.rep === 'biweekly') it.start = E.start;
    const items = B.items.filter((x) => x.id !== id).concat([it]);
    this.setState({ budget: Object.assign({}, B, { items: items, nextId: E.id ? B.nextId : B.nextId + 1 }), bEdit: null }); // keeps the balance and payback settings
  }
  deleteBill() { const E = this.state.bEdit; if (!E || !E.id) return; if (!E.delAsk) { this.setState({ bEdit: Object.assign({}, E, { delAsk: true }) }); return; }
    const B = this.state.budget; this.setState({ budget: Object.assign({}, B, { items: B.items.filter((x) => x.id !== E.id) }), bEdit: null }); }
  // ---- Recipes: add my own, or edit any recipe (mine in food.mine; changes to cookbook ones in food.edits) ----
  openRecipe(kind) { this.setState({ rAdd: { id: null, book: false, kind: kind, name: '', serves: kind === 'prep' ? 5 : 2, cal: '', protein: '', link: '', steps: '', paste: '', rows: [], nk: 1, reading: false, status: '', pct: 0, err: '', delAsk: false } }); }
  editRecipe(id) {
    const r = PREP_BOOK.concat(DINNER_BOOK).filter((x) => x.id === id)[0]; if (!r) return; const book = !r.mine;
    this.setState({ rAdd: { id: r.id, book: book, edited: !!r.edited, kind: PREP_BOOK.indexOf(r) >= 0 ? 'prep' : 'dinner', name: r.name, serves: r.serves, servesSet: true, calSet: true, protSet: true,
      cal: r.cal ? String(r.cal) : '', protein: r.protein ? String(r.protein) : '', link: r.link || '', steps: r.steps || '', paste: '', rows: r.ing.map((g, i) => toRow(g, i + 1)), nk: r.ing.length + 1,
      page: r.page || 0, reading: false, status: '', pct: 0, err: '', delAsk: false } }); }
  patchR(p) { if (this.state.rAdd) this.setState({ rAdd: Object.assign({}, this.state.rAdd, p) }); }
  // pasted text: servings, calories and protein found in it fill in the boxes Lance hasn't set himself
  onRecipeText(v) { const R = this.state.rAdd; if (!R) return; const m = parseRecipeText(v).meta; const p = { paste: v, err: '' };
    if (!R.servesSet && m.serves) p.serves = Math.min(20, m.serves); if (!R.calSet && m.cal) p.cal = String(m.cal); if (!R.protSet && m.protein) p.protein = String(m.protein); if (!R.name && m.title) p.nameGuess = m.title; this.patchR(p); }
  // read lines into editable rows (from the paste box or a photo)
  addLines(text, extra) {
    const R = this.state.rAdd; if (!R) return 0; const P = parseRecipeText(text); let nk = R.nk || 1;
    const rows = R.rows.concat(P.rows.filter((x) => x.ing).map((x) => toRow(x.ing, nk++, x.check)));
    const n = rows.length - R.rows.length; const meta = P.meta;
    this.patchR(Object.assign({ rows: rows, nk: nk, paste: '', name: R.name || meta.title || R.nameGuess || '', err: n ? '' : 'No ingredients found. Write one per line with the amount first, like “1 lb ground beef”.' }, extra || {}));
    return n;
  }
  setRow(k, field, v) { const R = this.state.rAdd; if (!R) return;
    this.patchR({ rows: R.rows.map((x) => { if (x.k !== k) return x; const y = Object.assign({}, x); y[field] = v; if (field === 'aisle') y.aisleSet = true; if (field === 'amt' || field === 'unit') y.check = false; if (field === 'name' && !x.aisleSet) y.aisle = guessAisle(v); return y; }) }); }
  delRow(k) { const R = this.state.rAdd; if (R) this.patchR({ rows: R.rows.filter((x) => x.k !== k) }); }
  addRow() { const R = this.state.rAdd; if (!R) return; const nk = R.nk || 1; this.patchR({ rows: R.rows.concat([{ k: nk, name: '', amt: '', unit: 'each', aisle: 'Produce', aisleSet: false }]), nk: nk + 1, focusRow: nk }); }
  onRecipePhoto(ev) {
    const files = ev && ev.target && ev.target.files ? Array.prototype.slice.call(ev.target.files) : []; if (!files.length) return;
    try { ev.target.value = ''; } catch (e) {}
    const n = files.length; let i = 0; let got = '';
    const next = () => {
      if (!this.state.rAdd) return;
      if (i >= n) { this.addRecipeText(got); return; }
      const f = files[i++];
      this.patchR({ reading: true, err: '', pct: 0, status: 'Getting ready… (first time takes a bit longer)' });
      readPhoto(f, (st, p) => { if (this.state.rAdd && this.state.rAdd.reading) this.patchR({ status: st === 'recognizing text' ? 'Reading ' + (n > 1 ? 'photo ' + i + ' of ' + n : 'your photo') + '…' : 'Getting ready… (first time takes a bit longer)', pct: Math.round(p * 100) }); })
        .then((t) => { got += (got ? '\n' : '') + t; next(); })
        .catch(() => this.patchR({ reading: false, err: navigator.onLine === false ? 'The first photo needs internet to download the text reader. After that it works offline.' : 'Couldn’t read that photo. Try a clear, close screenshot or photo of the ingredient list.' }));
    };
    next();
  }
  // Text read from photos: ingredients become rows, the method (after "Instructions") goes in the steps box.
  addRecipeText(t) {
    const R = this.state.rAdd; if (!R) return;
    const m = String(t || '').match(/^\s*(instructions|directions|method|steps|preparation|how to make)\b.*$/im);
    const steps = m ? t.slice(m.index + m[0].length).replace(/\n\s*\n/g, '\n').trim() : '';
    const meta = parseRecipeText(t).meta;
    this.addLines(m ? t.slice(0, m.index) : t, { reading: false, steps: R.steps || steps, serves: meta.serves && !R.servesSet ? Math.min(20, meta.serves) : R.serves,
      cal: R.cal || (meta.cal ? String(meta.cal) : ''), protein: R.protein || (meta.protein ? String(meta.protein) : '') });
  }
  saveRecipe() {
    let R = this.state.rAdd; if (!R) return;
    if ((R.paste || '').trim()) { this.addLines(R.paste); R = this.state.rAdd; } // lines still in the paste box are added too
    const ing = R.rows.map(rowToIng).filter(Boolean); const seen = {}; const dup = ing.filter((g) => { const k = g[0].toLowerCase() + '|' + g[2]; if (seen[k]) return true; seen[k] = 1; return false; });
    const name = (R.name || R.nameGuess || '').trim();
    if (!name || !ing.length) { this.patchR({ err: !name ? 'Give the recipe a name.' : 'Add at least one ingredient.' }); return; }
    if (dup.length) { this.patchR({ err: dup[0][0] + ' is listed twice. Add the amounts together on one line, or delete one.' }); return; }
    const num = (v) => { const n = parseInt(String(v || '').replace(/[^\d]/g, ''), 10); return n > 0 && n < 5000 ? n : null; };
    const link = /^https?:\/\//i.test(R.link.trim()) ? R.link.trim() : (R.link.trim() ? 'https://' + R.link.trim() : '');
    const F = this.state.food; const g = Object.assign({}, this.state.fGroups);
    if (R.book) { // a cookbook recipe: keep the change on the phone, over the book's amounts
      const edits = Object.assign({}, F.edits); edits[R.id] = { name: name.slice(0, 80), serves: R.serves, cal: num(R.cal), protein: num(R.protein), link: link, steps: R.steps, ing: ing };
      syncEdits(edits); this.patchFood({ edits: edits }, true); this.setState({ rAdd: null, fOpen: R.id }); return;
    }
    const id = R.id || 'my' + Date.now().toString(36);
    const rec = { id: id, kind: R.kind, name: name.slice(0, 80), serves: R.serves, cal: num(R.cal), protein: num(R.protein), link: link, steps: R.steps, ing: ing };
    const old = (F.mine || []).filter((x) => x.id === id)[0]; const mine = (F.mine || []).filter((x) => x.id !== id).concat([rec]);
    const p = { mine: mine };
    if (old && old.kind !== rec.kind) { if (old.kind === 'prep') p.prep = F.prep.filter((x) => x.id !== id); else { const d = (F.dinner || []).filter((x) => x !== id); p.dinner = d.length ? d : null; } }
    syncMine(mine); g[(rec.kind === 'prep' ? 'p:' : 'd:') + 'My recipes'] = true;
    this.patchFood(p, true); this.setState({ rAdd: null, fView: rec.kind === 'prep' ? 'prep' : 'dinners', fOpen: id, fGroups: g, fSearch: '' });
  }
  resetRecipe() { const R = this.state.rAdd; if (!R || !R.book) return; if (!R.delAsk) { this.patchR({ delAsk: true }); return; }
    const edits = Object.assign({}, this.state.food.edits); delete edits[R.id]; syncEdits(edits); this.patchFood({ edits: edits }, true); this.setState({ rAdd: null, fOpen: R.id }); }
  deleteRecipe() {
    const R = this.state.rAdd; if (!R || !R.id || R.book) return; if (!R.delAsk) { this.patchR({ delAsk: true }); return; }
    const F = this.state.food; const id = R.id; const mine = (F.mine || []).filter((x) => x.id !== id); syncMine(mine);
    const fav = Object.assign({}, F.fav); delete fav[id]; const d = (F.dinner || []).filter((x) => x !== id);
    this.patchFood({ mine: mine, fav: fav, prep: F.prep.filter((x) => x.id !== id), dinner: d.length ? d : null }, true); this.setState({ rAdd: null, fOpen: null });
  }
  toggleFav(id) { const fav = Object.assign({}, this.state.food.fav); if (fav[id]) delete fav[id]; else fav[id] = true; this.patchFood({ fav: fav }, true); }
  removePrep(id) { this.patchFood({ prep: this.state.food.prep.filter(function (x) { return x.id !== id; }) }); }
  setPortions(id, n) { n = Math.max(1, Math.min(14, n)); this.patchFood({ prep: this.state.food.prep.map(function (x) { return x.id === id ? { id: id, portions: n } : x; }) }, true); }
  setPeople(n) { this.patchFood({ people: Math.max(1, Math.min(6, n)) }, true); }
  // "I have it" on the grocery list: remember it and take it off this list. Next plan with it asks again.
  markHave(name) { const f = this.state.food; this.patchFood({ have: Object.assign({}, f.have, { [name]: TODAY }), haveOk: Object.assign({}, f.haveOk, { [name]: true }) }, true); }
  stillHave(name) { this.markHave(name); }
  needIt(name) { const f = this.state.food; const h = Object.assign({}, f.have); delete h[name]; const ok = Object.assign({}, f.haveOk); delete ok[name]; this.patchFood({ have: h, haveOk: ok }, true); }
  toggleGot(k) { const got = Object.assign({}, this.state.food.got); if (got[k]) delete got[k]; else got[k] = true; this.patchFood({ got: got }, true); }
  // Finish Workout: save what was checked off (with weights) to today's History. Finishing again updates the same entry.
  finishWorkout() {
    const w = this.state.workout; if (!w) return; const done = w.items.filter(function (x) { return x.done; });
    if (!done.length) { this.setState({ wMsg: 'Check off what you did first, then tap Finish Workout.' }); return; }
    const wid = w.wid || (w.wid = Date.now());
    const entry = { wid: wid, date: TODAY, area: w.area, mins: Math.round(done.reduce(function (t, x) { return t + itemMinutes(x); }, 0)), of: w.items.length,
      items: done.map(function (x) { return { name: x.name, scheme: x.scheme, block: x.block, w: x.block === 'strength' && x.wDate === TODAY ? parseWeight(x.weight) : null }; }) };
    const had = this.state.wlog.some(function (e) { return e.wid === wid && e.date === TODAY; });
    const wlog = this.state.wlog.filter(function (e) { return !(e.wid === wid && e.date === TODAY); }).concat([entry]);
    this.setState({ wlog: wlog, workout: Object.assign({}, w, { wid: wid }), wMsg: had ? 'Updated today’s workout in History.' : 'Workout logged to today in History.' });
  }
  swapExercise(i) {
    const w = this.state.workout; if (!w || w.items[i].group === 'cardio' || w.items[i].group === 'walk') return;
    if (w.items[i].block === 'finish') { // ↻ on the finisher switches heavy bag <-> run
      const items = w.items.slice(); items[i] = finisherItem(items[i].group === 'run' ? 'bag' : 'run'); this.setState({ wFinisher: items[i].group }); this.setWorkout(Object.assign({}, w, { items: items })); return;
    }
    const items = w.items.slice(); const taken = items.map(function (x) { return x.name; });
    if (!EXERCISES[items[i].group] || exPool(items[i].group, this.state.wx).filter(function (x) { return taken.indexOf(x[0]) < 0; }).length === 0) return; // nothing left to swap in
    items[i] = pickExercise(items[i].group, taken, Math.random, items[i].block, this.state.wx); this.setWorkout(Object.assign({}, w, { items: items }));
  }
  liftRow(x, i) {
    if (x.block !== 'strength') return { hasLift: false };
    const typed = x.wDate === TODAY ? x.weight || '' : ''; // a weight typed on an earlier day becomes "last time"
    const last = lastLift(this.state.lifts, x.name, TODAY); const now = parseWeight(typed); let cmp = '', col = '#98989F';
    if (last && now != null) {
      const d = Math.round((now - last.w) * 10) / 10;
      if (d > 0) { cmp = '▲ Up ' + fmtLb(d) + ' from last time'; col = '#30D158'; } else if (d < 0) { cmp = '▼ Down ' + fmtLb(-d) + ' from last time'; col = '#FF9F0A'; } else cmp = 'Same as last time';
    }
    return { hasLift: true, weight: typed, liftId: 'lift' + i, liftAria: 'Weight for ' + x.name + ' in pounds',
      onLift: (ev) => this.setLift(i, ev.target.value), liftPh: last ? String(last.w) : 'Weight',
      lastTxt: last ? 'Last time: ' + fmtLb(last.w) + ' on ' + fmtShort(last.date) : 'First time logging this one',
      cmp: cmp, hasCmp: !!cmp, cmpStyle: 'color: ' + col };
  }
  // Typing a weight saves it for today under that exercise's name, so the next time it comes up it can compare.
  setLift(i, v) {
    const w = this.state.workout; if (!w) return; const it = w.items[i]; const n = parseWeight(v);
    const items = w.items.map(function (x, j) { return j === i ? Object.assign({}, x, { weight: v, wDate: TODAY }) : x; });
    this.setState({ workout: Object.assign({}, w, { items: items }), lifts: logLift(this.state.lifts, it.name, TODAY, n) });
  }
  toggleExercise(i) { const w = this.state.workout; const items = w.items.map(function (x, j) { return j === i ? Object.assign({}, x, { done: !x.done }) : x; }); this.setWorkout(Object.assign({}, w, { items: items })); }
  workoutToToday() {
    const w = this.state.workout; if (!w) return; const name = workoutTitle(w.area);
    if (this.state.tasks.some(function (t) { return t.date === TODAY && t.text === name; })) { this.setState({ wMsg: 'Already on today’s to-dos.' }); return; }
    this.addTask(name, TODAY, null, 'physical'); this.setState({ wMsg: 'Added “' + name + '” to today in Planner.' });
  }
  // Jump the Planner to a date picked from the pop-up calendar (Personal opens that day's Day view).
  pickDate(k) {
    if (this.state.pMode === 'work') this.setState({ wDate: k, pick: null });
    else this.setState({ pView: 'day', pDate: k, pick: null });
  }
  toggle(id) { const o = Object.assign({}, this.state.open); o[id] = !o[id]; this.setState({ open: o }); }

  recsFor(e) {
    // Needs Attention = factors swiped Bad (older typed days: below 7.0). Pillar/overall percentages don't add items.
    const isBad = function (v) { return v != null && (maxPts(e) === 9 ? v === SWIPE_SCORE.bad : v < 7.0); };
    const items = FACTORS.filter(function (f) { return isBad(e.score[f.id]); })
      .map((f) => { const v = e.score[f.id]; const t = this.tipFor(f.id); return { name: f.name, score: scoreTxt(e, v), hasTip: !!t, tip: t ? t.tip : '', author: t ? t.author : '', work: t ? t.work : '', url: t ? t.url : '#', next: () => this.newTip(f.id), bg: gcol(v / maxPts(e) * 100), gap: (maxPts(e) - v) * wt(e, f.id) }; })
      .sort(function (a, b) { return b.gap - a.gap; });
    return { has: items.length > 0, items: items, count: items.length };
  }
  safetyFor(e) {
    const sd = scoreDay(e, 'score');
    if (sd.pillars.emotional != null && sd.pillars.emotional < 50) return true;
    return FACTORS.some(function (f) { return f.p === 'emotional' && e.score[f.id] != null && e.score[f.id] < 5.0; });
  }
  pillarsOf(sd) { return PILLARS.map(function (p) { return { name: p.name, b: badge(sd.pillars[p.id]) }; }); }

  renderVals() {
    const s = this.state; const days = s.days;
    const logged = Object.keys(days).sort();
    const sdMemo = {}; const sdOf = (k) => { if (!days[k]) return null; return sdMemo[k] || (sdMemo[k] = scoreDay(days[k], 'score')); }; // each day scored once per update
    const valf = (k) => { const sd = sdOf(k); if (!sd) return null; return s.filter === 'all' ? sd.overall : sd.pillars[s.filter]; };
    const avgOf = (fn, from, to) => { let t = 0, n = 0; for (let k = from; k <= to; k = addDays(k, 1)) { const v = fn(k); if (v != null) { t += v; n++; } } return { v: n ? t / n : null, n: n }; };

    // latest day
    const hasData = logged.length > 0; const lk = hasData ? logged[logged.length - 1] : addDays(TODAY, -1); const le = days[lk] || blankEntry(lk); const lsd = scoreDay(le, 'score');
    const pk = logged[logged.length - 2]; const psd = pk ? sdOf(pk) : null;
    const lat = {
      label: !hasData ? 'No Check-ins Yet' : lk === TODAY ? 'Today' : lk === addDays(TODAY, -1) ? 'Yesterday' : 'Last Logged Day',
      date: fmtShort(lk), b: badge(lsd.overall), d: delta(psd ? dR(psd.overall, lsd.overall) : null),
      pillars: this.pillarsOf(lsd), rings: rings(lsd, true)
    };
    if (!lat.d.txt) lat.d = { txt: '–', col: NEU };

    // vs. the day before: the latest check-in compared with the check-in before it (factors as % of their possible points)
    const vdb = { show: hasData && !!psd, title: '', rows: [], lines: [] };
    if (vdb.show) {
      const pe = days[pk]; const pName = pk === addDays(lk, -1) ? (lk === TODAY ? 'Yesterday' : 'Day Before') : fmtShort(pk);
      vdb.title = lat.label + ' vs. ' + pName;
      const rowName = pName === 'Day Before' ? 'Day before' : pName;
      const row = function (name, weight, act, prev) { return { name: name, weight: weight, b: badge(act), exp: prev == null ? 'not rated' : rowName + ' ' + Math.round(prev) + '%', d: prevWord(prev, act) }; };
      vdb.rows = [row('Overall', 800, lsd.overall, psd.overall)].concat(PILLARS.map(function (p) { return row(p.name, 600, lsd.pillars[p.id], psd.pillars[p.id]); }));
      const pct = function (e, id) { return e.score[id] == null ? null : e.score[id] / maxPts(e) * 100; };
      const better = FACTORS.filter(function (f) { const x = pct(pe, f.id), a = pct(le, f.id); return x != null && a != null && Math.round(a) > Math.round(x); }).map(function (f) { return f.name; });
      const worse = FACTORS.filter(function (f) { const x = pct(pe, f.id), a = pct(le, f.id); return x != null && a != null && Math.round(a) < Math.round(x); }).map(function (f) { return f.name; });
      if (better.length) vdb.lines.push({ txt: 'Better: ' + better.join(', '), col: UP });
      if (worse.length) vdb.lines.push({ txt: 'Worse: ' + worse.join(', '), col: DOWN });
      if (!vdb.lines.length) vdb.lines.push({ txt: 'Every factor the same as ' + pName, col: NEU });
    }

    // previous 7 days strip
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const k = addDays(lk, -i); const sd = sdOf(k); const d = new Date(k + 'T12:00:00Z');
      week.push({ wd: WD1[d.getUTCDay()], rings: rings(sd, false), letter: sd ? letter(sd.overall) : '–', col: sd ? gcol(sd.overall) : '#8E8E93', aria: fmt(k) + (sd ? ', ' + Math.round(sd.overall) + '%' : ', missed'), pick: () => this.setState({ sel: k }) });
    }

    // highlights
    let streak = 0; for (let k = lk; days[k]; k = addDays(k, -1)) streak++;
    // factor averages as % of possible points (works for both swipe and older typed days)
    const fAvg = (id, from, to) => avgOf((k) => { const e = days[k]; return e && e.score[id] != null ? e.score[id] / maxPts(e) * 100 : null; }, from, to).v;
    const moves = FACTORS.map(function (f) { const c = fAvg(f.id, addDays(lk, -6), lk), p = fAvg(f.id, addDays(lk, -13), addDays(lk, -7)); return { f: f, c: c, d: c != null && p != null ? c - p : null }; }).filter(function (m) { return m.d != null && Math.abs(m.d) >= 3; });
    moves.sort(function (a, b) { return b.d - a.d; });
    const highlights = hasData ? [{ txt: streak + '-day check-in streak', col: '#409CFF' }] : [{ txt: 'Highlights appear after your first few check-ins.', col: '#409CFF' }];
    if (moves.length && moves[0].d > 0) highlights.push({ txt: moves[0].f.name + ' is trending up from last week', col: UP });
    const worst = moves[moves.length - 1]; if (worst && worst.d < 0) highlights.push({ txt: worst.f.name + ' is trending down from last week', col: DOWN });

    // sections
    const fname = s.filter === 'all' ? 'overall' : PILLARS.filter(function (p) { return p.id === s.filter; })[0].name.toLowerCase();
    const mkPeriod = (id, n, title, trend, r) => {
      const from = addDays(lk, -(n - 1)); const keys = []; for (let i = 0; i < n; i++) keys.push(addDays(from, i));
      const curAll = avgOf((k) => { const sd = sdOf(k); return sd ? sd.overall : null; }, from, lk);
      const prevAll = avgOf((k) => { const sd = sdOf(k); return sd ? sd.overall : null; }, addDays(from, -n), addDays(from, -1));
      const open = !!s.open[id];
      return {
        title: title, sub: curAll.n + ' of ' + n + ' days logged', val: badge(curAll.v).pct + ' ' + badge(curAll.v).letter, valCol: gcol(curAll.v),
        d: delta(dR(prevAll.v, curAll.v)),
        rot: open ? 90 : 0, openStr: open ? 'true' : 'false', toggle: () => this.toggle(id),
        openChart: open, openBig: false,
        c: buildChart(keys, valf, 326, 96, trend, r),
        caption: 'Showing ' + fname + '. ' + (trend ? 'Dashed blue line is the trend. ' : 'Gaps are missed days. ') + 'Dotted line marks 70% (C).',
        pill: PILLARS.map(function (p) {
          const c = avgOf((k) => { const sd = sdOf(k); return sd ? sd.pillars[p.id] : null; }, from, lk).v;
          const pv = avgOf((k) => { const sd = sdOf(k); return sd ? sd.pillars[p.id] : null; }, addDays(from, -n), addDays(from, -1)).v;
          return { name: p.name, b: badge(c), d: delta(dR(pv, c)) };
        })
      };
    };
    const big3 = focusFor(lk).map(function (id) {
      const f = FACTORS.filter(function (x) { return x.id === id; })[0];
      const cur = fAvg(id, addDays(lk, -6), lk); const prev = fAvg(id, addDays(lk, -13), addDays(lk, -7)); const m30 = fAvg(id, addDays(lk, -29), lk);
      return { name: f.name, pillar: PILLARS.filter(function (p) { return p.id === f.p; })[0].name, avg: mostlyWord(cur), avg30: mostlyWord(m30).replace('Mostly ', '').toLowerCase(), b: badge(cur), d: trendWord(prev, cur) };
    });
    const latRecs = this.recsFor(le); const latSafety = this.safetyFor(le);
    const ob = !!s.open.big, oa = !!s.open.attn;
    const blank = { c: buildChart([], valf, 326, 96, false, 3), caption: '', pill: [] };
    const sections = [
      mkPeriod('w7', 7, '7-Day Score', false, 4.5),
      mkPeriod('w30', 30, '30-Day Score', true, 3),
      Object.assign({}, blank, { title: 'Big Three', sub: big3.map(function (b) { return b.name; }).join(' · '), val: '', valCol: '#FFFFFF', d: { txt: '', col: NEU }, rot: ob ? 90 : 0, openStr: ob ? 'true' : 'false', toggle: () => this.toggle('big'), openChart: false, openBig: ob })
    ];
    const attn = { title: 'Needs Attention', sub: latRecs.count ? (latRecs.count === 1 ? '1 factor' : latRecs.count + ' factors') + ' rated Bad on ' + fmtShort(lk) : 'Nothing rated Bad', val: String(latRecs.count), valCol: latRecs.count ? '#FF6961' : UP, rot: oa ? 90 : 0, openStr: oa ? 'true' : 'false', toggle: () => this.toggle('attn'), open: oa };

    const filters = [{ id: 'all', label: 'All' }].concat(PILLARS.map(function (p) { return { id: p.id, label: p.name }; })).map((c) => ({
      label: c.label, pick: () => this.setState({ filter: c.id }),
      style: s.filter === c.id ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC'
    }));

    // check-in
    const inp = s.inp; let iv = { isQ: false, isNote: false, isDone: false, isPlan: false };
    let pn = { dateLabel: '', head: '', empty: true, tasks: [], draft: {} };
    let res = { date: '', b: badge(null), expLine: '', ed: { txt: '', col: NEU }, pillars: [], rings: [], recs: { has: false, items: [] }, safety: false };
    if (inp) {
      const f = FACTORS[inp.fi];
      iv = {
        isQ: inp.phase === 'q', isNote: inp.phase === 'note', isDone: inp.phase === 'done', isPlan: inp.phase === 'plan',
        pt: (() => {
          const ts = this.tasksForDay(inp.date, true).filter(function (t) { return t.pillar === f.p; });
          return { has: ts.length > 0, col: PCOL[f.p], head: pillarName(f.p) + ' to-dos · ' + ts.filter(function (t) { return t.done; }).length + ' of ' + ts.length + ' done',
            names: ts.map(function (t) { return (t.mark === 'done' ? '✓ ' : t.mark === 'not' ? '✗ ' : '') + t.text; }).join('  ·  ') };
        })(),
        dateLabel: inp.date === TODAY ? 'Today' : fmtShort(inp.date), dateShort: inp.date === TODAY ? 'today' : fmtShort(inp.date),
        backLabel: inp.fi > 0 ? FACTORS[inp.fi - 1].name : 'Check-in',
        pillar: PILLARS.filter(function (p) { return p.id === f.p; })[0].name, fnum: inp.fi + 1,
        prog: Math.round((inp.phase === 'q' ? inp.fi : 15) / 15 * 100),
        name: f.name, focus: focusFor(inp.date).indexOf(f.id) >= 0, lo: f.lo, hi: f.hi,
        askLabel: inp.date === TODAY ? 'How was it today?' : 'How was it on ' + fmtShort(inp.date) + '?',
        histAria: 'Last 7 days: ' + [7, 6, 5, 4, 3, 2, 1].map((i) => { const k = addDays(inp.date, -i); const e = s.days[k]; const v = e ? e.score[f.id] : undefined; return fmt(k) + ' ' + (!e ? 'no check-in' : v == null ? 'N/A' : scoreWord(v)); }).join('; '),
        impName: INAME[this.impFor(inp, f.id)], imp: this.impFor(inp, f.id), mid: f.mid || '',
        onImp: (ev) => { const v = ev.target.value; if (!IW[v]) return; this.patchInp({ a: this.setAnswer('imp', f.id, v) }); },
        // This factor over the 7 days before the day being rated: a dot at each day's answer, colored by it
        // (green Good, yellow Okay, red Bad); no dot when there was no check-in or N/A.
        hist: [7, 6, 5, 4, 3, 2, 1].map((i) => {
          const k = addDays(inp.date, -i); const e = s.days[k]; const v = e ? e.score[f.id] : null;
          const a = v == null ? null : scoreWord(v); const fill = a === 'Good' ? '#30D158' : a === 'Okay' ? '#FFD60A' : '#FF6961';
          return { wd: WD1[new Date(k + 'T12:00:00Z').getUTCDay()], slots: ['Good', 'Okay', 'Bad'].map(function (L) { return { aOp: a === L ? 1 : 0, fill: fill }; }) };
        }),
        swDown: (ev) => this.swipeStart(ev), swMove: (ev) => this.swipeMove(ev), swUp: (ev) => this.swipeEnd(ev),
        good: () => this.choose('good'), okay: () => this.choose('okay'), bad: () => this.choose('bad'), na: () => this.answer('NA'), goBack: () => this.back(),
        naLabel: 'N/A',
        note: inp.note
      };
      const tom = addDays(inp.date, 1); const tomT = this.tasksForDay(tom, false); const dc = s.draftC;
      pn = {
        dateLabel: fmt(tom), head: 'Tomorrow · ' + tomT.length + (tomT.length === 1 ? ' task' : ' tasks'), empty: tomT.length === 0,
        tasks: tomT.map((t) => this.taskRow(t, false)),
        draft: {
          text: dc.text, pillars: this.pillarPicks(dc.pillar, (id) => this.setState({ draftC: Object.assign({}, this.state.draftC, { pillar: id }) })),
          addStyle: dc.text.trim() && dc.pillar ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
          onText: (ev) => this.setState({ draftC: Object.assign({}, this.state.draftC, { text: ev.target.value }) }),
          onKey: (ev) => { if (ev.key === 'Enter') this.addFromCheckin(); },
          add: () => this.addFromCheckin()
        }
      };
      if (inp.phase === 'done' && days[inp.date]) {
        const e = days[inp.date]; const sd = scoreDay(e, 'score'); const rpk = prevLogged(days, inp.date); const rps = rpk ? scoreDay(days[rpk], 'score') : null;
        res = {
          date: fmt(inp.date), b: badge(sd.overall), rings: rings(sd, true),
          expLine: rps && rps.overall != null ? prevLabel(rpk, inp.date).replace(/^the d/, 'D') + ': ' + p1(rps.overall) + ' → ' + p1(sd.overall) : 'Your first check-in. Tomorrow you’ll see how it compares.',
          ed: rps ? prevLine(rps.overall, sd.overall, prevLabel(rpk, inp.date)) : { txt: '', col: NEU }, pillars: this.pillarsOf(sd), recs: this.recsFor(e), safety: this.safetyFor(e)
        };
        res.tipsOffShow = res.recs.items.length > 0 && !s.online;
      }
    }

    // calendar
    const y = s.month.y, m = s.month.m;
    const first = new Date(Date.UTC(y, m, 1)); const off = (first.getUTCDay() + 6) % 7; const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = []; let lc = 0, el = 0; const hWork = s.hMode === 'work';
    for (let i = 0; i < off; i++) cells.push({ blank: true, real: false });
    for (let d = 1; d <= dim; d++) {
      const k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      // Checked-in days are filled with their grade color; days with no check-in stay blank.
      const isL = !!days[k]; const isM = !isL && k >= START && k < TODAY; const isT = k === TODAY;
      if (isL) lc++; if (isL || isM) el++;
      const ov = isL ? scoreDay(days[k], 'score').overall : null;
      const ring = isT ? '#409CFF' : 'transparent';
      let style = 'background: transparent; color: #48484A; border: 2px solid transparent';
      if (isL && ov != null) { const c = rgbOf(ov); const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; style = 'background: ' + gcol(ov) + '; color: ' + (lum > 0.55 ? '#000000' : '#FFFFFF') + '; border: 2px solid ' + (isT ? '#409CFF' : gcol(ov)); }
      else if (isM || isT || isL) style = 'background: transparent; color: #C7C7CC; border: 2px solid ' + ring;
      // To-dos for the list chosen with the Personal | Work switch: done/total up to today, planned count after.
      // Only to-dos added for that specific date (no repeats, no anytime-this-week).
      const ts = this.datedFor(hWork, k); const nDone = ts.filter(function (t) { return t.done; }).length;
      const isF = k > TODAY;
      const cnt = !ts.length ? '' : isF ? String(ts.length) : nDone + '/' + ts.length;
      if (isF) style = 'background: transparent; color: #C7C7CC; border: 2px solid transparent';
      const tappable = true;
      cells.push({ blank: false, real: true, num: d, style: style, cnt: cnt, hasCnt: !!cnt, aria: fmt(k) + (isL ? (ov != null ? ', ' + Math.round(ov) + '% ' + letter(ov) : ', logged') : isM ? ', no check-in' : isT ? ', today, not logged yet' : ''), pick: tappable ? () => this.setState({ sel: k }) : () => {} });
    }
    const cal = { title: MONTHS[m] + ' ' + y, cells: cells, count: el ? lc + ' of ' + el + ' days logged' : 'No days to log yet',
      isWork: hWork, personalStyle: hWork ? 'background: transparent; color: #C7C7CC' : 'background: #0A84FF; color: #FFFFFF', workStyle: hWork ? 'background: #0A84FF; color: #FFFFFF' : 'background: transparent; color: #C7C7CC',
      personalStr: hWork ? 'false' : 'true', workStr: hWork ? 'true' : 'false',
      toPersonal: () => this.setState({ hMode: 'personal' }), toWork: () => this.setState({ hMode: 'work' }),
      legendTasks: hWork ? 'work to-dos done / planned' : 'to-dos done / planned' };

    // sheet
    let sheet = { open: false, logged: false, missed: false, date: '', edited: '', b: badge(null), rings: [], expLine: '', ed: { txt: '', col: NEU }, groups: [], note: '', tasks: [], taskCount: '', edit: () => {} };
    if (s.sel) {
      const e = days[s.sel]; const k = s.sel;
      sheet = { open: true, logged: !!e, missed: !e, date: fmt(k), edited: e && e.edited ? 'Edited on ' + e.edited : (e ? 'Logged' : (k === TODAY ? 'Not logged yet' : 'Missed')), b: badge(null), rings: [], expLine: '', ed: { txt: '', col: NEU }, groups: [], note: '', tasks: [], taskCount: '', edit: () => this.startInput(k) };
      if (e) {
        const sd = scoreDay(e, 'score'); const hpk = prevLogged(days, k); const hps = hpk ? scoreDay(days[hpk], 'score') : null;
        sheet.b = badge(sd.overall); sheet.rings = rings(sd, true);
        sheet.expLine = hps && hps.overall != null ? prevLabel(hpk, k).replace(/^the d/, 'D') + ': ' + p1(hps.overall) : 'First check-in';
        sheet.ed = hps ? prevLine(hps.overall, sd.overall, prevLabel(hpk, k)) : { txt: '', col: NEU };
        // Tap a section header to open or close it. Open state resets when another day is opened.
        const so = s.shOpen && s.shOpen.date === k ? s.shOpen.ids : {};
        // The note starts open; everything else starts collapsed.
        const dflt = { note: true };
        const isOpen = (ids, id) => (id in ids ? ids[id] : !!dflt[id]);
        const tg = (id) => { const cur = this.state.shOpen && this.state.shOpen.date === k ? Object.assign({}, this.state.shOpen.ids) : {}; cur[id] = !isOpen(cur, id); this.setState({ shOpen: { date: k, ids: cur } }); };
        const sec = (id) => { const o = isOpen(so, id); return { open: o, openStr: o ? 'true' : 'false', rot: o ? 90 : 0, toggle: () => tg(id) }; };
        sheet.groups = PILLARS.map(function (p) {
          return Object.assign(sec(p.id), { name: p.name, b: badge(sd.pillars[p.id]), rows: FACTORS.filter(function (f) { return f.p === p.id; }).map(function (f) {
            return { name: f.name + (focusFor(k).indexOf(f.id) >= 0 ? ' ★' : ''), imp: INAME[e.imp[f.id]], score: scoreTxt(e, e.score[f.id]) };
          }) });
        });
        sheet.note = e.note || 'No note'; sheet.noteSec = sec('note'); sheet.taskSec = sec('tasks');
      }
      // To-dos for this day from the list chosen in History (Personal or Work); shown for any day, past or future.
      const hw = s.hMode === 'work'; const st = this.datedFor(hw, k);
      sheet.tasks = st.map((t) => this.taskRow(t, true)); sheet.hasTasks = st.length > 0; sheet.taskTitle = hw ? 'Work to-dos' : 'To-dos';
      sheet.taskCount = st.length ? (k > TODAY ? st.length + ' planned' : st.filter(function (t) { return t.done; }).length + ' of ' + st.length + ' done') : 'None planned';
      sheet.isFuture = k > TODAY; sheet.canFill = !e && k <= TODAY;
      if (!e) sheet.edited = k > TODAY ? 'Upcoming' : k === TODAY ? 'Not checked in yet' : 'No check-in';
      sheet.addHere = () => { const kind = hw ? 'work' : 'personal'; this.setState({ sel: null, tab: 'planner', pMode: kind, pView: 'day', pDate: k, wDate: k }); this.openAdd(kind); };
      sheet.addLabel = hw ? 'Add a Work To-Do' : 'Add a To-Do';
      sheet.more = this.dayLog(k, hw); sheet.hasMore = sheet.more.length > 0;
    }

    // planner
    const isDay = s.pView === 'day';
    const segOn = 'background: #636366; color: #FFFFFF', segOff = 'background: transparent; color: #C7C7CC';
    const wk = isDay ? weekKey(s.pDate) : s.pWeek;
    const wkTasks = s.tasks.filter(function (t) { return t.week === wk; });
    const dTasks = this.tasksForDay(s.pDate, false);
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const k = addDays(wk, i); const ts = this.tasksForDay(k, false);
      weekDays.push({ label: fmt(k) + (k === TODAY ? ' · Today' : ''), col: k === TODAY ? '#409CFF' : '#FFFFFF', count: ts.length ? ts.filter(function (t) { return t.done; }).length + ' of ' + ts.length + ' done' : 'No tasks', tasks: ts.map((t) => this.taskRow(t, false)), open: () => this.setState({ pView: 'day', pDate: k }) });
    }
    let allWeek = s.tasks.filter(function (t) { return t.week === wk; }); for (let i = 0; i < 7; i++) allWeek = allWeek.concat(this.tasksForDay(addDays(wk, i), false));
    const pdE = days[s.pDate]; const pdSd = pdE ? scoreDay(pdE, 'score') : null;
    const ci = pdE
      ? { title: 'Checked in · ' + Math.round(pdSd.overall) + '% ' + letter(pdSd.overall), sub: 'Tap to see scores, notes and to-dos', action: 'View', col: gcol(pdSd.overall), rings: rings(pdSd, false), go: () => this.setState({ sel: this.state.pDate }) }
      : s.pDate <= TODAY
        ? { title: 'Not checked in yet', sub: 'Review these to-dos and rate the day', action: 'Start', col: '#409CFF', rings: rings(null, false), go: () => this.startInput(this.state.pDate) }
        : { title: 'Check-in opens that night', sub: 'Plan the to-dos now, rate the day later', action: '', col: '#409CFF', rings: rings(null, false), go: () => {} };
    const pl = {
      ci: ci,
      isDay: isDay, isWeek: !isDay, dayStyle: isDay ? segOn : segOff, weekStyle: isDay ? segOff : segOn,
      toDay: () => this.setState({ pView: 'day' }), toWeek: () => this.setState({ pView: 'week', pWeek: weekKey(this.state.pDate) }),
      kicker: isDay ? (s.pDate === TODAY ? 'Today' : s.pDate === addDays(TODAY, 1) ? 'Tomorrow' : s.pDate < TODAY ? 'Past day' : 'Upcoming') : 'Week of ' + fmtShort(wk),
      title: isDay ? fmt(s.pDate) : fmtShort(wk) + ' – ' + fmtShort(addDays(wk, 6)),
      count: isDay ? dTasks.filter(function (t) { return t.done; }).length + ' of ' + dTasks.length + ' done' : allWeek.filter(function (t) { return t.done; }).length + ' of ' + allWeek.length + ' done this week',
      prev: () => isDay ? this.setState({ pDate: addDays(this.state.pDate, -1) }) : this.setState({ pWeek: addDays(this.state.pWeek, -7) }),
      next: () => isDay ? this.setState({ pDate: addDays(this.state.pDate, 1) }) : this.setState({ pWeek: addDays(this.state.pWeek, 7) }),
      dayHead: s.pDate === TODAY ? 'Today' : fmtShort(s.pDate), dayEmpty: dTasks.length === 0,
      dayTasks: dTasks.map((t) => this.taskRow(t, false)), weekTasks: wkTasks.map((t) => this.taskRow(t, false)), weekDays: weekDays
    };

    // settings draft view
    const d = s.set; const segOn2 = 'background: #636366; color: #FFFFFF', segOff2 = 'background: transparent; color: #C7C7CC';
    const wTotal = d.w.physical + d.w.emotional + d.w.financial;
    const stepW = (id, n) => { const w = Object.assign({}, this.state.set.w); w[id] = Math.max(0, Math.min(100, w[id] + n)); this.setDraft({ w: w }); };
    const valid = wTotal === 100 && focusOk(d.focus);
    const fMiss = focusMissing(d.focus);
    const st = {
      save: () => { this.commitSettings('settings'); }, saveCol: valid ? '#409CFF' : '#636366',
      hasMsg: !!s.msg, msg: s.msg, msgCol: /^Saved|^No changes/.test(s.msg) ? '#30D158' : '#FF6961',
      weights: PILLARS.map(function (p, i) { return { name: p.name, val: d.w[p.id], sep: i ? 'border-top: 1px solid #38383A' : '', dec: () => stepW(p.id, -5), inc: () => stepW(p.id, 5), decAria: 'Lower ' + p.name + ' weight', incAria: 'Raise ' + p.name + ' weight' }; }),
      wNote: wTotal === 100 ? 'Total 100%. Changes apply from today on; past days keep their old weights.' : 'Total ' + wTotal + '%. Must add up to 100%.', wCol: wTotal === 100 ? '#98989F' : '#FF6961',
      // Focus: one per pillar. Tapping a factor replaces that pillar's pick.
      focusGroups: PILLARS.map((p) => ({ name: p.name, col: PCOL[p.id], opts: FACTORS.filter(function (f) { return f.p === p.id; }).map((f) => { const on = d.focus.indexOf(f.id) >= 0; return { name: f.name, selStr: on ? 'true' : 'false', style: on ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #C7C7CC', pick: () => { const cur = this.state.set.focus.filter(function (id) { return pillarOfFactor(id) !== p.id; }); cur.push(f.id); this.setDraft({ focus: PILLARS.map(function (q) { return cur.filter(function (id) { return pillarOfFactor(id) === q.id; })[0]; }).filter(Boolean) }); } }; }) })),
      focusNote: fMiss.length ? 'Still need: ' + fMiss.map(function (p) { return p.name; }).join(', ') + '.' : 'One from each pillar. Focus factors count 20% more this week.', focusNoteCol: fMiss.length ? '#FF6961' : '#98989F',
      factors: FACTORS.map((f, i) => ({
        name: d.names[f.id], label: f.name, inputId: 'fname-' + f.id, sep: i ? 'border-top: 1px solid #38383A' : '',
        onName: (ev) => { const n = Object.assign({}, this.state.set.names); n[f.id] = ev.target.value; this.setDraft({ names: n }); },
        opts: ['H', 'M', 'L'].map((k) => ({ label: INAME[k], short: k, mid: k === 'M' ? 'Med' : INAME[k], sel: d.imp[f.id] === k ? 'true' : 'false', style: d.imp[f.id] === k ? segOn2 : segOff2, pick: () => { const m = Object.assign({}, this.state.set.imp); m[f.id] = k; this.setDraft({ imp: m }); } }))
      })),
      sources: FACTORS.map(function (f, i) { const a = []; (TIPLIB[f.id] || []).forEach(function (t) { if (a.indexOf(t.author) < 0) a.push(t.author); }); return { name: f.name, authors: a.join(', '), sep: i ? 'border-top: 1px solid #38383A' : '' }; }),
      hist: s.hist.map(function (h, i) { return { date: h.date, txt: h.txt, sep: i ? 'border-top: 1px solid #38383A' : '' }; }),
      makeCsv: () => {
        const csv = this.buildCsv(); const name = 'better-days-' + TODAY + '.csv';
        try { const file = new File([csv], name, { type: 'text/csv' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Better Days export' }).catch(function () {}); return; } } catch (e) {}
        this.setState({ csv: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })) });
      }, hasCsv: !!s.csv, csv: s.csv,
      delLabel: s.delStep === 0 ? 'Delete All Data' : 'Tap again to permanently delete everything',
      del: () => {
        if (this.state.delStep === 0) { this.setState({ delStep: 1 }); return; }
        START = TODAY; this.setState({ delStep: 0, days: {}, plans: {}, tasks: [], work: [], series: [], journal: {}, notes: defaultNotes(), workout: null, lifts: {}, wlog: [], food: freshFood(), nSel: null, inp: null, tipPos: {}, csv: '', sel: null, hist: [{ date: fmtShort(TODAY), txt: 'All check-ins, plans, to-dos and notes deleted' }] });
      }
    };
    // setup flow
    const SU = [
      { title: 'Welcome to Better Days', body: 'Rate your day in about a minute each night, see what’s helping and what’s dragging you down, and plan tomorrow. Setup takes about two minutes.', isWelcome: true },
      { title: 'Pillar Weights', body: 'How much should each pillar count toward your overall day? They must add up to 100%. You can change this anytime in Settings.', isWeights: true },
      { title: 'Importance', body: 'How much does each factor matter to you? High counts 3×, Medium 2×, Low 1×. This applies every day; change it anytime in Settings (past days keep theirs).', isImp: true },
      { title: 'This Week’s Focus', body: 'Pick your Big Three: one factor from each pillar to work on this week. They count 20% more in your score. Change them anytime in Settings.', isFocus: true },
      { title: 'You\u2019re Set', body: 'Tonight, tap Start Today’s Check-in at the top of Summary. Each factor gets one quick swipe: how that part of today went.', isDone: true }
    ];
    const sstep = s.setup ? s.setup.step : 0; const sd0 = SU[sstep];
    const canNext = sstep === 1 ? wTotal === 100 : sstep === 3 ? focusOk(d.focus) : true;
    const su = {
      open: !!s.setup, num: sstep + 1, total: SU.length, prog: Math.round((sstep + 1) / SU.length * 100), title: sd0.title, body: sd0.body,
      isWeights: !!sd0.isWeights, isImp: !!sd0.isImp, isFocus: !!sd0.isFocus, isWelcome: !!sd0.isWelcome, isDone: !!sd0.isDone,
      features: [['Summary', 'Nightly swipe check-in, plus your grade, rings and trends.', '#30D158'],
        ['Planner', 'Personal and work to-dos, plus your Notes lists.', '#BF5AF2'], ['Workout', '1-hour mobility and strength workouts.', '#FF9F0A'], ['Food', 'Meal prep, tonight’s dinners and one grocery list.', '#30D158'], ['History', 'Every day colored, with everything you did.', '#FFD60A']]
        .map(function (r, i) { return { name: r[0], txt: r[1], col: r[2], sep: i ? 'border-top: 1px solid #38383A' : '' }; }),
      tips: ['Swipe left does nothing; use the Back button to change an answer.', 'Each card takes one swipe: how that part of your day went.', 'Everything is saved only on this phone. Export a backup in Settings now and then.']
        .map(function (t, i) { return { n: String(i + 1), txt: t, sep: i ? 'border-top: 1px solid #38383A' : '' }; }),
      backLabel: sstep === 0 ? (s.setupDone ? 'Cancel' : '') : 'Back',
      back: () => { if (sstep === 0) { if (this.state.setupDone) this.setState({ setup: null, set: this.freshDraft() }); } else this.setState({ setup: { step: sstep - 1 } }); },
      nextLabel: sstep === SU.length - 1 ? 'Start Using the App' : sstep === 3 && !focusOk(d.focus) ? 'Pick ' + fMiss.map(function (p) { return p.name; }).join(', ') : sstep === 1 && wTotal !== 100 ? 'Weights must total 100%' : 'Continue',
      nextStyle: canNext ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
      next: () => { if (!canNext) return; if (sstep === SU.length - 1) { if (this.commitSettings('setup')) this.setState({ tab: 'summary', setupDone: true }); } else this.setState({ setup: { step: sstep + 1 } }); }
    };
    // add-to-do sheet
    const A = s.add; const isW = A.kind === 'work'; const wdays = A.wdays || [];
    const chipOn = 'background: #0A84FF; color: #FFFFFF';
    const pickDay = (k) => {
      const a = this.state.add;
      if (a.rep === 'weekly') { const w = a.wdays.slice(); const i = w.indexOf(k); if (i >= 0) w.splice(i, 1); else w.push(k); this.patchAdd({ wdays: w, day: w.length ? w.slice().sort()[0] : a.day }); }
      else this.patchAdd({ day: k, wdays: [k] });
    };
    const startK = A.rep === 'weekly' ? (wdays.slice().sort()[0] || null) : (A.day === 'week' ? A.week : A.day);
    const repNote = A.rep === 'none' ? '' : A.rep === 'weekly' && !wdays.length ? 'Tap the days it repeats on.'
      : '↻ ' + repeatLabel({ type: A.rep, days: wdays.map(dow0) }) + ', starting ' + fmt(startK) + '. Tap × on one to skip it or stop repeating.';
    const ad = {
      open: A.open, text: A.text, addCol: this.addReady(A) ? '#409CFF' : '#636366',
      title: isW ? 'New Work To-Do' : 'New To-Do', isPersonal: !isW,
      pillars: this.pillarPicks(A.pillar, (id) => this.patchAdd({ pillar: id })),
      reps: [['none', 'Once'], ['daily', 'Daily'], ['weekdays', 'Weekdays'], ['weekly', 'Weekly']].map((r) => ({ label: r[1], selStr: A.rep === r[0] ? 'true' : 'false',
        style: A.rep === r[0] ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC',
        pick: () => { const a = this.state.add; const d = a.day === 'week' ? a.week : a.day; this.patchAdd({ rep: r[0], day: d, wdays: [d] }); } })),
      hasRepNote: !!repNote, repNote: repNote,
      time: A.time || '', hasTime: !!A.time, timeOff: A.day === 'week' && A.rep === 'none',
      onTime: (ev) => this.patchAdd({ time: ev.target.value || '' }), clearTime: () => this.patchAdd({ time: '' }),
      wkLabel: 'Week of ' + fmtShort(A.week) + (A.week === weekKey(TODAY) ? ' (this week)' : ''),
      prevWk: () => { const a = this.state.add; this.patchAdd({ week: addDays(a.week, -7), day: a.day === 'week' ? 'week' : addDays(a.day, -7), wdays: a.wdays.map((k) => addDays(k, -7)) }); },
      nextWk: () => { const a = this.state.add; this.patchAdd({ week: addDays(a.week, 7), day: a.day === 'week' ? 'week' : addDays(a.day, 7), wdays: a.wdays.map((k) => addDays(k, 7)) }); },
      chips: [0, 1, 2, 3, 4, 5, 6].map((i) => { const k = addDays(A.week, i); const on = A.rep === 'weekly' ? wdays.indexOf(k) >= 0 : A.day === k; const dt = new Date(k + 'T12:00:00Z'); return { top: WD1[dt.getUTCDay()], sub: String(dt.getUTCDate()), aria: fmt(k), selStr: on ? 'true' : 'false', style: on ? chipOn : (k === TODAY ? 'background: #2C2C2E; color: #409CFF' : 'background: #2C2C2E; color: #FFFFFF'), pick: () => pickDay(k) }; })
        .concat(!isW && A.rep === 'none' ? [{ top: 'Week', sub: 'any', aria: 'Anytime this week', selStr: A.day === 'week' ? 'true' : 'false', style: A.day === 'week' ? chipOn : 'background: #2C2C2E; color: #FFFFFF', pick: () => this.patchAdd({ day: 'week', wdays: [] }) }] : []),
      chipCols: !isW && A.rep === 'none' ? 8 : 7,
      onText: (ev) => this.patchAdd({ text: ev.target.value }),
      onKey: (ev) => { if (ev.key === 'Enter') this.submitAdd(); },
      submit: () => this.submitAdd(), cancel: () => this.patchAdd({ open: false })
    };
    const da = s.delAsk;
    const dsheet = { open: !!da, text: da ? da.text : '', one: da ? 'Skip only ' + fmt(da.date) : '', skip: () => this.skipOne(), stop: () => this.stopSeries(), cancel: () => this.setState({ delAsk: null }) };

    // work
    const wItems = this.workForDay(s.wDate); const wOpen = wItems.filter(function (w) { return !w.done; }), wDone = wItems.filter(function (w) { return w.done; });
    const wk2 = {
      kicker: s.wDate === TODAY ? 'Today' : s.wDate === addDays(TODAY, 1) ? 'Tomorrow' : s.wDate === addDays(TODAY, -1) ? 'Yesterday' : s.wDate < TODAY ? 'Past day' : 'Upcoming',
      title: fmt(s.wDate), count: wItems.length ? wDone.length + ' of ' + wItems.length + ' done' : 'Nothing planned',
      prev: () => this.setState({ wDate: addDays(this.state.wDate, -1) }), next: () => this.setState({ wDate: addDays(this.state.wDate, 1) }),
      isOff: s.wDate !== TODAY, toToday: () => this.setState({ wDate: TODAY }),
      text: s.workText, ph: 'Add for ' + (s.wDate === TODAY ? 'today' : fmtShort(s.wDate)), onText: (ev) => this.setState({ workText: ev.target.value }), onKey: (ev) => { if (ev.key === 'Enter') this.addWork(); }, add: () => this.addWork(),
      addStyle: (s.workText || '').trim() ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
      empty: wItems.length === 0,
      items: wOpen.concat(wDone).map((w, i) => Object.assign(this.taskRow(w, false), { toggle: () => this.toggleWork(w), del: () => this.delWork(w), sep: i ? 'border-top: 1px solid #38383A' : '' }))
    };

    // planner: one tab, switch between personal and work
    const isWorkMode = s.pMode === 'work', isNotesMode = s.pMode === 'notes';
    const pSeg = (m) => ({ str: s.pMode === m ? 'true' : 'false', style: s.pMode === m ? 'background: #0A84FF; color: #FFFFFF' : 'background: transparent; color: #C7C7CC' });
    const pm = {
      isPersonal: !isWorkMode && !isNotesMode, isWork: isWorkMode, isNotes: isNotesMode, tools: !isNotesMode,
      kicker: isNotesMode ? 'Lists to keep' : isWorkMode ? wk2.kicker : pl.kicker, notesStr: pSeg('notes').str, notesStyle: pSeg('notes').style,
      toNotes: () => this.setState({ pMode: 'notes', nSel: null, nRename: null, nDel: 0 }), // tapping Notes again goes back to the list
      add: () => this.openAdd(isWorkMode ? 'work' : 'personal'), addAria: isWorkMode ? 'Add work to-do with options' : 'Add to-do',
      personalStr: pSeg('personal').str, workStr: pSeg('work').str, personalStyle: pSeg('personal').style, workStyle: pSeg('work').style,
      toPersonal: () => this.setState({ pMode: 'personal' }), toWork: () => this.setState({ pMode: 'work', wDate: this.state.pView === 'day' ? this.state.pDate : this.state.wDate })
    };

    // pop-up calendar for jumping the Planner to any date (dots mark days with to-dos)
    const curDate = isWorkMode ? s.wDate : (isDay ? s.pDate : s.pWeek);
    let dpk = { open: false, cells: [] };
    if (s.pick) {
      const py = s.pick.y, pmn = s.pick.m; const f1st = new Date(Date.UTC(py, pmn, 1)); const off0 = (f1st.getUTCDay() + 6) % 7; const dimN = new Date(Date.UTC(py, pmn + 1, 0)).getUTCDate();
      const cells2 = []; for (let i = 0; i < off0; i++) cells2.push({ blank: true, real: false });
      for (let d = 1; d <= dimN; d++) {
        const k = py + '-' + String(pmn + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        const n = isWorkMode ? this.workForDay(k).length : this.tasksForDay(k, false).length;
        const sel = isWorkMode || isDay ? k === curDate : weekKey(k) === s.pWeek; const isT = k === TODAY;
        cells2.push({ blank: false, real: true, num: d, aria: fmt(k) + (n ? ', ' + n + (n === 1 ? ' to-do' : ' to-dos') : ''), selStr: sel ? 'true' : 'false',
          style: sel ? 'background: #0A84FF; color: #FFFFFF; border: 2px solid #0A84FF' : 'background: transparent; color: ' + (isT ? '#409CFF' : '#FFFFFF') + '; border: 2px solid ' + (isT ? '#409CFF' : 'transparent'),
          dot: n ? (sel ? '#FFFFFF' : '#98989F') : 'transparent', pick: () => this.pickDate(k) });
      }
      const shiftM = (n) => { let y = this.state.pick.y, m = this.state.pick.m + n; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } this.setState({ pick: Object.assign({}, this.state.pick, { y: y, m: m }) }); };
      dpk = { open: true, title: MONTHS[pmn] + ' ' + py, cells: cells2, hint: isWorkMode ? 'Dots mark days with work to-dos' : 'Dots mark days with to-dos',
        prev: () => shiftM(-1), next: () => shiftM(1), today: () => this.pickDate(TODAY),
        close: (ev) => { if (ev && ev.target !== ev.currentTarget) return; this.setState({ pick: null }); } };
    }

    // scan sheet
    let scv = { open: false, rows: [] };
    if (s.scan) {
      const sc = s.scan; const ok = sc.rows.filter((r) => r.on && this.scanRowOk(sc, r)).length;
      const needP = sc.kind === 'personal' && sc.rows.some(function (r) { return r.on && !r.pillar; });
      scv = { open: true, reading: sc.step === 'reading', review: sc.step === 'review', error: sc.step === 'error', status: sc.status, pct: sc.pct || 0, msg: sc.msg || '',
        title: sc.kind === 'work' ? 'Scanned Work To-Dos' : 'Scanned To-Dos', isPersonal: sc.kind === 'personal',
        note: needP ? 'Tap a pillar for the ones marked “Pick a pillar.”' : 'Untick anything it misread. Tap a field to fix it.',
        addLabel: ok ? 'Add ' + ok + (ok === 1 ? ' to-do' : ' to-dos') : 'Nothing to add', addStyle: ok ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
        add: () => this.addScanned(), cancel: () => this.setState({ scan: null }),
        rows: sc.rows.map((r, i) => ({
          on: r.on, notOn: !r.on, onStr: r.on ? 'true' : 'false', toggle: () => this.patchScanRow(r.id, { on: !r.on }), rowStyle: r.on ? '' : 'opacity: 0.45;', sep: i ? 'border-top: 1px solid #38383A;' : '',
          text: r.text, textId: 'scantext-' + r.id, dateId: 'scandate-' + r.id, timeId: 'scantime-' + r.id, date: r.date || '', time: r.time || '',
          onText: (ev) => this.patchScanRow(r.id, { text: ev.target.value }), onDate: (ev) => this.patchScanRow(r.id, { date: ev.target.value || r.date }), onTime: (ev) => this.patchScanRow(r.id, { time: ev.target.value || '' }),
          hasRep: r.rep !== 'none', rep: '↻ ' + repeatLabel({ type: r.rep, days: r.days }),
          needPillar: sc.kind === 'personal' && !r.pillar, aria: (r.on ? 'Skip: ' : 'Include: ') + r.text,
          pillars: sc.kind === 'personal' ? PILLARS.map((p) => { const onP = r.pillar === p.id; return { name: p.name, selStr: onP ? 'true' : 'false', style: onP ? 'background: ' + PCOL[p.id] + '; color: #000000' : 'background: #2C2C2E; color: ' + PCOL[p.id], pick: () => this.patchScanRow(r.id, { pillar: p.id }) }; }) : []
        }))
      };
    }

    // notes
    const NS = s.notes; const nsec = NS.sections.filter((x) => x.id === s.nSel)[0] || null;
    const noteRow = (x, i) => ({ text: x.text, detail: x.detail, hasDetail: !!x.detail, done: x.done, notDone: !x.done, doneStr: x.done ? 'true' : 'false',
      aria: (x.done ? 'Mark not done: ' : 'Mark done: ') + x.text, price: fmtMoney(x.price), hasPrice: x.price != null,
      textStyle: x.done ? 'color: #8E8E93; text-decoration: line-through' : 'color: #FFFFFF', sep: i ? 'border-top: 1px solid #38383A' : '',
      toggle: () => this.toggleNote(x.id), del: () => this.delNote(x.id) });
    const nt = {
      home: !nsec, inSec: !!nsec,
      sections: NS.sections.map((x, i) => { const its = NS.items.filter((y) => y.sid === x.id); const open = its.filter((y) => !y.done).length;
        return { name: x.name, sub: its.length ? open + ' open' + (its.length - open ? ' · ' + (its.length - open) + (x.kind === 'gift' ? ' bought' : ' done') : '') : 'Empty', open: () => this.setState({ nSel: x.id, nDraft: { text: '', detail: '', who: '', price: '' }, nDel: 0, nRename: null, nDoneOpen: false }),
          sep: i ? 'border-top: 1px solid #38383A' : '', isGift: x.kind === 'gift', col: ['#FF6FAE', '#64D2FF', '#30D158', '#FFD60A', '#BF5AF2', '#FF9F0A'][i % 6] }; }),
      adding: s.nNew != null, newName: s.nNew || '', startNew: () => this.setState({ nNew: '' }), onNew: (ev) => this.setState({ nNew: ev.target.value }),
      onNewKey: (ev) => { if (ev.key === 'Enter') this.addSection(this.state.nNew); }, saveNew: () => this.addSection(this.state.nNew), cancelNew: () => this.setState({ nNew: null }),
      back: () => this.setState({ nSel: null, nRename: null, nDel: 0 })
    };
    if (nsec) {
      const its = NS.items.filter((y) => y.sid === nsec.id); const isGift = nsec.kind === 'gift'; const d = s.nDraft;
      Object.assign(nt, {
        title: nsec.name, isGift: isGift, isList: !isGift,
        text: d.text, detail: d.detail, who: d.who, price: d.price, canAdd: !!d.text.trim(),
        addStyle: d.text.trim() ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #8E8E93',
        ph: isGift ? 'Gift idea' : 'Add an item',
        onText: (ev) => this.setState({ nDraft: Object.assign({}, this.state.nDraft, { text: ev.target.value }) }),
        onDetail: (ev) => this.setState({ nDraft: Object.assign({}, this.state.nDraft, { detail: ev.target.value }) }),
        onWho: (ev) => this.setState({ nDraft: Object.assign({}, this.state.nDraft, { who: ev.target.value }) }),
        onPrice: (ev) => this.setState({ nDraft: Object.assign({}, this.state.nDraft, { price: ev.target.value }) }),
        onKey: (ev) => { if (ev.key === 'Enter') this.addNoteItem(); }, add: () => this.addNoteItem(),
        count: its.length ? its.filter((y) => !y.done).length + (isGift ? ' to buy' : ' open') : 'Nothing here yet',
        empty: its.length === 0,
        open: its.filter((y) => !y.done).map(noteRow),
        doneList: its.filter((y) => y.done).map(noteRow), hasDone: its.some((y) => y.done), doneHead: (isGift ? 'Bought (' : 'Done (') + its.filter((y) => y.done).length + ')',
        doneOpen: s.nDoneOpen, doneRot: s.nDoneOpen ? 90 : 0, doneOpenStr: s.nDoneOpen ? 'true' : 'false', toggleDone: () => this.setState({ nDoneOpen: !this.state.nDoneOpen }), clearDone: () => this.clearDoneNotes(nsec.id),
        // Gift Ideas: grouped by person, with a running total (bought gifts stay in their group, struck through)
        people: (function () { const by = {}; its.forEach(function (y) { const w = y.who || 'Me'; (by[w] = by[w] || []).push(y); });
          return Object.keys(by).sort(function (a, b) { return a === 'Me' ? -1 : b === 'Me' ? 1 : a.localeCompare(b); }).map(function (w) { const g = by[w]; const tot = g.reduce(function (t, y) { return t + (y.price || 0); }, 0);
            const bought = g.filter(function (y) { return y.done; }).length;
            return { who: w, sub: g.length + (g.length === 1 ? ' gift' : ' gifts') + (bought ? ' · ' + bought + ' bought' : '') + (tot ? ' · ' + fmtMoney(tot) : ''), items: g.slice().sort(function (a, b) { return a.done - b.done; }).map(noteRow) }; }); })(),
        renaming: s.nRename != null, renameVal: s.nRename || '', startRename: () => this.setState({ nRename: nsec.name }), onRename: (ev) => this.setState({ nRename: ev.target.value }),
        onRenameKey: (ev) => { if (ev.key === 'Enter') this.renameSection(nsec.id, this.state.nRename); }, saveRename: () => this.renameSection(nsec.id, this.state.nRename), cancelRename: () => this.setState({ nRename: null }),
        delLabel: s.nDel ? 'Tap again to delete “' + nsec.name + '” and its items' : 'Delete Section', delStyle: s.nDel ? 'background: #C4161C; color: #FFFFFF' : 'background: #1C1C1E; color: #FF6961',
        del: () => { if (this.state.nDel) this.deleteSection(nsec.id); else this.setState({ nDel: 1 }); }
      });
    }

    // workout tab
    const W = s.workout; const BLK = [['warm', 'Warm-up & mobility'], ['strength', 'Strength'], ['finish', 'Finisher'], ['cardio', 'Cardio'], ['cool', 'Cool-down']];
    const wv = {
      areas: WORKOUT_AREAS.map((a) => ({ name: a, selStr: s.wArea === a ? 'true' : 'false', style: (a === 'Cardio' ? 'grid-column: 1 / -1; ' : '') + (s.wArea === a ? 'background: #0A84FF; color: #FFFFFF' : 'background: #2C2C2E; color: #C7C7CC'), pick: () => this.setState({ wArea: a, wMsg: '' }) })),
      notCardio: s.wArea !== 'Cardio',
      fins: [['bag', 'Heavy bag'], ['run', 'Short run']].map((f) => ({ name: f[1], selStr: s.wFinisher === f[0] ? 'true' : 'false', style: s.wFinisher === f[0] ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', pick: () => this.setState({ wFinisher: f[0] }) })),
      generate: () => { this.genWorkout(); this.setState({ wMsg: '' }); }, genLabel: (W ? 'Generate New ' : 'Generate ') + (s.wArea === 'Cardio' ? 'Cardio Day' : s.wArea + ' Workout'),
      week: (() => { const wk0 = weekKey(TODAY); const n = (a) => s.wlog.filter((e) => e.area === a && weekKey(e.date) === wk0).length;
        return WORKOUT_AREAS.map((a) => (a === 'Arms/Shoulders' ? 'Arms' : a) + ' ' + n(a)).join(' · '); })(),
      has: !!W, none: !W, title: W ? workoutTitle(W.area) : '',
      sub: W ? '≈ ' + workoutMinutes(W) + ' min · ' + W.items.filter((x) => x.done).length + ' of ' + W.items.length + ' done' : '',
      blocks: W ? BLK.map((b) => {
        const rows = []; W.items.forEach((x, i) => { if (x.block !== b[0]) return; rows.push({ name: x.name, scheme: x.scheme + (x.rest ? ' · ' + x.rest : ''), done: x.done, notDone: !x.done, doneStr: x.done ? 'true' : 'false',
          aria: (x.done ? 'Mark not done: ' : 'Mark done: ') + x.name, textStyle: x.done ? 'color: #8E8E93; text-decoration: line-through' : 'color: #FFFFFF',
          canSwap: x.group !== 'cardio' && x.group !== 'walk' && x.group !== 'custom', swap: () => this.swapExercise(i), remove: () => this.removeExercise(i), removeAria: 'Remove ' + x.name + ' from today', canRemove: W.items.length > 1, swapAria: x.block === 'finish' ? (x.group === 'run' ? 'Switch to heavy bag' : 'Switch to a short run') : 'Swap ' + x.name,
          how: howFor(x.name, s.wx) || 'Your own exercise.', open: s.wOpen === i, openStr: s.wOpen === i ? 'true' : 'false', infoAria: (s.wOpen === i ? 'Hide how-to: ' : 'How to do: ') + x.name,
          info: () => this.setState({ wOpen: this.state.wOpen === i ? -1 : i }),
          ...this.liftRow(x, i), toggle: () => this.toggleExercise(i) }); });
        const mins = Math.round(W.items.filter((x) => x.block === b[0]).reduce((t, x) => t + itemMinutes(x), 0));
        return { title: b[1], mins: '≈ ' + mins + ' min', rows: rows };
      }).filter((b) => b.rows.length) : [],
      toToday: () => this.workoutToToday(), msg: s.wMsg || '', hasMsg: !!s.wMsg,
      openAdd: () => this.setState({ wAdd: { name: '', scheme: '' }, wMsg: '' }), openList: () => this.setState({ wList: { area: W ? W.area : s.wArea, addG: null, name: '', scheme: '', how: '' }, wlMsg: '' }),
      finish: () => this.finishWorkout(), finLabel: W && s.wlog.some((e) => e.wid === W.wid && e.date === TODAY) ? 'Update Logged Workout' : 'Finish Workout'
    };

    // Add an exercise to today's workout (sheet)
    let wa = { open: false };
    if (s.wAdd && W) { const taken = W.items.map((x) => x.name);
      wa = { open: true, title: 'Add to ' + workoutTitle(W.area), name: s.wAdd.name, scheme: s.wAdd.scheme,
        onName: (ev) => this.setState({ wAdd: Object.assign({}, this.state.wAdd, { name: ev.target.value }) }), onScheme: (ev) => this.setState({ wAdd: Object.assign({}, this.state.wAdd, { scheme: ev.target.value }) }),
        addOwn: () => { const n = (this.state.wAdd.name || '').trim(); if (n) this.addExercise('custom', n.slice(0, 60), (this.state.wAdd.scheme || '').trim() || '3 × 10'); },
        cancel: () => this.setState({ wAdd: null }),
        groups: areaGroups(W.area).map((g) => ({ label: JOB_LABEL[g], rows: exPool(g, s.wx).filter((x) => taken.indexOf(x[0]) < 0).map((x) => ({ name: x[0], scheme: x[1], add: () => this.addExercise(g, x[0]), aria: 'Add ' + x[0] })) })).filter((g) => g.rows.length) }; }
    // Edit exercise list (sheet): every list for an area, built-in ones can be removed / brought back, my own deleted
    let wl = { open: false };
    if (s.wList) { const L = s.wList; const wx = s.wx || { off: {}, mine: [] };
      wl = { open: true, msg: s.wlMsg || '', hasMsg: !!s.wlMsg, close: () => this.setState({ wList: null, wlMsg: '' }),
        areas: WORKOUT_AREAS.map((a) => ({ name: a === 'Arms/Shoulders' ? 'Arms' : a, selStr: L.area === a ? 'true' : 'false', style: L.area === a ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', pick: () => this.setState({ wList: Object.assign({}, L, { area: a, addG: null }), wlMsg: '' }) })),
        groups: areaGroups(L.area).map((g) => {
          const mine = (wx.mine || []).filter((m) => m.group === g); const adding = L.addG === g;
          const rows = EXERCISES[g].map((x) => { const off = !!(wx.off || {})[g + '|' + x[0]]; return { name: x[0], scheme: x[1], off: off, on: !off, mine: false, notMine: true, nameStyle: off ? 'color: #8E8E93; text-decoration: line-through' : 'color: #FFFFFF',
            act: () => this.toggleOff(g, x[0]), actLabel: off ? 'Bring back' : 'Remove', actStyle: off ? 'color: #409CFF' : 'color: #FF6961', aria: (off ? 'Bring back ' : 'Remove ') + x[0] }; })
            .concat(mine.map((m) => ({ name: m.name, scheme: m.scheme + ' · yours', off: false, on: true, mine: true, notMine: false, nameStyle: 'color: #FFFFFF', act: () => this.deleteMyExercise(g, m.name), actLabel: 'Delete', actStyle: 'color: #FF6961', aria: 'Delete ' + m.name })));
          return { label: JOB_LABEL[g], count: exPool(g, wx).length + ' in use', rows: rows, adding: adding, notAdding: !adding,
            startAdd: () => this.setState({ wList: Object.assign({}, this.state.wList, { addG: g, name: '', scheme: '', how: '' }), wlMsg: '' }), addAria: 'Add an exercise to ' + JOB_LABEL[g],
            name: L.name, scheme: L.scheme, how: L.how, idN: 'wln-' + g, idS: 'wls-' + g, idH: 'wlh-' + g,
            onName: (ev) => this.setState({ wList: Object.assign({}, this.state.wList, { name: ev.target.value }) }), onScheme: (ev) => this.setState({ wList: Object.assign({}, this.state.wList, { scheme: ev.target.value }) }),
            onHow: (ev) => this.setState({ wList: Object.assign({}, this.state.wList, { how: ev.target.value }) }), save: () => this.saveMyExercise(), cancel: () => this.setState({ wList: Object.assign({}, this.state.wList, { addG: null }), wlMsg: '' }) };
        }) }; }
    // food tab: Meal Prep | Dinners | Grocery List
    const F = s.food; const seg = (v) => ({ str: s.fView === v ? 'true' : 'false', style: s.fView === v ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', go: () => this.setState({ fView: v }) });
    const gl = groceryList(F); let got = 0;
    const fv = { kicker: 'Week of ' + fmtShort(F.week), segPrep: seg('prep'), segDin: seg('dinners'), segList: seg('list'),
      isPrep: s.fView === 'prep', isDin: s.fView === 'dinners', isList: s.fView === 'list',
      // meal prep
      prep: F.prep.map((x) => { const r = prepById(x.id); return { name: r.name, sub: (r.mine ? 'My recipe' : 'Stealth Health · p. ' + r.page) + ' · recipe makes ' + r.serves + (r.cal ? ' · ' + r.cal + ' cal, ' + r.protein + 'g protein each' : ''), portions: x.portions + (x.portions === 1 ? ' portion' : ' portions'),
        less: () => this.setPortions(x.id, x.portions - 1), more: () => this.setPortions(x.id, x.portions + 1), remove: () => this.removePrep(x.id), removeAria: 'Remove ' + r.name, lessAria: 'Fewer portions of ' + r.name, moreAria: 'More portions of ' + r.name }; }),
      hasPrep: F.prep.length > 0, canAdd: PREP_BOOK.length > 0, noBook: PREP_BOOK.length === 0, search: s.fSearch, onSearch: (ev) => this.setState({ fSearch: ev.target.value }),
      prepHead: F.prep.length ? 'This week’s meal prep · covers your lunches' : 'Pick this week’s meal prep',
      // dinners
      peopleTxt: F.people === 1 ? '1 person' : F.people + ' people', less: () => this.setPeople(F.people - 1), more: () => this.setPeople(F.people + 1),
      picked: (F.dinner || []).map((id) => { const m = mealById(id); return { name: m.name, sub: recipeSub(m), remove: () => this.toggleDinner(id), removeAria: 'Remove ' + m.name }; }),
      hasDin: !!(F.dinner && F.dinner.length), noDin: !(F.dinner && F.dinner.length), dinHead: (F.dinner || []).length + ' of 7 dinners picked',
      suggest: (s.fView === 'dinners' ? suggestDinners(F, 5, gl) : []).map((o) => { const more = o.shared.filter((x) => o.uses.indexOf(x) < 0); return { name: o.m.name, sub: more.length ? (o.uses.length ? 'Also shares: ' : 'Shares ' + more.length + ': ') + more.slice(0, 4).join(', ') + (more.length > 4 ? '…' : '') : o.uses.length ? '' : 'Nothing in common yet',
        uses: o.uses.length ? 'Uses up leftover ' + o.uses.slice(0, 3).map(shortName).join(', ') : '', hasUses: o.uses.length > 0,
        add: () => this.toggleDinner(o.m.id), addAria: 'Add ' + o.m.name, full: (F.dinner || []).length >= 7, notFull: (F.dinner || []).length < 7 }; }),
      noDinBook: DINNER_BOOK.length === 0, canPlan: DINNER_BOOK.length > 0,
      leftTxt: gl.filter((g) => g.lots && !g.have).map((g) => fmtLeft(g.left, g.unit) + ' ' + shortName(g.name)).join(', '), hasLeft: gl.some((g) => g.lots && !g.have),
      // grocery list
      emptyList: gl.length === 0,
      ask: gl.filter((g) => g.ask).map((g) => ({ name: g.name, amt: fmtAmt(g.qty, g.unit), sub: 'You had this on ' + fmtShort(F.have[g.name]) + ' · need ' + fmtAmt(g.qty, g.unit),
        yes: () => this.stillHave(g.name), no: () => this.needIt(g.name), yesAria: 'Still have ' + g.name, noAria: 'Need to buy ' + g.name })),
      haveRows: gl.filter((g) => g.have).map((g) => ({ name: g.name, undo: () => this.needIt(g.name), undoAria: 'Put ' + g.name + ' back on the list' })),
      aisles: AISLES.map((a) => ({ name: a === 'Pantry' ? 'Pantry: spices, sauces & oils' : a, items: gl.filter((g) => g.aisle === a && !g.have && !g.ask).map((g) => { const k = g.name + '|' + g.unit; const gotIt = !!F.got[k]; if (gotIt) got++;
        return { name: g.name, amt: g.packs ? packTxt(g) : fmtAmt(g.qty, g.unit), use: g.packs ? 'Recipes use ' + fmtAmt(g.qty, g.unit) + (g.left > 1e-6 ? ' · ' + fmtLeft(g.left, g.unit) + ' left over' : '') : '', hasUse: !!g.packs, lots: !!g.lots, done: gotIt, notDone: !gotIt, doneStr: gotIt ? 'true' : 'false', aria: (gotIt ? 'Got it: ' : 'Need: ') + g.name, toggle: () => this.toggleGot(k), textStyle: gotIt ? 'color: #8E8E93; text-decoration: line-through' : 'color: #FFFFFF',
          canHave: !!g.unit, haveIt: () => this.markHave(g.name), haveAria: 'I have ' + g.name }; }) })).filter((a) => a.items.length) };
    // the recipe directory for the section on screen: grouped by meat, favorites first, search filters by name
    const isD = s.fView === 'dinners'; const BOOK = isD ? DINNER_BOOK : PREP_BOOK; const q = (s.fSearch || '').trim();
    const match = (r) => !q || foodWords(q).every((w) => foodWords(r.name).some((x) => x.indexOf(w) === 0));
    const prepN = F.prep.length ? F.prep[0].portions : 5; // prep amounts use this week's portion count (5 until one is picked)
    const mkRow = (r) => { const on = isD ? (F.dinner || []).indexOf(r.id) >= 0 : !!(F.prep.length && F.prep[0].id === r.id); const fav = !!F.fav[r.id]; const op = s.fOpen === r.id;
      return { name: r.name, sub: recipeSub(r), picked: on, notPicked: !on, add: () => (isD ? this.toggleDinner(r.id) : this.addPrep(r.id)), addLabel: isD ? 'Add' : 'Pick', pickedLabel: isD ? '✓ Added' : '✓ This week',
        unpick: () => (isD ? this.toggleDinner(r.id) : this.removePrep(r.id)), addAria: (isD ? 'Add ' : 'Pick ') + r.name, full: isD && !on && (F.dinner || []).length >= 7, canAdd: !on && !F.hidden[r.id] && !(isD && (F.dinner || []).length >= 7),
        fav: fav, favStr: fav ? 'true' : 'false', favIcon: fav ? '★' : '☆', favStyle: fav ? 'color: #FFD60A' : 'color: #8E8E93', toggleFav: () => this.toggleFav(r.id), favAria: (fav ? 'Unfavorite ' : 'Favorite ') + r.name,
        open: op, openStr: op ? 'true' : 'false', info: () => this.setState({ fOpen: this.state.fOpen === r.id ? null : r.id }), infoAria: (op ? 'Hide details: ' : 'Show ingredients: ') + r.name,
        how: r.mine ? '' : 'Cook from the book: ' + (isD ? 'The Original Stealth Health Cookbook' : 'Stealth Health Slow Cooker Cookbook') + ', p. ' + r.page + '.', hasHow: !r.mine,
        canEdit: true, steps: r.steps || '', hasSteps: !!r.steps, link: r.link || '', hasLink: !!r.link, edit: () => this.editRecipe(r.id), editAria: 'Edit ' + r.name,
        scaleTxt: isD ? 'Amounts for ' + (F.people === 1 ? '1 person' : F.people + ' people') + ' (recipe serves ' + r.serves + ')' : 'Amounts for ' + prepN + ' portions (recipe makes ' + r.serves + ')',
        // scaled like the grocery list: dinners by people ÷ serves, prep by portions ÷ what the recipe makes
        hidden: !!F.hidden[r.id], notHidden: !F.hidden[r.id] && !r.mine, hide: () => this.hideRecipe(r.id, true), unhide: () => this.hideRecipe(r.id, false), hideAria: 'Remove ' + r.name + ' from my list', unhideAria: 'Bring back ' + r.name,
        ing: r.ing.map((g) => ({ name: g[0], amt: g[2] ? fmtAmt(g[1] * (isD ? F.people : prepN) / r.serves, g[2]) : 'to taste' })) }; };
    const all = BOOK.filter(match); const rows = all.filter((r) => !F.hidden[r.id]); const hid = all.filter((r) => F.hidden[r.id]);
    const favs = rows.filter((r) => F.fav[r.id]);
    // my own recipes have their own group (newest first); the books' recipes are grouped by meat
    const mineRows = rows.filter((r) => r.mine).reverse(); const bookRows = rows.filter((r) => !r.mine);
    const groups = (favs.length ? [['★ Favorites', favs]] : []).concat([['My recipes', mineRows]]).concat(['Chicken', 'Beef', 'Pork', 'Turkey', 'Seafood', 'Meatless'].map((g) => [g, bookRows.filter((r) => recipeGroup(r) === g)])).concat([['Hidden', hid]]).filter((g) => g[1].length);
    fv.dir = groups.map((g) => { const k = (isD ? 'd:' : 'p:') + g[0]; const open = (!!q && g[0] !== 'Hidden') || (k in s.fGroups ? s.fGroups[k] : g[0] === '★ Favorites');
      return { name: g[0], count: g[1].length + (g[1].length === 1 ? ' recipe' : ' recipes'), open: open, openStr: open ? 'true' : 'false', rot: open ? 90 : 0,
        toggle: () => this.setState({ fGroups: Object.assign({}, this.state.fGroups, { [k]: !open }) }), rows: open ? g[1].map(mkRow) : [] }; });
    fv.dirEmpty = all.length === 0 && BOOK.length > 0; fv.hasSuggest = fv.suggest.length > 0;
    fv.hasAsk = fv.ask.length > 0; fv.hasHaveRows = fv.haveRows.length > 0;
    const toBuy = gl.filter((g) => !g.have && !g.ask && g.unit).length;
    fv.listHead = toBuy + ' to buy · ' + got + ' in the cart' + (fv.haveRows.length ? ' · ' + fv.haveRows.length + ' you have' : '');

    fv.addRecipe = () => this.openRecipe(isD ? 'dinner' : 'prep');
    // Add / edit recipe sheet: editable ingredient rows, a paste box and photo reading
    const R = s.rAdd; let ra = { open: false };
    if (R) { const segR = (k) => ({ str: R.kind === k ? 'true' : 'false', style: R.kind === k ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', go: () => this.patchR({ kind: k }) });
      const pasteN = (R.paste || '').trim() ? parseRecipeText(R.paste).rows.filter((x) => x.ing).length : 0;
      ra = { open: true, title: R.book ? 'Edit Recipe' : R.id ? 'Edit My Recipe' : 'Add a Recipe', isEdit: !!R.id, isMine: !R.book, isBook: R.book, canKind: !R.book,
        bookNote: R.book ? 'From the cookbook (p. ' + R.page + '). Your changes are saved on your phone' + (R.edited ? '; Reset brings back the book’s amounts.' : '.') : '',
        name: R.name, onName: (ev) => this.patchR({ name: ev.target.value }), namePh: R.nameGuess || 'Recipe name',
        segPrep: segR('prep'), segDin: segR('dinner'), serves: R.serves + (R.serves === 1 ? ' serving' : ' servings'), servesLbl: R.kind === 'prep' ? 'Recipe makes' : 'Recipe serves',
        less: () => this.patchR({ serves: Math.max(1, R.serves - 1), servesSet: true }), more: () => this.patchR({ serves: Math.min(20, R.serves + 1), servesSet: true }),
        cal: R.cal, onCal: (ev) => this.patchR({ cal: ev.target.value, calSet: true }), protein: R.protein, onProtein: (ev) => this.patchR({ protein: ev.target.value, protSet: true }),
        link: R.link, onLink: (ev) => this.patchR({ link: ev.target.value }), steps: R.steps, onSteps: (ev) => this.patchR({ steps: ev.target.value }),
        paste: R.paste || '', onPaste: (ev) => this.onRecipeText(ev.target.value), pasteBtn: pasteN ? 'Add ' + pasteN + (pasteN === 1 ? ' ingredient' : ' ingredients') + ' to the list' : 'Add to the list', canPaste: pasteN > 0,
        addPaste: () => this.addLines(this.state.rAdd.paste),
        onPhoto: (ev) => this.onRecipePhoto(ev), reading: !!R.reading, notReading: !R.reading, status: R.status, pct: R.pct, err: R.err, hasErr: !!R.err,
        rowHead: R.rows.length ? R.rows.length + (R.rows.length === 1 ? ' ingredient' : ' ingredients') + ' · amounts for the whole recipe' : 'No ingredients yet',
        checkN: R.rows.filter((x) => x.check).length, hasCheck: R.rows.some((x) => x.check), checkTxt: (() => { const n = R.rows.filter((x) => x.check).length; return n === 1 ? '1 ingredient needs an amount (in orange). Leave it blank for “to taste”.' : n + ' ingredients need an amount (in orange). Leave them blank for “to taste”.'; })(),
        rows: R.rows.map((x) => ({ k: x.k, name: x.name, amt: x.amt, unit: x.unit, aisle: x.aisle, idN: 'rn' + x.k, idA: 'ra' + x.k, idU: 'ru' + x.k, idI: 'ri' + x.k,
          nameAria: 'Ingredient name', amtAria: 'Amount of ' + (x.name || 'ingredient'), unitAria: 'Unit for ' + (x.name || 'ingredient'), aisleAria: 'Aisle for ' + (x.name || 'ingredient'), delAria: 'Delete ' + (x.name || 'ingredient'),
          onName: (ev) => this.setRow(x.k, 'name', ev.target.value), onAmt: (ev) => this.setRow(x.k, 'amt', ev.target.value), onUnit: (ev) => this.setRow(x.k, 'unit', ev.target.value), onAisle: (ev) => this.setRow(x.k, 'aisle', ev.target.value),
          del: () => this.delRow(x.k),
          amtStyle: x.check ? 'box-shadow: inset 0 0 0 2px #FF9F0A' : x.unit ? '' : 'opacity: 0.4', amtPh: x.check ? 'Amt?' : 'Amt', boxStyle: x.check ? 'box-shadow: inset 0 0 0 1px #FF9F0A' : '' })),
        hasRows: R.rows.length > 0, addRow: () => this.addRow(),
        save: () => this.saveRecipe(), cancel: () => this.setState({ rAdd: null }),
        del: () => this.deleteRecipe(), delLabel: R.delAsk ? 'Tap again to delete' : 'Delete recipe', canDel: !!R.id && !R.book,
        reset: () => this.resetRecipe(), resetLabel: R.delAsk ? 'Tap again to reset' : 'Reset to the book’s amounts', canReset: !!R.book && !!R.edited }; }
    // Budget tab (worked out only while it's on screen)
    let bv = { open: false };
    if (s.tab === 'budget') {
      const B = s.budget; const items = B.items; const bills = items.filter((x) => x.kind === 'bill'); const inc = items.filter((x) => x.kind === 'income');
      const money = (v) => { const r = Math.round(Math.abs(v) * 100) / 100; return (v < -0.004 ? '−' : '') + '$' + r.toLocaleString('en-US', { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }); }; /* $1,500 · $11.99 */
      const mStart = TODAY.slice(0, 8) + '01'; const mEnd = TODAY.slice(0, 8) + String(daysInMonth(+TODAY.slice(0, 4), +TODAY.slice(5, 7) - 1)).padStart(2, '0');
      const sum = (l) => l.reduce((t, e) => t + e.amt, 0); const mEv = cashEvents(B, mStart, mEnd);
      const mIn = sum(mEv.filter((e) => e.kind === 'income')), mBills = sum(mEv.filter((e) => e.kind === 'bill')), mBack = sum(mEv.filter((e) => e.kind === 'back'));
      const unk = (list) => list.filter((e) => e.kind === 'bill' && e.unknown); const unkTxt = (l) => l.map((e) => e.name + ' (' + fmtShort(e.date) + ')').join(', ');
      const restEv = cashEvents(B, TODAY, mEnd).filter((e) => e.kind === 'bill'); const mUnk = unk(mEv);
      const when = (k) => { const n = dayDiff(TODAY, k); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? (n === -1 ? 'Yesterday' : -n + ' days ago') : 'in ' + n + ' days'; };
      const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
      const sched = (x) => x.rep === 'monthly' ? 'Monthly on the ' + ord(x.day) : x.rep === 'semimonthly' ? 'The ' + ord(x.day) + ' and ' + ord(x.day2) : x.rep === 'yearly' ? 'Yearly on ' + MO[x.month] + ' ' + x.day
        : (x.rep === 'weekly' ? 'Weekly' : 'Every 2 weeks') + ' · next ' + fmtShort(budgetDates(x, TODAY, addDays(TODAY, 14))[0] || x.start);
      const proj = projectBalance(B, TODAY, addDays(TODAY, 60));
      const evRow = (e) => { const b = e.kind === 'bill'; const bk = b ? backFor(e.it, e.amt) : 0;
        const tags = b ? [e.it.cat, e.it.auto ? 'Autopay' : '', bk > 0 ? 'roommates pay back ' + money(bk) : e.it.backShare > 0 ? 'roommates pay back ' + fmtShare(e.it.backShare) : ''].filter(Boolean).join(' · ') : '';
        return { name: e.name, sub: e.kind === 'income' ? 'Payday' : e.kind === 'back' ? 'Venmo, about ' + B.backDays + (B.backDays === 1 ? ' day' : ' days') + ' after it’s due' : e.unknown ? 'Amount not known yet · tap to fill in' : tags,
          subStyle: e.unknown ? 'color: #FF9F0A' : 'color: #98989F', amt: e.unknown ? '$ ?' : (b ? '' : '+') + money(e.amt), amtStyle: e.unknown ? 'color: #FF9F0A' : b ? 'color: #FFFFFF' : 'color: #30D158',
          edit: () => this.editBill(e.it.id, e.kind === 'bill' ? e.date : null), aria: (e.unknown ? 'Fill in the amount for ' : 'Edit ') + e.it.name }; };
      const seg = (v, label) => ({ label: label, str: s.bView === v ? 'true' : 'false', style: s.bView === v ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', go: () => this.setState({ bView: v }) });
      // upcoming: the next 45 days by date, with the bank balance after each day (if Lance entered one)
      const ev = cashEvents(B, TODAY, addDays(TODAY, 44)); const days = [];
      ev.forEach((e) => { let d = days[days.length - 1]; if (!d || d.k !== e.date) { d = { k: e.date, title: fmt(e.date), when: when(e.date), rows: [] }; days.push(d); } d.rows.push(evRow(e)); });
      days.forEach((d) => { const out = sum(ev.filter((e) => e.date === d.k && e.kind === 'bill')); d.hasTotal = !proj && !!out && d.rows.length > 1; d.total = money(out) + ' due';
        const bal = proj ? proj.byDate[d.k] : null; d.hasBal = bal != null; d.bal = bal != null ? 'Bank ' + money(bal) : ''; d.balStyle = bal != null && bal < 0 ? 'color: #FF6961; font-weight: 800' : 'color: #98989F'; });
      // paychecks
      const per = paycheckPeriods(items, TODAY, 60, B).map((p) => ({ title: fmt(p.from) + (p.names.length === 1 ? ' · ' + p.names[0] : ''), now: p.from <= TODAY && TODAY <= p.to,
        sub: 'Bills due ' + fmtShort(p.from) + ' – ' + fmtShort(p.to) + ' (next payday ' + fmtShort(p.next) + ')', income: '+' + money(p.income),
        hasBack: p.back > 0, backTxt: '+' + money(p.back) + ' from roommates', billsTxt: money(p.total) + (p.bills.some((e) => e.unknown) ? ' + ' + p.bills.filter((e) => e.unknown).length + ' not filled in' : ''), left: money(p.left), leftStyle: p.left < 0 ? 'color: #FF6961' : 'color: #30D158', leftLbl: p.left < 0 ? 'Short' : 'Left',
        rows: p.bills.map((e) => Object.assign(evRow(Object.assign({ kind: 'bill', name: e.it.name }, e)), { name: fmtShort(e.date) + ' · ' + e.it.name })), noRows: !p.bills.length }));
      // all: bills by category (average month), then paydays
      const cats = BUDGET_CATS.map((c) => { const l = bills.filter((x) => x.cat === c).sort((a, b) => b.amt - a.amt); return { cat: c, total: money(l.reduce((t, x) => t + monthlyAmt(x), 0)) + '/mo',
        rows: l.map((x) => ({ name: x.name, sub: sched(x) + (x.varies ? ' · changes monthly' : '') + (x.auto ? ' · Autopay' : '') + (x.backShare > 0 ? ' · ' + fmtShare(x.backShare) + ' back' : x.back > 0 ? ' · ' + money(x.back) + ' back' : ''), subStyle: 'color: #98989F', amt: x.varies ? (x.amt > 0 ? 'last ' + money(x.amt) : 'varies') : money(x.amt), amtStyle: 'color: #FFFFFF', edit: () => this.editBill(x.id), aria: 'Edit ' + x.name })) }; }).filter((c) => c.rows.length);
      const avgIn = inc.reduce((t, x) => t + monthlyAmt(x), 0), avgOut = bills.reduce((t, x) => t + monthlyAmt(x), 0), avgBack = bills.reduce((t, x) => t + (x.amt > 0 ? backFor(x, x.amt) * monthlyAmt(x) / x.amt : 0), 0);
      bv = { open: true, kicker: MONTHS[+TODAY.slice(5, 7) - 1] + ' ' + TODAY.slice(0, 4), segUp: seg('upcoming', 'Upcoming'), segPay: seg('paychecks', 'Paychecks'), segAll: seg('all', 'All'),
        isUp: s.bView === 'upcoming', isPay: s.bView === 'paychecks', isAll: s.bView === 'all', empty: !items.length, hasItems: items.length > 0,
        mIn: '+' + money(mIn), mBills: '−' + money(mBills), mBack: '+' + money(mBack), hasBack: mBack > 0, mLeft: money(mIn + mBack - mBills), mLeftStyle: mIn + mBack - mBills < 0 ? 'color: #FF6961' : 'color: #30D158',
        restTxt: restEv.length ? money(sum(restEv)) + ' in bills still to come this month (' + restEv.length + ')' : 'No more bills this month',
        hasUnk: mUnk.length > 0, unkTxt: 'Not counted until you fill in the amount: ' + unkTxt(mUnk), hasIncome: inc.length > 0, noIncome: !inc.length,
        // bank balance (overdraft check)
        balVal: s.bBal != null ? s.bBal : (B.bal != null && B.balDate === TODAY ? String(B.bal) : ''), onBal: (ev2) => this.setState({ bBal: ev2.target.value }), saveBal: () => this.saveBalance(),
        balNote: B.bal != null ? 'You entered ' + money(B.bal) + (B.balDate === TODAY ? ' today' : ' on ' + fmtShort(B.balDate)) + '. Update it whenever you check your bank.' : 'Type what’s in your checking account to see if any bill would overdraft it.',
        hasLow: !!(proj && proj.low), lowTxt: proj && proj.low ? (proj.low.v < 0 ? 'Heads up: you’d be ' + money(-proj.low.v) + ' short on ' + fmt(proj.low.date) + '. Move money in before then.' : 'Lowest coming up: ' + money(proj.low.v) + ' on ' + fmt(proj.low.date) + '.')
          + (unk(cashEvents(B, TODAY, addDays(TODAY, 60))).length ? ' Bills without an amount yet aren’t counted.' : '') : '',
        lowStyle: proj && proj.low && proj.low.v < 0 ? 'color: #FF6961; font-weight: 700' : 'color: #30D158',
        days: days, noDays: !days.length, periods: per,
        cats: cats, income: inc.map((x) => ({ name: x.name, sub: sched(x), subStyle: 'color: #98989F', amt: '+' + money(x.amt), amtStyle: 'color: #30D158', edit: () => this.editBill(x.id), aria: 'Edit ' + x.name })),
        avgIn: money(avgIn), avgOut: money(avgOut), avgBack: '+' + money(avgBack), hasAvgBack: avgBack > 0, avgLeft: money(avgIn + avgBack - avgOut), avgLeftStyle: avgIn + avgBack - avgOut < 0 ? 'color: #FF6961' : 'color: #30D158',
        backDays: String(B.backDays), onBackDays: (ev2) => this.setState({ budget: Object.assign({}, this.state.budget, { backDays: +ev2.target.value }) }), anyBack: bills.some((x) => x.back > 0),
        addBill: () => this.openBill('bill'), addIncome: () => this.openBill('income') };
    }
    // add / edit a bill or payday (sheet)
    let be = { open: false };
    if (s.bEdit) { const E = s.bEdit; const isW = E.rep === 'weekly' || E.rep === 'biweekly'; const sw = (on) => on ? 'background: #30D158; justify-content: flex-end' : 'background: #48484A; justify-content: flex-start';
      be = { open: true, title: (E.id ? 'Edit ' : 'Add ') + (E.kind === 'income' ? 'Payday' : 'Bill'), isBill: E.kind === 'bill', isNew: !E.id, isEdit: !!E.id,
        kindBill: { str: E.kind === 'bill' ? 'true' : 'false', style: E.kind === 'bill' ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', go: () => this.patchB({ kind: 'bill', rep: 'monthly' }) },
        kindInc: { str: E.kind === 'income' ? 'true' : 'false', style: E.kind === 'income' ? 'background: #636366; color: #FFFFFF' : 'background: transparent; color: #C7C7CC', go: () => this.patchB({ kind: 'income', rep: 'biweekly', varies: false }) },
        name: E.name, onName: (ev) => this.patchB({ name: ev.target.value }), namePh: E.kind === 'income' ? 'e.g. Paycheck' : 'e.g. Rent', amt: E.amt, onAmt: (ev) => this.patchB({ amt: ev.target.value }),
        amtLbl: E.varies ? 'Amount due for ' + MONTHS[+E.amtMonth.slice(5, 7) - 1] + ' ($)' : 'Amount ($)', amtNote: E.varies ? 'Leave it blank until the bill comes. It still shows on its due date, and isn’t counted until you fill it in.' : '', hasAmtNote: !!E.varies,
        amtPh: E.varies ? 'Not known yet' : '0.00', backPh: E.varies ? 'e.g. 2/3 or 67%' : 'e.g. 1000 or 2/3',
        varies: !!E.varies, variesStr: E.varies ? 'true' : 'false', variesStyle: sw(E.varies), toggleVaries: () => this.patchB({ varies: !E.varies }),
        rep: E.rep, onRep: (ev) => this.patchB({ rep: ev.target.value }), showDay: !isW, showDay2: E.rep === 'semimonthly', showMonth: E.rep === 'yearly', showStart: isW,
        day: String(E.day), onDay: (ev) => this.patchB({ day: +ev.target.value }), day2: String(E.day2), onDay2: (ev) => this.patchB({ day2: +ev.target.value }), month: String(E.month), onMonth: (ev) => this.patchB({ month: +ev.target.value }),
        dayLbl: E.rep === 'semimonthly' ? 'First day' : 'Day of the month', start: E.start, onStart: (ev) => this.patchB({ start: ev.target.value }), startLbl: E.kind === 'income' ? 'A payday (any one)' : 'A due date (any one)',
        cat: E.cat, onCat: (ev) => this.patchB({ cat: ev.target.value }), auto: !!E.auto, autoStr: E.auto ? 'true' : 'false', autoStyle: sw(E.auto), toggleAuto: () => this.patchB({ auto: !E.auto }),
        back: E.back, onBack: (ev) => this.patchB({ back: ev.target.value }),
        err: E.err, hasErr: !!E.err, save: () => this.saveBill(), cancel: () => this.setState({ bEdit: null }), del: () => this.deleteBill(), delLabel: E.delAsk ? 'Tap again to delete' : 'Delete' }; }
    const on = '#409CFF', off2 = '#8E8E93';
    return {
      show: { summary: s.tab === 'summary', input: s.tab === 'input', planner: s.tab === 'planner', workout: s.tab === 'workout', food: s.tab === 'food', budget: s.tab === 'budget', history: s.tab === 'history', settings: s.tab === 'settings' },
      showTabs: !(s.tab === 'input' && s.inp && s.inp.phase === 'q'), qFill: (s.tab === 'input' && s.inp && s.inp.phase === 'q') ? 'height: 100%; box-sizing: border-box;' : '', scrollPad: (s.tab === 'input' && s.inp && s.inp.phase === 'q') ? 'padding-bottom: env(safe-area-inset-bottom)' : '',
      st: st, su: su, ad: ad, dsheet: dsheet, hasData: hasData, noData: !hasData, wk: wk2, pm: pm, nt: nt, wv: wv, pk: dpk, scv: scv, onScanFile: (ev) => this.onScanFile(ev),
      openPick: () => { const st = this.state; const c = st.pMode === 'work' ? st.wDate : (st.pView === 'day' ? st.pDate : st.pWeek); const pp = c.split('-'); this.setState({ pick: { y: +pp[0], m: +pp[1] - 1 } }); }, vdb: vdb, attn: attn,
      appVersion: APP_VERSION,
      goSettings: () => this.setState({ tab: 'settings', sel: null, msg: '', delStep: 0, set: this.freshDraft() }),
      runSetup: () => this.setState({ setup: { step: 0 }, set: this.freshDraft(), msg: '' }),
      tabc: { summary: s.tab === 'summary' ? on : off2, planner: s.tab === 'planner' ? on : off2, workout: s.tab === 'workout' ? on : off2, food: s.tab === 'food' ? on : off2, budget: s.tab === 'budget' ? on : off2, history: s.tab === 'history' ? on : off2 },
      pl: pl, pn: pn, fv: fv, ra: ra, wa: wa, wl: wl, bv: bv, be: be,
      tipsOn: s.online, tipsOff: !s.online && latRecs.items.length > 0,
      goPlanner: () => this.go('planner'),
      toNote: () => this.patchInp({ phase: 'note' }),
      todayLabel: fmt(TODAY), lat: lat, week: week, highlights: highlights, sections: sections, filters: filters, big3: big3,
      latRecs: latRecs, latSafety: latSafety, openLatest: () => this.setState({ sel: lk }),
      iv: iv, res: res, cal: cal, sheet: sheet,
      sci: (() => { const e = days[TODAY];
        return { label: e ? 'Edit Today’s Check-in' : 'Start Today’s Check-in', sub: e ? 'Checked in today · ' + badge(scoreDay(e, 'score').overall).pct : 'Rate today in 15 quick swipes', done: !!e, todo: !e, go: () => this.startInput(TODAY) }; })(),
      goSummary: () => this.go('summary'), goInput: () => this.go('input'), goWorkout: () => this.go('workout'), goFood: () => this.go('food'), goBudget: () => this.go('budget'), goHistory: () => this.go('history'),
      back: () => this.back(), save: () => this.save(),
      onNote: (ev) => this.patchInp({ note: ev.target.value }),
      prevMonth: () => this.shiftMonth(-1), nextMonth: () => this.shiftMonth(1), closeSheet: () => this.setState({ sel: null })
    };
  }
}
