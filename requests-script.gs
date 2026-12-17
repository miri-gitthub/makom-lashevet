// Backend of the site "מקום לשבת". Deployed as a web app (run as: me, access: anyone).
// doPost saves what the site sends: a private request, or a public notice for the weekly board.
// doGet returns the board notices for the coming Shabbat.
var REQUESTS = '1lJi43gWDIeQgcV1P_2pZUfY-N3QKZTwqcH3EaMmYteI'; // private: only the owner reads it
var BOARD = '1kzvBrnAADAuupbw-cF6-Up_maKjOKbKr4sOuUYULMb0';    // shown on the site, phone included

// cut very long text, and stop a value from running as a spreadsheet formula
function clean(v) { v = String(v == null ? '' : v).slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// date of the coming Saturday in Israel, as yyyy-MM-dd; on a Saturday it is that same day
function comingShabbat() {
  var d = new Date(Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyy-MM-dd') + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + (6 - d.getUTCDay()));
  return d.toISOString().slice(0, 10);
}

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.website) return out({ok: true}); // hidden field that only bots fill in
  var me = Session.getEffectiveUser().getEmail();

  if (d.kind === 'board') {
    var phone = String(d.phone || '').replace(/[^\d+]/g, '');
    if (!clean(d.name) || !/^\+?\d{9,13}$/.test(phone)) return out({ok: false});
    // the leading ' keeps the date and the phone as plain text, so the 0 at the start of a phone survives
    var b = [new Date(), "'" + comingShabbat(), clean(d.name).slice(0, 40), "'" + phone, clean(d.area).slice(0, 40),
      clean(d.group).slice(0, 20), clean(d.want).slice(0, 120), clean(d.kids).slice(0, 20), clean(d.text).slice(0, 300), ''];
    SpreadsheetApp.openById(BOARD).getSheets()[0].appendRow(b);
    MailApp.sendEmail(me, 'הודעה חדשה בלוח ההתארגנויות: ' + b[2],
      ['שם: ' + b[2], 'טלפון: ' + phone, 'אזור: ' + b[4], 'קבוצה: ' + b[5], 'מה רוצים: ' + b[6], 'ילדים: ' + b[7], 'פרטים: ' + b[8],
        '', 'ההודעה כבר מופיעה באתר. כדי להסתיר אותה כתבי x בעמודה "להסתיר" בגיליון ההתארגנויות.'].join('\n'));
    return out({ok: true});
  }

  var row = [new Date(), clean(d.subject), clean(d.name), clean(d.contact), clean(d.area), clean(d.fits), clean(d.text)];
  if (!row[1] || !row[3]) return out({ok: false});
  SpreadsheetApp.openById(REQUESTS).getSheets()[0].appendRow(row);
  MailApp.sendEmail(me, 'פנייה חדשה במקום לשבת: ' + row[1],
    ['נושא: ' + row[1], 'שם: ' + row[2], 'לחזור אל: ' + row[3], 'אזור: ' + row[4], 'התאמות: ' + row[5], 'פרטים: ' + row[6]].join('\n'));
  return out({ok: true});
}

function doGet() {
  var shabbat = comingShabbat();
  var rows = SpreadsheetApp.openById(BOARD).getSheets()[0].getDataRange().getDisplayValues().slice(1)
    .filter(function (r) { return r[1] === shabbat && r[2] && !String(r[9]).trim(); })
    .map(function (r) { return {name: r[2], phone: r[3], area: r[4], group: r[5], want: r[6], kids: r[7], text: r[8]}; });
  return out({ok: true, shabbat: shabbat, rows: rows});
}
