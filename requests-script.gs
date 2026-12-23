// Backend of the site "מקום לשבת". Deployed as a web app (run as: me, access: anyone).
// doPost saves what the site sends: a private request, or a public notice for the weekly board.
//   or a listing (a host, a group, an initiative) that goes on the site at once, for the coming Shabbat only.
// doGet returns the board notices from today on, each with the Shabbat or holiday it is for, and the published listings.
var REQUESTS = '1lJi43gWDIeQgcV1P_2pZUfY-N3QKZTwqcH3EaMmYteI'; // private: only the owner reads it
var BOARD = '1kzvBrnAADAuupbw-cF6-Up_maKjOKbKr4sOuUYULMb0';    // shown on the site, phone included

// cut very long text, and stop a value from running as a spreadsheet formula
function clean(v) { v = String(v == null ? '' : v).slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
// the time in Israel as plain text, so it does not depend on the timezone of the script project or of the sheet
function now() { return "'" + Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd/MM/yyyy HH:mm'); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// today in Israel as yyyy-MM-dd, with the clock moved 3 hours ahead: a Shabbat or a holiday counts as today until 21:00 of its own day
function today() { return Utilities.formatDate(new Date(Date.now() + 3 * 3600e3), 'Asia/Jerusalem', 'yyyy-MM-dd'); }
// date of the coming Saturday in Israel; from Saturday 21:00 it is the next one
function comingShabbat() {
  var d = new Date(today() + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + (6 - d.getUTCDay()));
  return d.toISOString().slice(0, 10);
}

// the date a notice is for: the one the site sent, if it is a real date from today to 70 days ahead; otherwise the coming Shabbat
function boardDate(v) {
  v = String(v || ''); var max = new Date(Date.now() + 70 * 864e5).toISOString().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= today() && v <= max ? v : comingShabbat();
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
  // boardClose marks the notice as closed ("do not call any more") or opens it again; it stays on the board, greyed and without the phone
  if (d.kind === 'boardDelete' || d.kind === 'boardClose') {
    var key = clean(d.key), bs = SpreadsheetApp.openById(BOARD).getSheets()[0], week = boardDate(d.date);
    if (key.length < 16) return out({ok: false});
    bs.getDataRange().getDisplayValues().forEach(function (r, i) { if (r[1] === week && r[11] === key) {
      if (d.kind === 'boardDelete') bs.getRange(i + 1, 10).setValue('x'); else bs.getRange(i + 1, 13).setValue(d.closed ? 'x' : ''); } });
    return out({ok: true});
  }

  if (d.kind === 'board') {
    var phone = String(d.phone || '').replace(/[^\d+]/g, '');
    if (!clean(d.name) || !/^\+?\d{9,13}$/.test(phone)) return out({ok: false});
    // the site sends the gender at the start of kids ("אישה · עם ילדים"); it gets its own column, last, so older rows stay valid
    var k = clean(d.kids).slice(0, 20).split(' · '), gender = /^(אישה|גבר)$/.test(k[0]) ? k.shift() : '';
    // the leading ' keeps the date and the phone as plain text, so the 0 at the start of a phone survives
    var wk = boardDate(d.date);
    var b = [now(), "'" + wk, clean(d.name).slice(0, 40), "'" + phone, clean(d.area).slice(0, 40),
      clean(d.group).slice(0, 60) /* the site sends "group · sector · age · status" here */, clean(d.want).slice(0, 250), k.join(' · '), clean(d.text).slice(0, 300), '', gender, clean(d.key).slice(0, 40), '', clean(d.prefs).slice(0, 150)]; // the browser's own key, so only that browser can delete or close the notice; then x when it is closed; last: whom the person is ready to meet, as the site sends it
    // one notice per phone per date: a second one replaces the first, so nobody shows twice
    var sh = SpreadsheetApp.openById(BOARD).getSheets()[0], local = function (t) { return String(t).replace(/^\+?972/, '0'); };
    var at = sh.getDataRange().getDisplayValues().findIndex(function (r) { return r[1] === wk && local(r[3]) === local(phone); });
    if (at > 0) sh.getRange(at + 1, 1, 1, b.length).setValues([b]); else sh.appendRow(b);
    MailApp.sendEmail(me, 'הודעה חדשה בלוח ההתארגנויות: ' + b[2],
      ['לתאריך: ' + wk, 'שם: ' + b[2], 'טלפון: ' + phone, 'אזור: ' + b[4], 'קבוצה: ' + b[5], 'מה רוצים: ' + b[6], 'אני: ' + gender, 'ילדים: ' + b[7], 'פרטים: ' + b[8],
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
  var shabbat = comingShabbat(), t = today();
  var live = SpreadsheetApp.openById(BOARD).getSheets()[0].getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return /^\d{4}-\d{2}-\d{2}$/.test(r[1]) && r[1] >= t && r[2] && !String(r[9]).trim(); });
  // names, phones and notes are sent only to a browser that has a notice of its own on the board; the others get what the site needs to count who fits
  var member = key.length >= 16 && live.some(function (r) { return r[11] === key; });
  var rows = live.map(function (r) { var closed = !!String(r[12] || '').trim(); // a closed notice is sent without its phone
      return {date: r[1], name: member ? r[2] : '', phone: closed || !member ? '' : r[3], area: r[4], group: r[5], want: r[6], kids: r[7], text: member ? r[8] : '', gender: r[10] || '', mine: key.length >= 16 && r[11] === key, closed: closed, prefs: r[13] || ''}; });
  var list = listings().getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return r[2] && !String(r[7]).trim() && r[8] === shabbat; })
    .map(function (r) { var host = r[1] === 'homes' || r[1] === 'special';
      return {cat: r[1], title: r[2], desc: r[3], area: r[4], link: r[5], phone: host ? r[6] : ''}; });
  return out({ok: true, v: 3, member: member, shabbat: shabbat, rows: rows, listings: list}); // v tells the site what this script keeps: 2 a date for each notice, 3 also the preferences
}
