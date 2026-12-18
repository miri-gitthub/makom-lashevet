# מקום לשבת

A single-page Hebrew (RTL) directory of every way single-parent families of every status (divorced, separated, widowed, single by choice) in Israel can host or be hosted on Shabbat and holidays. Part of the "סולו ביחד" brand. Owner and only admin: Mimi.

Live site: https://miri-gitthub.github.io/makom-lashevet/

## How it is put together

| Part | Where | Notes |
|---|---|---|
| The site | `index.html`, `hero.mp4`, `hero.webp` | Plain HTML, CSS and JS in one file. No build step. |
| Hosting | GitHub Pages, served from the `gh-pages` branch | Every change must be pushed to both branches: `git push origin main main:gh-pages` |
| Backend | `requests-script.gs`, a Google Apps Script web app | The copy here is the source. Mimi pastes it into her Apps Script project and deploys it. Its address is `SAVE_URL` in `index.html`. |
| Listings | Google Sheet "מקום לשבת - מאגר" | Columns: סוג, שם, תיאור, אזור, מתי, קישור, טקסט הכפתור, להסיר אחרי. The site tries to read it; until it is shared as "anyone with the link: viewer" the site shows the `BASE` array in `index.html`, so keep the two in step. |
| Private requests | Google Sheet "מקום לשבת - פניות" | Written by the script. Private. Each row also emails Mimi. |
| Weekly board | Google Sheet "מקום לשבת - התארגנויות" | Written and read by the script. Shown on the site with name and phone. |

## Rules that were decided with Mimi

- Changed on 2026-12-17 at Mimi's request: the forms "רוצים לארח", "להוסיף מיזם או קבוצה" and "לארח משפחה עם ילד מיוחד" publish at once, unreviewed, marked "לא נבדק". Hosts show name and phone after a consent tick. They are stored in the tab "פרסומים" of the board spreadsheet (the script creates it); `x` in "להסתיר" hides a row. The other forms stay private requests.
- Changed again on 2026-12-17 at Mimi's request: all three special-needs forms publish at once, also "להתארח עם ילד מיוחד" and "שבת יחד עם משפחות מיוחדות" (name and phone, after the consent tick). The site puts a sentence at the start of the description ("מחפשים אירוח עם ילד מיוחד" and so on) and shows it as a purple badge. No script change was needed.
- Changed a third time on 2026-12-17 at Mimi's request (this replaces the listing/lead-badge part of the two rules above): the three special-needs forms post to the weekly board, not to the "למשפחות מיוחדות" directory. "להתארח/לארח עם ילד מיוחד" post as להתארח / לארח plus the marker "עם ילד מיוחד"; the third posts as its own board choice "שבת יחד לילדים מיוחדים". Both are in `WANTS`, so they are also form options and filters. Any want containing "מיוחד" gets the solid purple badge and a purple card frame. The board section sits above the general directory, because it is the dynamic part.
- Changed a fourth time on 2026-12-17 at Mimi's request: the separate special-needs section and its three forms are gone. One button "להוסיף עם ילד מיוחד" sits beside "להוסיף את עצמי" at the top of the board and opens the same board form with "עם ילד מיוחד" ticked (another choice is still required). The form asks what the child needs, never a diagnosis. Board notices show as tight table-like rows, and the board filters are one sideways-scrolling row.
- One board notice per phone per Shabbat: the script replaces an earlier notice from the same phone (0… and +972… count as the same). Deployed and checked live on 2026-12-17.
- A person can delete their own board notice: the browser keeps a random key (`localStorage` `mls-key`), sends it with the notice (board sheet column L) and gets `mine:true` back only for its own rows; "מחיקת ההודעה שלי" writes x in "להסתיר". Works only from the browser that posted. Deployed and checked live on 2026-12-17.
- Layout decided with Mimi on 2026-12-17: the Shabbat date sits in the board title ("מתארגנים ביחד לשבת הקרובה, 18 עד 19 בדצמבר"); the board filters wrap (a sideways-scrolling row was not understood on a phone); the directory ("איפה מתארחים") is a tight striped table, descriptions clamp to two lines and open on tap; the hero is short so the board shows on the first screen.
- Mimi likes the playful motion (icons that turn and chips that lift on hover, icons that pop in). Keep it; a design pass on 2026-12-17 removed it and she asked for it back.
- Every form asks for a full name (Mimi, 2026-12-18: several people can share a first name). The check: at least two words of two letters or more with a space between them. Required on the board and for hosts; in the other forms it is checked only when a name was typed.
- A listing with `top:true` is shown first in its category and highlighted. Mimi asked for this for סולו ביחד (her own group for single parents of special-needs children), which appears in both `help` and `special`.
- Category `fun` (בילויים בשבת): Facebook groups about Saturday trips and outings, not necessarily Shabbat-observant. Mimi asked for it (2026-12-17) and may hide it later: remove the `fun` key from `CATS` in `index.html` and its rows drop out. It is not offered in the publish form and the script does not accept it. Mimi rejected general special-needs leisure groups: not about Shabbat.
- Board notices carry a sector (חרדי, דתי לאומי, מסורתי, חילוני), required in the form and a filter on the board, so people find others like them (Mimi, 2026-12-17). An age range (20 עד 30, 30 עד 40, 40 עד 50, 50 ומעלה) works the same way. Both are sent inside the group field ("נשים · חרדי · 30 עד 40", sheet column "קבוצה") and the site splits them; the script keeps 60 characters of that field (with the older deployment, 20, the age is cut off). A status (רווק/ה or גרוש/ה, one only, required; Mimi chose these two and this wording) rides there too, fourth. Form order (Mimi): name and phone on one row, then age, status, sector, then the rest. The form is deliberately compact: every choice is a small chip, not a list row. Status is also a board dropdown filter. Sector, age and area are three dropdowns under the board filters. Older notices without them show only under "כל המגזרים" / "כל הגילאים".
- The board has a third choice, "להתארגן ביחד", next to "לארח" and "להתארח". Each choice has its own colour and icon (`WANTS` in `index.html`) and the board can be filtered by it.
- Paid places are allowed in the list since 2026-12-17, but only marked: a description that starts with "בתשלום." is shown with the orange badge "✱ בתשלום". This works the same in `BASE`, in the listings sheet and in the forms.
- Changed on 2026-12-17 at Mimi's request: what people publish through the forms is for the coming Shabbat only, like the board. The script writes the date of that Shabbat in the last column "שבת" of the tab "פרסומים" and returns only rows of the coming Shabbat (a notice sent from Sunday to Friday belongs to that week's Shabbat). Mimi can keep a row longer by changing that date. The permanent directory (`BASE` and the listings sheet) does not expire.
- A host that Mimi lists herself (the listings sheet or `BASE`) shows no phone or address; contact goes through Mimi ("לפנייה דרך מימי"). A host who fills the form shows their own phone.
- A child without a parent is hosted only through supervised professional bodies.
- Special-needs search is by need (quiet house, fenced yard and so on), never by diagnosis.
- The weekly board ("מתארגנים לשבת") is the one exception to the phone rule: notices publish at once, with first name and phone, after the person ticks a consent box, and disappear after that Shabbat. Mimi hides a notice by writing `x` in the "להסתיר" column.
- Two WhatsApp groups are Mimi's private ones and must never be listed: "השוות שבתות יחד" and "נושא שבועי שבתות".
- Reply to Mimi in Hebrew, feminine. She works from her phone.

## Design

Light warm theme, Fredoka headings, Rubik text. Every section and filter button has its own colour and icon (`.c-groups`, `.c-nature`, `.c-homes`, `.c-orgs`, `.c-help` (עזרה ותמיכה: general help, not hosting), `.c-special`, `.c-insta`). The hero is a looping sunset video with two flickering candle glows on top. Mimi wants colour, icons and visible motion; she rejected a neutral, generic look.

## After changing the script

Mimi opens her project at script.google.com, replaces the code with `requests-script.gs`, then Deploy, Manage deployments, the pencil, Version: New version, Deploy. That keeps the same address. A brand-new deployment gets a new address, which then has to replace `SAVE_URL`.

## Open items

State on 2026-12-17:

- Done on 2026-12-17 (second time): Mimi made another new deployment, so `SAVE_URL` was replaced again. Tested: a listing in the category `help` is accepted and gets the Shabbat date in the column "שבת". Two older deployments still run old code and can be archived. Not tested: that a listing disappears after its Shabbat.
- Done on 2026-12-17: Mimi deployed the current script as a new deployment, so `SAVE_URL` was replaced. Tested against it: a listing publishes and shows under בתים פתוחים, `x` hides it, the board gender lands in its own column, the time is Israel time, and the emails for board notices and for listings arrive. The old deployment still runs the old code and can be archived.
- Not seen yet: the email of a private request.
- Done on 2026-12-17: all test rows were deleted from the requests sheet, the board sheet and the tab "פרסומים", at Mimi's request.
- Mimi's WhatsApp on the site: 058-4475040. Hebrew guide for her with all the links: Google Doc "מקום לשבת - מדריך ניהול וכל הקישורים".
- The artifact preview inside Claude is out of date. Do not republish it without Mimi asking.

- Share the listings sheet as "anyone with the link: viewer" so edits in the sheet reach the site.
- The terms text in the footer was not reviewed by a lawyer.
- The preview copy inside Claude (an artifact) cannot save forms or load the board; only the live site can.
