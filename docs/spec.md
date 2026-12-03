# Better Days — App Specification

Owner: Lance Matheson
Status: Beta, live as an iPhone home-screen web app
Live app: https://lancematheson.github.io/Better-days/  (the capital B matters)
Code: https://github.com/lancematheson/Better-days  (source in src/, built app in index.html; see CLAUDE.md)

## 1. Purpose
Rate each day across three pillars: **Physical, Emotional, Financial**. Each pillar has five factors.
Every night: score today, set its importance, and plan to-dos. The app shows grades,
trends, what dragged the day down, and how the day compares with the one before. It also holds a personal and a work to-do list
and a daily journal.

## 2. Factors (15, editable in Settings)
| Pillar | Factor | 0 means | 10 means | Default importance |
|---|---|---|---|---|
| Physical | Sleep | barely slept or very poor sleep | full, restful night | High |
| Physical | Exercise | sedentary all day | planned workout or very active | High |
| Physical | Nutrition | mostly junk or skipped meals | balanced, on-plan eating | Medium |
| Physical | Hydration | barely drank water | hit your water goal | Low |
| Physical | Health | sick, in pain or exhausted | felt strong and energized | Medium |
| Emotional | Mood | low or down all day | upbeat and positive | High |
| Emotional | Stress | overwhelmed | calm and in control | High |
| Emotional | Connection | isolated, or conflict with people | meaningful time with others | Medium |
| Emotional | Purpose | felt wasted or aimless | did what mattered to you | Medium |
| Emotional | Mental Rest | no downtime at all | recharged (hobby, quiet time, reflection) | Low |
| Financial | Spending | impulsive or well over plan | stayed within plan | High |
| Financial | Money Goals | pulled from savings | moved money toward goals | Medium |
| Financial | Career | unproductive or lost income | strong work day or income progress | High |
| Financial | Obligations | missed a bill or added debt | everything on track or paid down | Medium |
| Financial | Awareness | no idea where money stands | checked accounts, tracked or planned | Low |

Renamed Nov 2026: Body / Energy → Health, Saving → Money Goals, Earning / Work → Career (anyone still using the old default
name gets the new one; custom names are kept). Each factor also has an Okay meaning shown on its swipe card.

"Money stress" is deliberately not a Financial factor (it would double-count Emotional → Stress).

## 3. Scoring
- **Scores:** 0.0–10.0. New check-ins are swiped: **Good = 9, Okay = 7, Bad = 4** (no typing; days saved before the swipe check-in keep their exact one-decimal numbers). N/A is allowed and is left out of the math. Tips show only for factors rated Bad (see §6).
- **Importance weights:** High = 3, Medium = 2, Low = 1. Set per factor in **Settings only** (not asked during check-in). A change applies from today on (today's saved check-in picks it up); earlier days keep the importance they were saved with.
- **Focus ("Big Three"):** 3 factors for the week (Mon 12:01 AM – Sun midnight), **exactly one from each pillar**, picked in Settings or setup (factors are grouped by pillar; tapping another factor in a pillar swaps that pillar's pick; Save / Continue wait until all three pillars have one). Default for new users: Sleep, Mood, Money Goals. Past weeks keep whatever Focus they had. Focus factors get **×1.2** on top of that day's importance. *Planned, not built yet:* an automatic Sunday-night prompt with a weekly review of last week's Focus.
- **Pillar %** = points earned ÷ points possible = Σ(score × weight) ÷ Σ(max × weight) × 100, where max is the top answer: **Good (9) for swipe check-ins**, so all Good = 100%, all Okay = 77.8%, all Bad = 44.4%. Days saved before the swipe check-in keep max = 10 (their percentages don't change). Each day stores its scale (`scale: 9`). Swipe days show scores as Good / Okay / Bad in History and Needs Attention.
- **Pillar weights:** percentages that total 100, set at setup (default 40/35/25), editable later with dated history; past days keep the weights in effect at the time. Same for Focus and factor edits.
- **Overall %** = weighted average of the pillars (pillars with all N/A are skipped and the rest re-normalize).
- **Display:** whole-number % plus "X% left on the table". The letter grade comes from the **displayed (rounded) %**, so "90%" is always an A.
- **Grades:** straight US letters, no +/−: A ≥ 90, B ≥ 80, C ≥ 70, D ≥ 60, F < 60.
- **Change arrows** are computed from the displayed numbers so they always match what's on screen.
- **No predictions** (Nov 2026, Lance): the check-in no longer asks for tomorrow's expected scores. Days are compared
  with the **previous check-in** instead ("the day before" when it's the calendar day before, otherwise its date), as a
  general direction, not a size: "Day before: 76.0% → 75.0%" then "▲ Better than the day before" / "▼ Worse than …" /
  "Same as …" (from the shown whole-number %). Expected scores saved before the change stay in storage and the CSV
  export only; nothing shows them.
- **Comparisons are up/down words, not score gaps** (swipe answers have no fine-grained numbers): vs. the day before, the chips say ▲ Up / ▼ Down / Same and factor lines list "Better: …" and "Worse: …" (each factor as a share of its possible points); Highlights say "X is trending up/down from last week" (factor's 7-day average share of possible points vs. the week before, at least 3 points apart); Big Three shows "Mostly Good / Okay / Bad" (≥89% / ≥61% / below of possible points) with ▲ Up / ▼ Down / Steady. Whole-day and pillar % changes (e.g. "▲ 2 vs previous day", 7-/30-day cards) still show numbers.

## 4. Colors (dark background)
- 50% and below: full red (#E0201B)
- 50–70%: red → orange → yellow
- 70–75%: yellow (#FFD60A)
- 75–85%: yellow → green (green starts showing above 75)
- 85% and up: full green (#1FA34A)
Used on rings, grades, graphs, dots and the History calendar (each checked-in day is filled with its overall color).
Pillar tags on to-dos use their own colors so they never read as grades: Physical cyan, Emotional pink, Financial purple.

## 5. Pages (iOS tab bar, Apple Fitness–style dark look)
Tabs, in order: **Summary · Planner · Workout · Food · Budget · History** (Food added as a 5th tab, Nov 2026; Budget as a
6th, Dec 2026). The Check-in tab was removed (check-in starts
from Summary) and Notes moved into Planner.

1. **Summary** — gear icon opens Settings. Top to bottom:
   - A big blue **Start Today's Check-in** button ("Edit Today's Check-in · Checked in today · N%" once saved). It opens
     the swipe cards directly. (Before any data, the Welcome card's button does the same.)
   - Latest day as three nested rings in grade colors (outer Physical, middle Emotional, inner Financial) with overall grade.
   - **[Today/Yesterday] vs. [Yesterday/Day Before/date]**: overall and each pillar as %, ▲ Up / ▼ Down / Same compared
     with the previous check-in, and "Yesterday N%" / "Day before N%" / "Nov 26 N%"; then "Better: …" and "Worse: …"
     listing factors. Hidden until there are two check-ins.
   - Previous 7 days as mini rings (tap to open a day).
   - Needs Attention (expandable; tips).
   - Highlights (streak, biggest improvement, biggest drop).
   - Expandable cards: 7-Day Score, 30-Day Score (graph with trend line, pillar filter), Big Three.
2. **Check-in** (no tab of its own; started from Summary, Planner's day card, or History's Edit / Fill In This Day):
   - Opens straight on the first swipe card. Back on the first card leaves the check-in and returns to the page it was
     started from. (The old review screen with today's to-dos was removed; to-dos are checked off in Planner.)
   - Rate: **swipe cards**, one per factor (15), **one swipe each**: how that factor went on the day being rated
     ("How was it today?"). (The second "Expected tomorrow" swipe was removed, Nov 2026.) On the swipe pages answers are always words; an older typed number uses midpoints between 9 / 7 / 4 (8+ Good, 5.5–7.9 Okay, below 5.5 Bad). Elsewhere, older typed days keep their numbers. The card fills most of the screen, framed by
     big colored bars that show the directions and can be tapped: **green "↑ Good" across the top, yellow "Okay →" down
     the right side, red "↓ Bad" across the bottom**. Swipe up = Good, right = Okay, down = Bad; the card follows the
     finger, outlines in the matching color and flies off; short drags and left swipes snap back. A **‹ Back** button
     (previous answer) sits at the top left next to "1 of 15"; an "N/A" button sits under the bars. The card shows the factor, pillar,
     Focus badge, a **Last 7 days** chart for that factor: three levels (Good / Okay / Bad), one column per day before the
     day being rated with its weekday letter, and a **dot** at that day's answer, colored by it (green Good, yellow Okay,
     red Bad; nothing for missed days or N/A; older typed numbers use 8+ / 5.5+ / below),
     a one-line meaning for each answer (Good · …, Okay · …, Bad · …; each factor has `lo` / `mid` / `hi`
     text), and an **Importance [High ▾]** button: a dropdown to change that factor's importance **for
     that day only**; Settings and other days are unchanged. A one-line box above lists that
     pillar's to-dos (reminder only; to-dos never change scores). Tab bar hidden during the cards; they fit without scrolling or cut-off text on phones from 320 wide (small Androids) up,
     including iPhone 13 and Android sizes. On short screens (under 700 tall) the bars are
     slimmer; on very short screens (under 600 tall, iPhone SE) the 7-day chart is left out. The chart keeps fixed-size text
     and is capped at 340 wide. The pillar to-do reminder above the card is one line.
   - Plan Tomorrow: add to-dos for tomorrow (pillar required).
   - Optional free-text note, then Save Day → results (rings, vs. the previous check-in, Needs Attention, safety message;
     the first ever check-in says "Tomorrow you'll see how it compares").
3. **Planner** — a big **Personal | Work | Notes** switch at the top (Notes = the lists in item 5; Scan and + are hidden there,
   and tapping Notes again returns to the list of sections). Tapping the date opens a **pop-up month calendar** (dots on
   days with to-dos in the current list; Today button); picking a day jumps the list to it. This calendar only picks dates
   and is separate from History.
   - **Personal:** Day / Week views. Blue + opens an add sheet: text, **pillar (required: Physical / Emotional /
     Financial)**, repeat (below), day chips (M–S or "Week" for anytime), week arrows to plan ahead. Each to-do shows a
     colored pillar tag. Day view shows that day's check-in status (view it, or start it).
   - **Work:** one list per day with ‹ › arrows and Back to Today; quick-add box for the shown day; + opens the same add
     sheet without pillars. Done items sink to the bottom. Work to-dos are never part of the check-in or scores.
   - **Repeating to-dos (both lists):** Once / Daily / Weekdays / Weekly (pick one or more days, e.g. "Every Tue" for leg
     day). Each day's copy is checked off separately. A missed repeat just stays not done on its day (it does not carry
     over). × on a repeat asks: skip only that day, or stop repeating (past check marks are kept).
   - **Optional time (both lists):** the add sheet has an optional start time (iPhone time wheel; × clears it). Shown as
     "6:00 AM" on the row; timed to-dos sort first in time order, untimed after. Not offered for anytime-this-week
     to-dos. Repeats and carried-over to-dos keep their time.
   - **Scan (both lists):** the Scan button (next to +) takes or picks a photo of a list. A text reader running on the
     phone (Tesseract, bundled in `vendor/ocr/`, about 7 MB downloaded on the first scan and stored on the phone, then works offline) reads it;
     the photo is never saved or sent anywhere, and there's no AI or cost. Each line becomes a to-do: bullets, checkboxes,
     numbers and headings like "To do" are dropped; days ("today", "tomorrow", weekday names → the next one on or after
     today, "Nov 14", "14th of Jan", "11/14"; month/day with no year more than 60 days past → next year), times ("3pm",
     "6:30 pm", "noon"; a bare "3:30" means 1–6 → PM, 7–11 → AM) and repeats ("daily", "weekdays", "every Tue") are
     picked out. Personal rows get a pillar guessed from keywords (gym, call, pay, …). A review sheet shows every row
     (tick/untick, edit text, day, time, pillar); rows with no date use the day shown in Planner; personal rows without a
     pillar wait for one tap. Best on printed or neat text; messy handwriting and calendar grids read poorly. There is
     no manual paste/typing import (decided).
   - **Carry-over (both lists):** unfinished one-time to-dos from earlier days move to today with "Carried over from
     [date]". Anytime-this-week to-dos stay on their week.
4. **History** — a **Personal | Work** switch, then a monthly calendar: each checked-in day is filled with its overall score
   color; days with no check-in are left blank; today has a blue outline. Under each date, a small count of to-dos **added for that specific
   date** in the chosen list (repeating and anytime-this-week to-dos are left out here): done/total up to today (e.g. 1/2), planned count for future days (e.g. 3). The arrows go back to the
   first day and up to 12 months ahead. Every day can be tapped, past or future: a day with no check-in shows its to-dos,
   an **Add a To-Do** button (opens Planner's add sheet on that day, in the chosen list) and, up to today, Fill In This Day. Tap a day for its full detail: rings, grade and how it compares with the check-in before it on top, then
   tappable sections (Physical, Emotional, Financial with each pillar's %, To-dos with count, and Note). Tap a section to open it (factor scores, importance). The Note starts open; the rest start collapsed each time a day is opened.
   Below those, everything else done that day (Nov 2026), always open: the **other to-do list** (Work to-dos when
   viewing Personal, and vice versa), each **logged workout** ("[Area] workout · ≈ N min · n of 11 done", with each
   exercise checked off, sets × reps and the weight plus ▲/▼/same vs the previous time), and **Notes** changes that day
   ("Added to [section]", "Checked off in [section]"; items carry `added` / `doneOn` dates from Nov 2026, older items have
   none). Then Edit This Day. "Edited on [date]" shows under the date. Every past day can be filled in or edited anytime. (The old Compare page was removed; its
   key numbers live in the Summary card and each day's detail.)
5. **Notes** (inside Planner) — long-term lists in sections (replaced the daily Journal, Nov 2026). Starts with **Gift Ideas, Bucket
   List, General** (groceries live in the Food tab's Grocery List; an empty old Grocery List note is dropped on load,
   one with items is kept); **+ New Section** adds more (a name containing "gift" makes a gift-style section); each
   section can be renamed or deleted (second tap confirms; deletes its items). Inside a section: add items with an
   optional detail; tap the circle to check off; checked items go to a collapsible **Done (n)** area with **Clear**.
   **Gift Ideas** items also have **For** (blank = Me) and an optional **price** ("$35", "28.50"); the list is grouped by
   person (Me first) with "N gifts · N bought · $total"; checking a gift marks it bought (it stays in its group, struck
   through) and "Clear bought gifts" removes them. Items stay until deleted; saved only on the phone.
   (Diet was left out on purpose; Lance can add a Diet list with + New Section.)
6. **Workout** — its own tab (moved out of Notes, Nov 2026; a Workout note section from the preview is removed on load).
   Generates **1-hour workouts focused on mobility and strength** using only Lance's home gym: squat rack with pull-up bar,
   barbell and plates, bench, cable machine, dumbbells, kettlebells, bands and a heavy bag. **No leg machines** (leg
   press, leg curl, leg extension) and **no bike** (Nov 2026); the easy cardio is jump rope, light bag work or jumping jacks. Pick
   **Back, Chest, Legs or Arms/Shoulders**, pick **Finish with: Heavy bag / Short run** (default heavy bag) and tap
   Generate. Each workout has three blocks, in order:
   - **Warm-up & mobility (~10 min):** 5 min easy cardio (jump rope, light bag work or jumping jacks) + 4 dynamic mobility
     drills for that area.
   - **Strength (~35–45 min):** 5 exercises with sets × reps and rest, big lifts first. **Each spot has its own job** so
     every workout covers the whole muscle group with no doubling up (Nov 2026); each job draws from its own pool and ↻
     swaps within it:
     - Back: hinge (deadlift, rack pull, RDL) · vertical pull (pull-ups, chin-ups, kneeling cable pulldown) · heavy row
       (barbell, Pendlay, landmine) · one-arm / cable row (7) · lats + rear delts (straight-arm pulldown, face pulls,
       pullover). 19 exercises.
     - Chest: flat press (3) · incline press (2) · fly (4) · dips / push-up variations (4) · press variation (close-grip,
       squeeze, cable, kettlebell; 5). 18.
     - Legs: squat (back, front, goblet) · hinge (RDL, good mornings, KB sumo deadlift) · single-leg (5) · glutes (hip
       thrust, pull-through, KB swing, single-leg RDL) · calves / inner thigh (calf raises, Copenhagen plank, lateral
       lunge). 18.
     - Arms/Shoulders: overhead press (4) · side delts (2) · rear delts / shoulder health (rear-delt fly, face pulls, halo,
       Turkish get-up) · biceps (5) · triceps (5). 20.
     Big lifts (rest 2–3 min): back hinge, vertical pull, heavy row, flat and incline press, squat, leg hinge, overhead
     press; others 90 s–2 min (Singer et al. 2024: small benefit past 60 s, no clear difference past 90 s). Saved
     workouts from before the regroup are dropped on load.
   - **Finisher (~10 min), separate from strength:** **Heavy bag** 4 × 2 min rounds, 1 min rest, or **Short run** 10 min,
     easy start then steady. Every workout ends with one. (This replaced the cool-down stretches, Nov 2026, at Lance's request.)
   The header shows "≈ N min · n of 11 done". Estimate: strength = 1 min setup + 45 s per set + rest between sets
   (2.5 min big, 1.75 min other); cardio 5, mobility drill 1.25, heavy bag 11, run 10 min. Every generated workout lands
   about 50–65 min. No exercise repeats within a workout. ↻ swaps one exercise (same slot, same block); on the finisher
   it switches heavy bag ↔ run (and remembers the choice); the easy cardio can't be swapped.
   **Editing (Lance, Nov 2026: "add or remove workouts… add it to today's workout but also edit the total list"):**
   - *Today's workout:* the how-to panel (tap the name) has **Remove from today's workout** (not on the last one left).
     **＋ Add exercise** (under the workout) opens a sheet: **Your own** (name + sets × reps, 3 × 10 if blank; goes in
     Strength with a weight box, no ↻, how-to "Your own exercise.") and every list for the workout's area (warm-up
     and the 5 strength parts, or for Cardio day the leg warm-up, main and short cardio) minus what's already in it,
     each with Add. An added exercise goes at the end of its part (before the finisher / cool-down).
   - **Edit exercise list** (under Generate): a sheet with Back | Chest | Legs | Arms | Cardio, showing each part
     (labels like "Hinge (lower back, hamstrings)", "Fly (stretch)") with its exercises, "N in use", **Remove** (struck
     through, **Bring back** to undo) and **＋ Add an exercise** (name, sets × reps, optional how-to; "· yours", Delete).
     New workouts and ↻ only pick from exercises in use (`exPool`). The last exercise in use in a part can't be
     removed ("Keep at least one…"); no duplicate names in a list. Saved as `wx` = { off: { 'group|name': true },
     mine: [{ group, name, scheme, how }] } in `dayscore.v1`.
   **How-to:** tapping an exercise name (marked ⓘ) shows a 1–2 sentence how-to under it; tap again to hide; one open at
   a time. Every exercise has one (standard coaching cues, as in the ACE Exercise Library).
   Exercises can be checked off; the current workout is saved and stays until a new one
   is generated. **Weights:** each strength exercise (not warm-up or the finisher) has a weight box in
   **lb** (one working weight, optional). Typing saves it for today under the exercise's name (one entry per day, kept in
   `lifts` as { name: [{ date, w }] }; shared across areas, e.g. Kettlebell swing). Next time that exercise comes up,
   the box shows last weight as a faint hint plus "Last time: N lb on [date]"; once you type, it adds "▲ Up N lb",
   "▼ Down N lb" or "Same as last time" (vs the latest entry before today). A weight typed on an earlier day is not
   carried into today's box. Clearing the box removes today's entry. Delete All Data clears weights too.
   **Finish Workout** (green) logs it to today in History: the checked-off exercises with weights typed today, minutes
   for those, and "n of 11". Nothing checked → "Check off what you did first". Tapping again ("Update Logged Workout")
   replaces that entry; a newly generated workout the same day is a separate entry. Kept in `wlog` [{ wid, date, area,
   mins, of, items: [{ name, scheme, block, w }] }]; Delete All Data clears it.
   **Add to Today's To-Dos** adds "[Area] workout" as a Physical to-do for today (only once).
   **Lance's week** (Nov 2026): each strength area **once a week** plus **one cardio-only day**. The **This week** line
   under the title counts logged workouts this week (Mon–Sun) from `wlog`: "Back 1 · Chest 0 · Legs 0 · Arms 0 · Cardio 0 ·
   plan: each once a week". (ACSM 2026 says each major muscle group at least 2 days a week; Lance chose once a week per area.)
   **Cardio** is a fifth, full-width choice under the four areas ("Generate Cardio Day"; the Finish-with choice is hidden).
   A cardio day = the same warm-up (easy cardio + 4 leg mobility drills, ~10 min) → **Cardio** block: one main session
   (~26–32 min: Steady run, Tempo run, Run intervals, Hill or stair repeats, Heavy bag rounds, Bag and rope circuit) + one
   short piece (~8–11 min: Jump rope intervals, Kettlebell swing intervals, Shadowboxing, Heavy bag sprints, Burpee
   intervals) → **Cool-down**: Easy walk 5 min. About 50–60 min. ↻ swaps within main or short; the walk is fixed; no weight
   boxes. Each has a how-to. Logs and shows in History as "Cardio day"; Add to Today adds "Cardio day".
   **Sources card** (built-in library; nothing is fetched). Updated Nov 2026 to recent sources only, at Lance's request:
   - ACSM position stand, *Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in
     Healthy Adults: An Overview of Reviews*, Med Sci Sports Exerc 2026;58(4):851–872, doi 10.1249/MSS.0000000000003897
     (first update since 2009): all major muscle groups ≥2 days/week, ~10+ hard sets per muscle per week for size, heavier
     loads for strength, training to failure and machines vs free weights don't consistently matter, progress gradually.
     Plus ACSM's summary page (acsm.org/resistance-training-guidelines-update-2026/). The app: 3–4 sets, big lifts heavier,
     "stop 1–3 reps before you'd fail".
   - Singer et al. 2024, *Give it a rest*, Bayesian meta-analysis of inter-set rest, Front Sports Act Living, PMID 39205815.
   - 2024 stretching meta-analysis, Isokinetics & Exercise Science 32(3), PMC11239752: dynamic stretching before training;
     static holds ≥60 s beforehand may reduce performance. The warm-up is dynamic only.
   - Physical Activity Guidelines for Americans, 2nd ed. (HHS; still current per HHS's page, updated Nov 2025): 75–150 min of
     vigorous aerobic activity a week; the finisher counts toward it.
   - ACE Exercise Library for how each move is done. Exercise picks and how-to tips are standard moves and coaching cues
     (said plainly on the card), plus "not medical advice".
   Facts were gathered by web search of the journal, ACSM, PubMed and HHS listings; the full paper text and the links
   themselves could not be opened from the build session (blocked there), so check the links open on the phone.
   (Replaced: ACSM 2009 and 2011 position stands and the NSCA link.)


7. **Food** (5th tab, Nov 2026). Lance: lunches are **meal prep from the Stealth Health cookbook only**; dinners are
   simple, made the same day. Kicker "Week of [Mon]". Switch: **Prep · Dinners · Grocery List**.
   - **Recipe directory (both Prep and Dinners, Nov 2026):** a **Search recipes** box, then the book's recipes **grouped by
     main meat** (the meat item with the most ounces): ★ Favorites (only if any; open by default), Chicken, Beef, Pork,
     Turkey, Seafood, Meatless, each a tappable header with "N recipes" (closed by default; all open while searching).
     Each row: ☆/★ favorite (kept in `food.fav`, shared by both books), name ⓘ, "p. N · cal, protein · makes N", and Pick /
     Add (or "✓ This week" / "✓ Added", tap to undo). Tap a recipe for its ingredient list, **scaled like the grocery list** ("Amounts for 5 portions (recipe makes 10)" using
     this week's portion count, 5 until one is picked; dinners "Amounts for 1 person (recipe serves 2)"; rounded up to
     what you'd buy; spices and sauces in tsp/Tbsp from the book; unmeasured ones "to taste") and "Cook from the book: [book], p. N". Inside, **Remove from my list** hides a recipe Lance won't use (kept in `food.hidden`; also unpicks it if picked; never suggested); hidden ones wait in a closed **Hidden** group at the bottom with **Bring back to my list**. (The books' instructions are not copied into the app,
     whose code is public; see §10 for the private-file idea.)
   - **Prep:** **one meal prep a week** covers the lunches (Lance, Nov 2026). The chosen card ("This week's meal prep ·
     covers your lunches") shows name, "Stealth Health · p. N · recipe makes N", ✕ (skip this week) and **Make − N
     portions +** (1–14, default 5). Picking another recipe replaces this week's and keeps the portion count. Only each
     recipe's name, page, serves and ingredient amounts are stored. **The book (Nov 2026):** Stealth Health Slow Cooker Cookbook (Tom Walsh, 2026 update),
     the meals on pp. 23–88 **minus the six burritos** (Lance: ignore them; the Honey Chipotle Chicken Burrito *Bowls*
     are kept) = **60 recipes**, each with page, servings, calories and protein per serving (shown in the list). The
     book's separate Proteins section (pp. 90–118) isn't included. Ingredient amounts were read from the PDF by
     `tools/cookbook.py` and turned into shopping units: meat, cheese, pasta and yogurt in oz; rice, milk and broth in
     cups (rice dry); produce, cans, slices and bunches as counts; a few chipotle peppers = one can; herbs = one bunch;
     per-sandwich/per-bowl items × servings; "OR" alternatives left out; spices, sauces and oils keep the book's spoon
     amount (stored in tbsp: tsp ÷ 3, cups × 16, grams-only ÷ 15; "1 tsp each: a, b" gives each one 1 tsp; packets, bay
     leaves and sprigs as counts), salt and pepper included when measured; only "to taste" items have no amount; water
     left out. Amounts in ml are converted to cups (p. 77's "240ml (1 cup) 1% milk" was missed until Dec
     2026). A "splash" or "as needed" of milk (pp. 25, 38, 87) is bought as 2 Tbsp. A "dash" of soy sauce (meal prep p. 83, dinner p. 42) = ½ tsp;
     a "splash" of Worcestershire (dinners pp. 30, 48, 103) = 1 tsp; cornstarch for the p. 94 tenders' dipping station = 5 Tbsp
     (the book's note: about 3 g sticks to each of ~12 tenders, plus extra on the plate). Similar names are merged (e.g. any 0% Greek yogurt or skyr,
     any Parmigiano). (`PREP_BOOK` in app.js; whole-recipe amounts, scaled by portions ÷ serves); the method stays in the book (the app's
     code is public). Until recipes are added the section says they'll appear here. Preview builds (BD_DEMO) add clearly labeled sample recipes so the screens have something to show; the real app has none.
   - **Dinners:** from **The Original Stealth Health Cookbook** (Tom Walsh), sent by Lance (Nov 2026; the 14 dinners
     written for the app were removed earlier). **74 recipes**: sandwiches, wraps, quesadillas, burgers, pizzas and
     flatbreads, pasta and rice dishes, and the real meals from the miscellaneous section (soups, tenders, wings,
     tostadas, chicken salad, loaded fries). Left out: breakfasts, dips, sauces, desserts, oats, the burritos (as for meal
     prep) and the plain honey chipotle chicken (the sandwich's filling). The book is scanned images: nutrition and
     ingredient lists were read from the pages (the app's own text reader plus checking each page) and written into
     `DINNER_BOOK` in shopping units for the whole recipe. Every sauce, oil, vinegar, spice and seasoning the page
     measures has its amount, including sub-recipes like the chimichurri on p. 65 (Lance, Nov 2026: "make sure all
     ingredients are being counted"); only "to taste" / "season with" items have none.
     Egg whites for a dipping station aren't measured in the book ("I don't measure the amount… added to each station"),
     so the app buys ¼ cup per recipe (½ cup for the 24 oz tenders, p. 94) (Lance, Dec 2026: milk and egg whites
     "to taste" didn't make sense). `serves` = dinners it makes (the book's count; for small
     pieces, how many people the batch feeds: 6 tacos → 3, mini pizzas → 1, 12 tenders → 2, 3 tostadas → 1), with
     calories and protein per dinner. Jars (pickles, roasted peppers, pickled jalapeños, pepperoncini) and the corn
     flakes box count once per week on the list; amounts under 1 oz show as 1 oz. Entries can also take a website
     `link`, a star `rating` and `mins`. **Dinners are picked from the list** (Lance, Nov 2026, replacing the
     auto-plan): Cooking for − N people + (1–6), "N of 7 dinners picked", the picked dinners (✕ to remove), then a
     **Goes well with your picks** card (once 1+ is picked): the 5 best other dinners by shared ingredients (+2 per item
     you have, +1.5 per item already on the list from picked dinners or the prep, −1 per new item), each "Shares N: …"
     with Add, then the directory. Up to **7** dinners; at 7 the Add buttons show "7 picked". (`planDinners` remains for
     tests and the preview's sample week.), green "Uses what you have: …" (from remembered I-have-it items), and "Open recipe ›" when there's a link.
   - **My recipes** (Lance, Nov 2026: "in the future I would continue to add other recipes… screenshots or websites
     or a picture"): **＋ Add a recipe** (above the search on Prep and Dinners) opens a sheet: **Read from photo or
     screenshot** (one or several images; read on the phone by the same text reader as Scan; text before an
     "Ingredients" line fills the name, servings, calories and protein; lines after "Instructions/Directions/Method" go
     to the steps box; the ingredient lines become rows), Name, Meal prep (lunch) | Dinner (Lance chooses each time),
     Recipe serves/makes − N + (1–20), calories and protein per serving (optional), Website (optional; the app can't
     open other sites, so for a website Lance pastes the link and copies the ingredient list into Paste ingredients).
   - **Editing every ingredient** (Lance, Dec 2026: "edit the recipes' quantities… so they are all correct"): the
     sheet's **Ingredients** list has one row per ingredient: name, amount (1/2, 1 1/2, ½, 0.5 all work), unit (oz, lb,
     cup, Tbsp, tsp, g, ml, each, clove, slice, can, bunch, packet, box, bag, stalk, sprig, to taste) and aisle (the
     menus' choices are written out in the template: Safari drops template loops inside a select), with ✕
     to delete and **＋ Add ingredient** (a new row's aisle is guessed from its name until Lance picks one). Amounts are
     for the whole recipe. **Paste ingredients** takes a website's list (one per line); **Add N ingredients to the list**
     turns the lines into rows (anything left in the box is added on Save). Rows show stored amounts in friendly units
     (under 1 Tbsp as tsp, whole quarter-cups of spoons as cups) and are saved in shopping units (lb → oz, tsp → ⅓ Tbsp,
     g → oz or Tbsp for pantry, ml → cups or Tbsp for pantry). The same ingredient twice is caught ("listed twice").
     Reading lines (`parseRecipeText`): amounts first ("1 1/2", "½", "2-3" = 3, "112g (4 oz)" uses the bracket), units
     incl. the photo misread "Ib", "1 tsp each: a, b", "Salt and pepper to taste", "Juice of 1 lemon"; each line is
     matched to the cookbooks' item names (last word must match, then most words in common, ignoring words like
     boneless/low-sodium/shredded) so it joins the same grocery line and store pack, and converted to that item's unit
     (cups → oz for cheese ~4 oz, yogurt or cottage cheese 8 oz, greens 1 oz; 3 cups cooked rice = 1 cup dry; green
     onions → 1 bunch). How to make it (optional steps, kept only on the phone).
     **Photo fix-ups** (Lance, Dec 2026: a website screenshot "mostly just said to taste"): before reading, each line is
     cleaned (`cleanRecipeLine`): bullets the reader turns into "¢", "e", "o", "*", "»" or a checkbox "[1" are dropped;
     "Y2"/"V2"/"%" → ½, "Ya"/"V4" → ¼, "1%" → 1½, "1b"/"Ib" → lb, and "34/14/12/13/23 cup|tsp|tbsp" → ¾ ¼ ½ ⅓ ⅔.
     Lines a website wrapped are joined back (`joinRecipeLines`: an unclosed "(", a line starting "(", or a line ending
     in "if/or/and/of/for/with/to/…" or a comma, unless the next line starts with an amount; never onto "Ingredients" or
     "Scale" lines). "Crushed red pepper" / chili flakes = Red pepper flakes. A line that should have an amount but none
     was found is flagged: its row is outlined in orange ("N ingredients need an amount… Leave blank for to taste");
     typing an amount or unit clears it. Ads, prices and the "Scale ½ 1x 2x" bar are ignored, and the name is only
     filled from a real-looking title line (not ads, menus or nutrition lines). Lance's screenshots are kept as tests.
     Second round (Dec 2026, lemonsandzest.com screenshot): checkboxes read as "[J", "[]", "[J]" or "(1 " (when no ")"
     closes it) are dropped; "11%" / "1%" → 1½, "11b" → 1 lb, "¥2" → ½; when 3+ lines start with a bullet or checkbox, a
     following line without one is a wrapped line (lowercase, or after a line ending in a number, comma, "or"/"and");
     "label: 1/3 cup red wine, or 2 Tbsp balsamic…" keeps the first choice; "Scale" lines are skipped; water is never
     listed; notes after a comma ("not recommended…", "thick, not petite", "we like…") are dropped from names; matching
     uses the cleaned name and either side of a book name with "or" ("chuck roast" → Flat-cut brisket or chuck roast);
     "sea salt" → Salt, "corn starch" → Cornstarch; a weight of something the books count ("1 lb baby carrots") keeps
     its own name by weight. Amounts that are surely misread (2+ cups of a spice or sauce, 10+ cups of anything) are
     flagged orange too.
   - Saved in `food.mine` (in `dayscore.v1`) and added to the books at load (`syncMine`); they show in a **My recipes**
     group at the top of the directory (newest first; not in the meat groups), "My recipe" in the sub-line, and work like
     book recipes. Their details show How to make it, **Open recipe website ›** and **Edit recipe** (switching Dinner ↔
     Meal prep unpicks it; **Delete recipe** asks for a second tap).
   - **Cookbook recipes can be edited too** (Dec 2026): every recipe's details have **Edit recipe** (same sheet; no type
     switch or delete). Changes (name, servings, calories, protein, website, steps, ingredients) are saved on the phone
     in `food.edits` = { id: {…} } and replace the book's entry at load (`syncEdits`, which keeps the original); the
     recipe shows "Edited" and its steps. **Reset to the book's amounts** (two taps) removes the change.
   - **Grocery List:** dinners × people ÷ serves + prep × portions ÷ serves, rounded up to what you'd buy (cups to the next
     ¼, whole items/cans etc. up to whole, oz to the nearest oz plus lb at 16 oz+; spoon amounts as tsp under 1 Tbsp (¼ tsp steps under 1 tsp, then ½), Tbsp
     in ½ steps under ¼ cup, then cups; cup amounts under ¼ cup also show in Tbsp; unmeasured "to taste" items "check you
     have"). Spoon, cup and to-taste rows of the same item add up as one line (salt from three recipes is one total).
     Grouped by aisle (Produce, Meat & seafood, Dairy & eggs, Bread & grains, Canned & dry, Frozen, Pantry, headed
     "Pantry: spices, sauces & oils"), A–Z. Pantry items don't count toward "shares ingredients" suggestions.
     **Store packages** (Lance, Nov 2026: cooking for one, "I'm never gonna be able to find 3 ounces of ground beef"):
     items with a usual US package size (`PACKS` in app.js: meat 1 lb packs, bacon 12 slices, cheese 8 oz bags or 6 oz
     wedges, cottage cheese/yogurt 16 oz tubs, eggs by the dozen, milk by the quart, pasta 1 lb boxes, rice 1 lb bags
     (2¼ cups), buns 8-packs, tortillas 10-packs, broth 32 oz cartons, garlic by the head, etc.) show whole packages
     ("1 lb pack", "4 × 1 lb pack") with a line under: "Recipes use 4 oz · 12 oz left over" (leftover rounded down).
     All picked dinners and the prep add up before rounding. Produce counts and pantry spoons are bought as needed.
     A leftover of a quarter pack or more of something that spoils (meat, dairy, produce, bread) is listed at the top
     of **Goes well with your picks** ("Left over from store packs: 12 oz chicken breast, …"), and suggestions rank
     dinners that use it up first (+2 more if the dinner's need fits in what's left, +0.5 if it uses some), shown in
     green as "Uses up leftover chicken breast" (then "Also shares: …"). Tap an
     item to put it in the cart. **I have it** (on anything with an amount) takes it off this list into a **You already have**
     card (Undo puts it back and forgets it) and remembers it with today's date. Next time a plan needs a remembered
     item, it shows first in an orange **Still have these?** card ("You had this on [date] · need N") with **Have it**
     (confirms, refreshes the date) or **Need it** (back on the list, forgotten). Header "N to buy · n in the cart · N
     you have". Remembered items also count as "what you have" for planning dinners (+2 each) and sorting cookbook
     recipes. Changing the prep or dinners clears the cart and the confirmations (so it asks again); changing people or
     portions keeps them. (Replaced a typed "Have" list, Nov 2026, at Lance's request.)
   - Stored in `food` { week, people, dinner: [7 ids] | null, prep: [{ id, portions }] (one), fav: { id: true }, hidden: { id: true }, got: { 'name|unit': true }, have: { name: date },
     haveOk: { name: true } }. Older saves drop plans that point to the removed written-in-app meals.
   - **Sources card:** the Stealth Health cookbook for prep; dinners from the sources Lance chooses (each shows its
     source); the Dietary Guidelines for Americans, 2025–2030 (USDA/HHS, Jan 2026; realfood.gov) as general healthy-eating
     guidance; "not medical advice". Food is not logged to History.
8. **Budget** (6th tab, Dec 2026). Lance: "a budget tool so I can easily see when my fixed costs are coming for my
   personal budget". His choices: its own tab; each bill has name, amount, due date + repeat, **category** and an
   **autopay** tag (no paid checkbox); **paydays too**, to see what's left after bills; reminders **only on the Budget
   screen** (not in Summary or to-dos).
   - Header "[Month Year]" / Budget with a ＋ (add a bill). Empty state explains it, with Add a Bill / Add a Payday.
   - **This month** card: income, bills (full amounts), roommates pay back and left (red "−" if short) for the calendar month; "$X in bills still to
     come this month (N)" (from today on); "＋ Add your paydays to see what's left" when there's no income.
   - **Upcoming | Paychecks | All:**
     - *Upcoming:* the next 45 days by date ("Thu, Dec 12 in 9 days"; Today / Tomorrow), paydays in green (+$),
       bills with "Category · Autopay"; a day with 2+ bills shows "$X due". Tap any row to edit.
     - *Paychecks:* each payday from the current one through ~60 days ahead, with the bills due from that payday until
       the day before the next one, "Bills $X" and "Left $Y" (red "Short" if negative); the current one is marked Now.
       Several income sources on the same day add together. Needs at least one payday (else a prompt).
     - *All:* "Average month" (income, fixed costs, left for everything else; every 2 weeks ×26/12, weekly ×52/12,
       twice a month ×2, yearly ÷12), bills grouped by category (Housing, Utilities, Phone & internet, Insurance,
       Transportation, Debt, Subscriptions, Health, Savings, Other) with $/mo and each bill's schedule ("Monthly on the
       12th · Autopay"), then Paydays, ＋ Add a payday and ＋ Add a bill.
   - **Add / edit sheet:** Bill | Payday (when adding), Name, Amount ($; "$1,500" works), Repeats (Monthly, Twice a month,
     Every 2 weeks, Weekly, Yearly), then Day of the month (1–31) / Second day / Month, or for weekly and every 2 weeks
     "A due date (any one)" / "A payday (any one)" (a date picker; the schedule runs both ways from it). Bills also get
     Category and an Autopay switch. Save, Cancel, Delete (two taps). A day past the end of a month (29th–31st) falls
     on the month's last day. Amounts show with commas ($1,500, $11.99).
   - **Roommates** (Lance, Dec 2026: "I pay for all the bills… my roommates pay me back… I need to have the full
     amount in the bank"): a bill can have "Roommates pay back ($, optional)": the total they Venmo him (no per-person
     tracking, nothing to check off, by his choice). He still needs the full bill on the due date; the payback shows as
     money in ("Roommates pay back · Rent", green) **N days after** the due date (All → "Roommates usually pay back":
     same day, 1–7, 10 or 14 days after; default 3). This month, Paychecks ("+$X from roommates") and Average month count it.
   - **In the bank now** (top of Upcoming): Lance types his checking balance and taps Update (saved with today's date).
     The app runs the balance forward from that day through every bill (full amount), payday and payback: each day in
     Upcoming shows "Bank $X" (red if below $0), and a line says "Lowest coming up: $X on [day]" or, if it would go
     negative, "Heads up: you'd be $X short on [day]. Move money in before then." (overdraft check).
   - **Credit card / variable costs** (Lance: "I really just pay for things on my credit card so I want to just input
     what I owe for the coming month"; spending targets were dropped): a bill can be "Amount changes each month (like a
     credit card bill)". The amount box then reads "Amount due for [Month]" and is saved for that month (`amts` =
     { 'YYYY-MM': amount }). **It can be left blank** (Lance: "you don't need to know the amount right away… my power bill
     will be unknown but I still pay on the same day every month"): a month without an amount still shows on its due
     date as "$ ?" with orange "Amount not known yet · tap to fill in" (no guess from last month), isn't counted in
     totals, the balance or paybacks until filled in, and is named under This month ("Not counted until you fill in the
     amount: Power (Dec 22)"); the low-balance line adds "Bills without an amount yet aren't counted", and a paycheck
     shows "Bills $X + N not filled in". Tapping the row edits that month. All shows "last $X" or "varies".
     "Credit card" is a category.
   - **Paybacks as a share:** "Roommates pay back" takes dollars ("1000") or a share ("2/3", "67%"), for bills that
     change (`backShare`); a share is worked out from each month's amount once it's filled in. Never more than the bill.
   - Stored as `budget` = { items: [{ id, kind: 'bill' | 'income', name, amt, rep, day, day2, month, start, cat, auto,
     back, backShare, varies, amts }], nextId, backDays, bal, balDate } in `dayscore.v1`; only worked out while the Budget tab is
     open. Not logged to History.

## 6. Advice / tips
- **Needs Attention lists only factors swiped Bad** (days typed before the swipe check-in: factors below 7.0). Pillar and overall percentages no longer add lines. The Summary card reads "N factors rated Bad on [date]" or "Nothing rated Bad".
- **Only with internet.** Offline: "Connect to the internet to see tips."
- **Never run out:** ↻ New tip always shows another tip. Each factor's tips go in order the first time through, then
  start a new shuffled round; the same tip never shows twice in a row. (Older saves pick up after the tips already seen.)
- Each tip shows the advice, author + book/show, and "Open source ›".
- Sources: **Physical** — Andrew Huberman (Huberman Lab), Matthew Walker (Why We Sleep), Peter Attia (Outlive), Michael
  Pollan (Food Rules), Mayo Clinic (hydration guidance). **Emotional** — David Burns (Feeling Good), Kristin Neff (Self-Compassion), Emily & Amelia Nagoski (Burnout), Kelly McGonigal (The Upside of Stress), Robert Waldinger & Marc Schulz (The Good Life), Viktor Frankl (Man's Search for Meaning), Alex Soojung-Kim Pang (Rest), Cal Newport (Digital Minimalism), Martin Seligman (Flourish). **Financial** — Morgan Housel (The Psychology of Money), Ramit Sethi (I Will Teach You to Be Rich), JL Collins (The Simple Path to Wealth), Dave Ramsey (The Total Money Makeover), Vicki Robin & Joe Dominguez (Your Money or Your Life), Cal Newport (Deep Work).
- Current build: 150 built-in tips (10 per factor) written in plain words from each source's main ideas. Live pulling from the sources needs a small server (future).
- **Safety net (always offline):** if the Emotional pillar or any emotional factor is below 50%, show a gentle message to reach out to someone and the 988 crisis line.

## 7. Settings & setup
- First launch runs a 5-step setup: **Welcome to Better Days** (one-line pitch + a short tour of Check-in, Summary, Planner,
  History, Notes) → Pillar weights → Importance (High / Med / Low) → This week's Focus (one per pillar; no Sunday promise
  until that prompt exists) → **You're Set** (how to start tonight, the green ↑ Good / yellow → Okay / red ↓ Bad swipe
  guide, and three tips: Back button, one swipe per card, export a backup). "Run Setup Again" in Settings.
- Settings: pillar weights (must total 100), Focus (one per pillar), factor names + importance, tip sources, change history, Export CSV (share sheet), Delete All Data (tap twice; also clears to-dos and journal), About.
- No reminders or alarms anywhere in the app (removed by decision; see §9).

## 8. Data & platform
- Works offline. All data saved only on the phone (browser storage). No accounts, no cloud, no passcode.
- **Updates:** when online, opening the app loads the newest version from GitHub (only checked, not re-downloaded, if
  unchanged; falls back to the saved copy if offline or GitHub takes over 4 seconds). The app checks for a new version
  each time it comes back on screen and reloads itself once when one takes over. Settings → About shows "Version [build
  date] · [code]" so you can tell which version is running.
- The text reader for Scan and Add a recipe is saved once in its own offline store that app updates keep, so it is
  never downloaded again after the first use (Nov 2026 cleanup; before, it re-downloaded in the background on each use).
- Days follow the calendar (midnight to midnight). Missed days are left out of all averages and graphs.
- CSV export: one row per day with overall/pillar %, every factor's score, importance and expected score (empty from Nov 2026; kept for older days), note, edited date, journal text (past daily-journal entries are still saved and exported, though the Journal tab is gone). Deleting the home-screen app deletes its data, so export now and then.
- Installed via Safari → Share → Add to Home Screen (iPhone) or Chrome → ⋮ → Add to Home screen / Install app (Android). Tested at
  Android phone sizes in Chrome's engine (no real Android device yet); the phone's own back button may close the app,
  so every screen with somewhere to go back to has an on-screen Back / Cancel / ✕. Anyone with the link can install it; each person's data is separate.

## 9. Decisions explicitly rejected
- Per-factor goals (scores stay out of 100; color scale was adjusted instead).
- Nightly "gut check" rating.
- Per-factor notes (one note per day only).
- iCloud sync, passcode / Face ID, CSV import.
- Reminders / alarms of any kind (setup step and Settings section removed).
- Compare page (replaced by the Summary comparison card).
- Predicting tomorrow / expected vs. actual (removed Nov 2026; replaced by comparing with the previous check-in).
- Paste-a-list import (Lance wants Scan only).
- Daily Journal tab (replaced by Notes; old entries kept in storage and the CSV export only).

## 10. Ideas / next steps
- Sunday-night Focus prompt and weekly review (decided, not built yet).
- Send Feedback button for beta testers.
- Live tip feeds (needs a small server).
- **HubSpot tasks in the Work list** — tabled; plan ready in `docs/future-integrations.md`.
- **Automatic calendar sync** (Apple / Google Calendar) — tabled; plan ready in `docs/future-integrations.md`.
- **AI photo reading** (better handwriting and calendar grids than the on-phone Scan) — tabled until the middleman
  server exists; plan ready in `docs/future-integrations.md`. Would plug into the same Scan review sheet.
- Native iOS app (Swift) for real reminders and App Store distribution (needs a Mac; $99/yr Apple Developer Program for TestFlight/App Store).
- Smaller-screen polish (iPhone SE needs a short scroll on check-in pages).
