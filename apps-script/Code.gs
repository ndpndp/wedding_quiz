/**
 * Game "Ai hiểu cô dâu chú rể nhất?" — API chạy trên Google Apps Script, dữ liệu nằm trong Google Sheet.
 *
 * Cài đặt (một lần):
 *  1. Tạo Google Sheet mới → Tiện ích mở rộng → Apps Script → dán toàn bộ file này vào Code.gs → Lưu.
 *  2. Chọn hàm `caiDat` → Chạy → cấp quyền. Sheet sẽ có 3 trang: CauHoi, CauHinh, KetQua.
 *  3. Sửa câu hỏi ở trang CauHoi, tên cô dâu chú rể và mã PIN ở trang CauHinh.
 *  4. Triển khai → Tùy chọn triển khai mới → Ứng dụng web: Thực thi với tư cách "Tôi", Ai có quyền truy cập "Bất kỳ ai".
 *  5. Sao chép URL (kết thúc bằng /exec) dán vào config.js của trang web.
 */

const SH_Q = 'CauHoi', SH_C = 'CauHinh', SH_R = 'KetQua';
const R_HEAD = ['Thời gian', 'Tên', 'Bên', 'Điểm', 'Số câu đúng', 'Tổng thời gian (giây)', 'Mã máy', 'Đáp án đã chọn', 'Mã lượt'];
const PLAYS_KEY = 'Số lần chơi mỗi máy';
const PLAYS_ROW = [PLAYS_KEY, 3, 'Mỗi điện thoại chơi tối đa bấy nhiêu lần (1–10). Bảng xếp hạng lấy lượt điểm cao nhất'];

function caiDat() {
  const ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName(SH_Q)) {
    const q = ss.insertSheet(SH_Q);
    q.appendRow(['Câu hỏi', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng (A/B/C/D)', 'Số giây (tuỳ chọn)']);
    [
      ['Cô dâu và chú rể quen nhau lần đầu ở đâu?', 'Trên mạng', 'Thanh mai trúc mã', 'Qua bạn bè giới thiệu', 'Duyên tiền định', 'B', '60'],
      ['Ai là người tỏ tình trước?', 'Cô dâu', 'Chú rể', '', '', 'B', 60],
      ['Chú rể làm nghề gì?', 'Lập trình game', 'Bác sĩ', 'Giáo viên', 'Kiến trúc sư', 'A', '60'],
      ['Món ăn cô dâu thích nhất?', 'Phở', 'Bánh canh', 'Lẩu', 'Chú rể', 'D', '60'],
      ['Hai người yêu nhau bao lâu thì cưới?', 'Dưới 1 năm', '1–2 năm', '3–5 năm', 'Trên 5 năm', 'B', '60'],
      ['Ai hay dỗi hơn?', 'Cô dâu', 'Chú rể', 'Cả hai', 'Không ai', 'B', 60],
      ['Chuyến du lịch đầu tiên cùng nhau ở đâu?', 'Đà Lạt', 'Huế', 'Hà Tĩnh', 'Đà Nẵng', 'C', '60'],
      ['Ai nấu ăn ngon hơn?', 'Cô dâu', 'Chú rể', '', '', 'A', 60],
	  ['Chú rể sợ điều gì nhất?', 'Gián', 'Vợ dỗi', 'Hết tiền', 'Vợ', 'A', '60'],
	  ['Cô dâu yêu chú rể vì điều gì nhất?', 'Đẹp trai', 'Hiền lành', 'Lãng mạn', 'Bị lừa', 'D', '60'],
    ].forEach(r => q.appendRow(r));
    q.setFrozenRows(1); q.getRange('A1:G1').setFontWeight('bold'); q.setColumnWidth(1, 380);
  }
  if (!ss.getSheetByName(SH_C)) {
    const c = ss.insertSheet(SH_C);
    [['Mục', 'Giá trị', 'Ghi chú'],
     ['Tên cô dâu', 'Cô dâu', 'Hiện trên màn chiếu'],
     ['Tên chú rể', 'Chú rể', ''],
     ['Trạng thái', 'Đóng', 'Mở hoặc Đóng. Có thể đổi trên màn chiếu bằng mã PIN'],
     ['Mã PIN', String(Math.floor(1000 + Math.random() * 9000)), 'Dùng trên màn chiếu để mở/đóng game'],
     ['Số giây mỗi câu', 15, 'Mặc định, nếu câu hỏi không ghi riêng'],
     PLAYS_ROW
    ].forEach(r => c.appendRow(r));
    c.getRange('B5').setNumberFormat('@');
    c.getRange('A1:C1').setFontWeight('bold'); c.setColumnWidth(1, 160); c.setColumnWidth(3, 380);
  } else {
    // Sheet cũ: thêm dòng số lần chơi nếu chưa có
    const c = ss.getSheetByName(SH_C);
    if (!c.getRange('A:A').getValues().some(r => String(r[0]).trim() === PLAYS_KEY)) c.appendRow(PLAYS_ROW);
  }
  if (!ss.getSheetByName(SH_R)) {
    const r = ss.insertSheet(SH_R);
    r.appendRow(R_HEAD); r.setFrozenRows(1); r.getRange('A1:I1').setFontWeight('bold');
  } else {
    // Sheet cũ: thêm tiêu đề cột Mã lượt
    const r = ss.getSheetByName(SH_R);
    if (!String(r.getRange('I1').getValue()).trim()) r.getRange('I1').setValue(R_HEAD[8]).setFontWeight('bold');
  }
  const s1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (s1 && ss.getSheets().length > 3 && s1.getLastRow() === 0) ss.deleteSheet(s1);
}

/* ---------- đọc dữ liệu ---------- */
function sh_(n) { return SpreadsheetApp.getActive().getSheetByName(n); }

function cfg_() {
  const o = {};
  sh_(SH_C).getDataRange().getValues().slice(1).forEach(r => { if (r[0]) o[String(r[0]).trim()] = r[1]; });
  return {
    bride: String(o['Tên cô dâu'] || 'Cô dâu'),
    groom: String(o['Tên chú rể'] || 'Chú rể'),
    open: /^m/i.test(String(o['Trạng thái'] || '').trim()),
    pin: String(o['Mã PIN'] || '').trim(),
    seconds: Math.max(5, Math.min(60, parseInt(o['Số giây mỗi câu'], 10) || 15)),
    plays: Math.max(1, Math.min(10, parseInt(o[PLAYS_KEY], 10) || 3)) // chưa có dòng này trong Sheet thì mặc định 3
  };
}

function questions_(defSecs) {
  const L = { A: 0, B: 1, C: 2, D: 3 };
  return sh_(SH_Q).getDataRange().getValues().slice(1)
    .filter(r => String(r[0]).trim())
    .map(r => {
      const options = r.slice(1, 5).map(x => String(x).trim()).filter(Boolean);
      const key = L[String(r[5]).trim().toUpperCase()];
      const secs = parseInt(r[6], 10);
      return { q: String(r[0]).trim(), options, key: key < options.length ? key : 0, secs: secs >= 5 && secs <= 60 ? secs : defSecs };
    })
    .filter(x => x.options.length >= 2);
}

function results_() {
  const s = sh_(SH_R), n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, 9).getValues().map((r, i) => ({
    row: i, name: String(r[1]), side: String(r[2]), score: Number(r[3]) || 0, correct: Number(r[4]) || 0, time: Number(r[5]) || 0, device: String(r[6]), sid: String(r[8])
  }));
}

// Mỗi máy chỉ giữ lượt tốt nhất, đã xếp hạng
function best_(rs) {
  const m = {};
  rs.forEach(r => { const k = r.device || ('row' + r.row); if (!m[k] || better_(r, m[k]) < 0) m[k] = r; });
  return Object.keys(m).map(k => m[k]).sort(better_);
}

// Cấu hình + câu hỏi đọc từ Sheet một lần rồi giữ 60 giây, để mỗi lượt nộp bài không phải đọc lại Sheet
function data_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('data');
  if (hit) return JSON.parse(hit);
  const c = cfg_();
  const d = { c: c, qs: questions_(c.seconds) };
  cache.put('data', JSON.stringify(d), 60);
  return d;
}

const better_ = (a, b) => b.score - a.score || a.time - b.time || a.row - b.row;

/* ---------- API ---------- */
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'state';
  if (action === 'submit' || action === 'setStatus') {
    let body;
    try { body = JSON.parse(e.parameter.p || '{}'); } catch (err) { return json_({ ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' }); }
    try { return json_(action === 'submit' ? submit_(body) : setStatus_(body)); }
    catch (err) { return json_({ ok: false, error: String(err) }); }
  }
  try {
    const cache = CacheService.getScriptCache();
    if (action === 'board') {
      const hit = cache.get('board');
      if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
      const out = JSON.stringify(board_());
      cache.put('board', out, 4);
      return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
    }
    if (action === 'answers') {
      const hit = cache.get('answers');
      if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
      const d = data_();
      // game còn mở thì không lộ đáp án
      const out = JSON.stringify(d.c.open ? { ok: false, open: true } : { ok: true, questions: d.qs.map(x => ({ q: x.q, options: x.options, key: x.key })) });
      cache.put('answers', out, 15);
      return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
    }
    const hit = cache.get('state');
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    const d = data_(), c = d.c;
    const qs = d.qs.map(x => ({ q: x.q, options: x.options, secs: x.secs })); // không gửi đáp án
    const out = JSON.stringify({ ok: true, open: c.open, bride: c.bride, groom: c.groom, plays: c.plays, questions: qs });
    cache.put('state', out, 15);
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function board_() {
  const rs = best_(results_()); // mỗi máy một dòng: lượt điểm cao nhất
  const teams = {};
  rs.forEach(r => { if (!r.side) return; const t = teams[r.side] || (teams[r.side] = { n: 0, sum: 0 }); t.n++; t.sum += r.score; });
  Object.keys(teams).forEach(k => { teams[k] = { n: teams[k].n, avg: Math.round(teams[k].sum / teams[k].n) }; });
  return { ok: true, count: rs.length, open: data_().c.open, top: rs.slice(0, 20).map(r => ({ name: r.name, side: r.side, score: r.score, correct: r.correct, time: r.time })), teams };
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' }); }
  try {
    if (body.action === 'submit') return json_(submit_(body));
    if (body.action === 'setStatus') return json_(setStatus_(body));
    return json_({ ok: false, error: 'Thao tác không hỗ trợ.' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function submit_(b) {
  const d = data_(), c = d.c, qs = d.qs;
  const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const device = String(b.device || '').slice(0, 64);
  if (!name || !device) return { ok: false, error: 'Thiếu tên.' };
  // Mỗi lượt chơi có mã riêng: gửi lại cùng một lượt (mạng chập chờn) không bị ghi thành lượt mới.
  // Trang cũ không gửi mã lượt thì dùng mã máy, tức mỗi máy 1 lượt như trước.
  const sid = String(b.sid || '').slice(0, 64) || device;
  const cache = CacheService.getScriptCache();
  if (cache.get('sid_' + sid)) return mine_(results_(), sid, qs.length, c.plays);
  if (!c.open) return { ok: false, closed: true, error: 'Trò chơi đang đóng.' };
  const ans = Array.isArray(b.answers) ? b.answers : [], tms = Array.isArray(b.times) ? b.times : [];

  let score = 0, correct = 0, total = 0;
  qs.forEach((q, i) => {
    const a = parseInt(ans[i], 10), t = Math.max(0, Math.min(q.secs * 1000, Number(tms[i]) || q.secs * 1000));
    total += t;
    if (a === q.key) { correct++; score += 100 + Math.round(50 * (1 - t / (q.secs * 1000))); }
  });
  const side = ['Nhà trai', 'Nhà gái', 'Bạn bè'].indexOf(b.side) >= 0 ? b.side : '';
  const secs = Math.round(total / 100) / 10;

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, busy: true, error: 'Máy chủ đang bận, đang thử lại…' };
  try {
    const s = sh_(SH_R), n = s.getLastRow() - 1;
    if (n > 0) {
      if (s.getRange(2, 9, n, 1).createTextFinder(sid).matchEntireCell(true).findNext()) return mine_(results_(), sid, qs.length, c.plays);
      const used = s.getRange(2, 7, n, 1).createTextFinder(device).matchEntireCell(true).findAll().length;
      if (used >= c.plays) return { ok: false, limit: true, max: c.plays, error: 'Máy này đã chơi đủ ' + c.plays + ' lượt.' };
    }
    // thêm dấu ' để tên không bị hiểu là công thức
    s.appendRow([new Date(), /^[=+\-@]/.test(name) ? "'" + name : name, side, score, correct, secs, device, ans.map(x => (x >= 0 ? 'ABCD'[x] : '-')).join(''), sid]);
  } finally { lock.releaseLock(); }
  cache.put('sid_' + sid, '1', 21600);
  return mine_(results_(), sid, qs.length, c.plays);
}

// Kết quả của một lượt: điểm lượt đó, hạng theo lượt tốt nhất của máy, số lượt đã chơi (không gửi đáp án về điện thoại)
function mine_(rs, sid, total, max) {
  const me = rs.filter(r => r.sid === sid)[0];
  if (!me) return { ok: false, busy: true, error: 'Chưa gửi được, thử lại nhé.' };
  const bs = best_(rs), i = bs.findIndex(r => r.device === me.device);
  return { ok: true, score: me.score, correct: me.correct, total: total, rank: i + 1, count: bs.length, best: bs[i].score,
    plays: rs.filter(r => r.device === me.device).length, max: max };
}

function setStatus_(b) {
  const c = cfg_();
  if (!c.pin || String(b.pin || '').trim() !== c.pin) return { ok: false, error: 'Sai mã PIN.' };
  const s = sh_(SH_C), v = s.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]).trim() === 'Trạng thái') s.getRange(i + 1, 2).setValue(b.open ? 'Mở' : 'Đóng');
  CacheService.getScriptCache().removeAll(['state', 'board', 'answers', 'data']);
  return { ok: true, open: !!b.open };
}
