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
- A host that Mimi lists herself (the listings sheet or `BASE`) shows no phone or address; contact goes through Mimi ("לפנייה דרך מימי"). A host who fills the form shows their own phone.
- A child without a parent is hosted only through supervised professional bodies.
- Special-needs search is by need (quiet house, fenced yard and so on), never by diagnosis.
- The weekly board ("מתארגנים לשבת") is the one exception to the phone rule: notices publish at once, with first name and phone, after the person ticks a consent box, and disappear after that Shabbat. Mimi hides a notice by writing `x` in the "להסתיר" column.
- Two WhatsApp groups are Mimi's private ones and must never be listed: "השוות שבתות יחד" and "נושא שבועי שבתות".
- Reply to Mimi in Hebrew, feminine. She works from her phone.

## Design

Light warm theme, Fredoka headings, Rubik text. Every section and filter button has its own colour and icon (`.c-groups`, `.c-nature`, `.c-homes`, `.c-orgs`, `.c-special`, `.c-insta`). The hero is a looping sunset video with two flickering candle glows on top. Mimi wants colour, icons and visible motion; she rejected a neutral, generic look.

## After changing the script

Mimi opens her project at script.google.com, replaces the code with `requests-script.gs`, then Deploy, Manage deployments, the pencil, Version: New version, Deploy. That keeps the same address. A brand-new deployment gets a new address, which then has to replace `SAVE_URL`.

## Open items

State on 2026-12-17:

- **Waiting on Mimi: paste the current `requests-script.gs` and deploy a new version.** The site already sends listings; until the new script is deployed the three publishing forms are saved as private requests only. After she confirms, test on the live site: fill "רוצים לארח", see the row under בתים פתוחים, then write `x` in "להסתיר" (tab "פרסומים") to hide the test row. Easy copy source for her phone: https://raw.githubusercontent.com/miri-gitthub/makom-lashevet/main/requests-script.gs
- The script waiting to be deployed also holds two more changes: the time is written as Israel time in plain text (it was 10 hours off), and the board gender gets its own last column "אני (אישה/גבר)" (the site still sends it inside kids; the script splits it). After the deploy, check both on a new board notice.
- Checked on 2026-12-17: the board notification emails arrive in Mimi's Gmail. The emails of private requests and of listings were not seen yet.
- Test rows are still in the requests sheet (3 rows) and the board sheet (3 rows, two of them visible on the site until Shabbat 2026-12-19, with Mimi's phone). Delete only after Mimi says so.
- Mimi's WhatsApp on the site: 058-4475040. Hebrew guide for her with all the links: Google Doc "מקום לשבת - מדריך ניהול וכל הקישורים".
- The artifact preview inside Claude is out of date. Do not republish it without Mimi asking.

- Share the listings sheet as "anyone with the link: viewer" so edits in the sheet reach the site.
- The terms text in the footer was not reviewed by a lawyer.
- The preview copy inside Claude (an artifact) cannot save forms or load the board; only the live site can.
