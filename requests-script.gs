// Runs inside the sheet "מקום לשבת - פניות": saves every request from the site as a row and emails you.
function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.website) return out({ok: true}); // hidden field that only bots fill in
  // cut very long text, and stop a value from running as a spreadsheet formula
  var clean = function (v) { v = String(v == null ? '' : v).slice(0, 2000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
  var row = [new Date(), clean(d.subject), clean(d.name), clean(d.contact), clean(d.area), clean(d.fits), clean(d.text)];
  if (!row[1] || !row[3]) return out({ok: false});
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow(row);
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'פנייה חדשה במקום לשבת: ' + row[1],
    ['נושא: ' + row[1], 'שם: ' + row[2], 'לחזור אל: ' + row[3], 'אזור: ' + row[4], 'התאמות: ' + row[5], 'פרטים: ' + row[6]].join('\n'));
  return out({ok: true});
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
