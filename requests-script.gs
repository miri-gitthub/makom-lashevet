// Backend of the site "מקום לשבת". Deployed as a web app (run as: me, access: anyone).
// doPost saves what the site sends: a private request, or a public notice for the weekly board.
//   or a listing (a host, a group, an initiative) that goes on the site at once, for the coming Shabbat only.
// doGet returns the board notices for the coming Shabbat and the published listings.
var REQUESTS = '1lJi43gWDIeQgcV1P_2pZUfY-N3QKZTwqcH3EaMmYteI'; // private: only the owner reads it
var BOARD = '1kzvBrnAADAuupbw-cF6-Up_maKjOKbKr4sOuUYULMb0';    // shown on the site, phone included

// cut very long text, and stop a value from running as a spreadsheet formula
function clean(v) { v = String(v == null ? '' : v).slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
// the time in Israel as plain text, so it does not depend on the timezone of the script project or of the sheet
function now() { return "'" + Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm'); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// date of the coming Saturday in Israel, as yyyy-MM-dd; from Saturday 21:00 it is the next one (the clock is moved 3 hours ahead)
function comingShabbat() {
  var d = new Date(Utilities.formatDate(new Date(Date.now() + 3 * 3600e3), 'Asia/Jerusalem', 'yyyy-MM-dd') + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + (6 - d.getUTCDay()));
  return d.toISOString().slice(0, 10);
}

// published listings live in a second tab of the board file; the script makes the tab on first use
var LIST_CATS = ['groups', 'nature', 'homes', 'orgs', 'help', 'special', 'insta'];
function listings() {
  var ss = SpreadsheetApp.openById(BOARD), sh = ss.getSheetByName('פרסומים');
  if (!sh) { sh = ss.insertSheet('פרסומים', ss.getSheets().length); sh.appendRow(['תאריך', 'סוג', 'שם', 'תיאור', 'אזור', 'קישור', 'טלפון', 'להסתיר', 'שבת']); }
  return sh;
}

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.website) return out({ok: true}); // hidden field that only bots fill in
  var me = Session.getEffectiveUser().getEmail();

  // a person deletes their own notice: the key is kept in their browser and is never sent back to anyone else
  if (d.kind === 'boardDelete') {
    var key = clean(d.key), bs = SpreadsheetApp.openById(BOARD).getSheets()[0], week = comingShabbat();
    if (key.length < 16) return out({ok: false});
    bs.getDataRange().getDisplayValues().forEach(function (r, i) { if (r[1] === week && r[11] === key) bs.getRange(i + 1, 10).setValue('x'); });
    return out({ok: true});
  }

  if (d.kind === 'board') {
    var phone = String(d.phone || '').replace(/[^\d+]/g, '');
    if (!clean(d.name) || !/^\+?\d{9,13}$/.test(phone)) return out({ok: false});
    // the site sends the gender at the start of kids ("אישה · עם ילדים"); it gets its own column, last, so older rows stay valid
    var k = clean(d.kids).slice(0, 20).split(' · '), gender = /^(אישה|גבר)$/.test(k[0]) ? k.shift() : '';
    // the leading ' keeps the date and the phone as plain text, so the 0 at the start of a phone survives
    var b = [now(), "'" + comingShabbat(), clean(d.name).slice(0, 40), "'" + phone, clean(d.area).slice(0, 40),
      clean(d.group).slice(0, 60) /* the site sends "group · sector · age · status" here */, clean(d.want).slice(0, 120), k.join(' · '), clean(d.text).slice(0, 300), '', gender, clean(d.key).slice(0, 40)]; // last: the browser's own key, so only that browser can delete the notice
    // one notice per phone per Shabbat: a second one replaces the first, so nobody shows twice
    var sh = SpreadsheetApp.openById(BOARD).getSheets()[0], local = function (t) { return String(t).replace(/^\+?972/, '0'); };
    var at = sh.getDataRange().getDisplayValues().findIndex(function (r) { return r[1] === comingShabbat() && local(r[3]) === local(phone); });
    if (at > 0) sh.getRange(at + 1, 1, 1, b.length).setValues([b]); else sh.appendRow(b);
    MailApp.sendEmail(me, 'הודעה חדשה בלוח ההתארגנויות: ' + b[2],
      ['שם: ' + b[2], 'טלפון: ' + phone, 'אזור: ' + b[4], 'קבוצה: ' + b[5], 'מה רוצים: ' + b[6], 'אני: ' + gender, 'ילדים: ' + b[7], 'פרטים: ' + b[8],
        '', 'ההודעה כבר מופיעה באתר. כדי להסתיר אותה כתבי x בעמודה "להסתיר" בגיליון ההתארגנויות.'].join('\n'));
    return out({ok: true});
  }

  if (d.kind === 'listing') {
    var host = d.cat === 'homes' || d.cat === 'special'; // a host is reached by phone, so the phone is shown; for the rest it stays in the sheet
    var tel = String(d.phone || '').replace(/[^\d+]/g, '');
    var link = /^https:\/\/[^\s"<>]+$/.test(d.link || '') ? String(d.link).slice(0, 300) : ''; // only https links are published
    if (LIST_CATS.indexOf(d.cat) < 0 || !clean(d.title) || (host && !/^\+?\d{9,13}$/.test(tel))) return out({ok: false});
    var l = [now(), d.cat, clean(d.title).slice(0, 60), clean(d.desc).slice(0, 400), clean(d.area).slice(0, 40), link,
      "'" + (host ? tel : String(d.phone || '').slice(0, 60)), '', "'" + comingShabbat()]; // last column: the Shabbat it is shown for, as on the board
    listings().appendRow(l);
    MailApp.sendEmail(me, 'פרסום חדש באתר מקום לשבת: ' + l[2],
      ['סוג: ' + l[1], 'שם: ' + l[2], 'תיאור: ' + l[3], 'אזור: ' + l[4], 'קישור: ' + link, 'טלפון: ' + l[6].slice(1),
        '', 'זה כבר מופיע באתר, עד מוצאי שבת ' + comingShabbat() + '. כדי להסתיר כתבי x בעמודה "להסתיר" בלשונית "פרסומים" בגיליון ההתארגנויות.'].join('\n'));
    return out({ok: true, published: true});
  }

  var row = [now(), clean(d.subject), clean(d.name), clean(d.contact), clean(d.area), clean(d.fits), clean(d.text)];
  if (!row[1] || !row[3]) return out({ok: false});
  SpreadsheetApp.openById(REQUESTS).getSheets()[0].appendRow(row);
  MailApp.sendEmail(me, 'פנייה חדשה במקום לשבת: ' + row[1],
    ['נושא: ' + row[1], 'שם: ' + row[2], 'לחזור אל: ' + row[3], 'אזור: ' + row[4], 'התאמות: ' + row[5], 'פרטים: ' + row[6]].join('\n'));
  return out({ok: true});
}

function doGet(e) {
  var key = e && e.parameter && e.parameter.key || '';
  var shabbat = comingShabbat();
  var rows = SpreadsheetApp.openById(BOARD).getSheets()[0].getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return r[1] === shabbat && r[2] && !String(r[9]).trim(); })
    .map(function (r) { return {name: r[2], phone: r[3], area: r[4], group: r[5], want: r[6], kids: r[7], text: r[8], gender: r[10] || '', mine: key.length >= 16 && r[11] === key}; });
  var list = listings().getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return r[2] && !String(r[7]).trim() && r[8] === shabbat; })
    .map(function (r) { var host = r[1] === 'homes' || r[1] === 'special';
      return {cat: r[1], title: r[2], desc: r[3], area: r[4], link: r[5], phone: host ? r[6] : ''}; });
  return out({ok: true, shabbat: shabbat, rows: rows, listings: list});
}
