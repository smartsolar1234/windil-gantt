/**
 * Windil Gantt — write a project note back to the פרויקטים tab.
 *
 * Bound to the spreadsheet or standalone. Always opens the sheet by id,
 * so the container does not matter. Deploy as a web app:
 *   Deploy > New deployment > Web app
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * The page POSTs text/plain JSON: {"id":"442","note":"..."}
 * Optional: {"id":"442","note":"...","editor":"name"}
 * If columns עודכן / עודכן על ידי already exist, they are stamped.
 * Existing columns are never inserted, removed, or rewritten.
 */
var SHEET_ID = '1QiDd-toLJBrmb_LSocCzJDHyIijwoGsjXr6HrHpbazk';
var PROJECTS_TAB = 'פרויקטים';
var ID_HEADER = 'מזהה';
var NOTE_HEADER = 'הערה';
var UPDATED_HEADER = 'עודכן';
var EDITOR_HEADER = 'עודכן על ידי';

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut_({ ok: true, service: 'windil-gantt-notes' });
}

function sameId_(a, b) {
  var sa = String(a == null ? '' : a).trim();
  var sb = String(b == null ? '' : b).trim();
  if (sa === sb) return true;
  var na = Number(sa);
  var nb = Number(sb);
  return sa !== '' && sb !== '' && !isNaN(na) && !isNaN(nb) && na === nb;
}

function readBody_(e) {
  var raw = (e && e.postData && e.postData.contents) ? String(e.postData.contents) : '';
  var body = {};
  if (raw) {
    try {
      body = JSON.parse(raw);
    } catch (err) {
      body = {};
    }
  }
  if (!body || typeof body !== 'object' || Object.prototype.toString.call(body) === '[object Array]') {
    body = {};
  }
  return { raw: raw, body: body, params: (e && e.parameter) ? e.parameter : {} };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (err) {
    return jsonOut_({ ok: false, error: 'busy' });
  }
  try {
    var parsed = readBody_(e);
    var body = parsed.body;
    var params = parsed.params;
    var id = String(body.id != null ? body.id : (params.id || '')).trim();
    var hasNote = Object.prototype.hasOwnProperty.call(body, 'note') || params.note != null;
    var note = String(body.note != null ? body.note : (params.note != null ? params.note : ''));
    if (!id) return jsonOut_({ ok: false, error: 'missing id' });
    if (!hasNote) return jsonOut_({ ok: false, error: 'missing note' });

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sh = ss.getSheetByName(PROJECTS_TAB);
    if (!sh) return jsonOut_({ ok: false, error: 'projects sheet not found' });

    var values = sh.getDataRange().getValues();
    if (!values.length) return jsonOut_({ ok: false, error: 'empty sheet' });

    var headers = values[0].map(function (h) { return String(h == null ? '' : h).trim(); });
    var idCol = headers.indexOf(ID_HEADER);
    var noteCol = headers.indexOf(NOTE_HEADER);
    if (idCol < 0 || noteCol < 0) return jsonOut_({ ok: false, error: 'required columns missing' });

    var row = -1;
    for (var r = 1; r < values.length; r++) {
      if (sameId_(values[r][idCol], id)) { row = r; break; }
    }
    if (row < 0) return jsonOut_({ ok: false, error: 'project not found' });

    sh.getRange(row + 1, noteCol + 1).setValue(note);

    var updatedCol = headers.indexOf(UPDATED_HEADER);
    if (updatedCol >= 0) sh.getRange(row + 1, updatedCol + 1).setValue(new Date());

    var editorCol = headers.indexOf(EDITOR_HEADER);
    var editor = String(body.editor != null ? body.editor : (params.editor || '')).trim();
    if (editorCol >= 0 && editor) sh.getRange(row + 1, editorCol + 1).setValue(editor);

    return jsonOut_({ ok: true, id: id });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}
