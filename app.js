// Phần dùng chung cho trang chơi và màn chiếu: gọi API Apps Script, hoặc chạy chế độ thử khi chưa có URL.
(function () {
  const API = (window.QUIZ_API || "").trim();
  const DEMO = !API;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // Mọi lệnh đều đi bằng GET: POST tới Apps Script hay bị treo ở bước chuyển hướng
  async function call(qs) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000); // quá 15 giây thì thử lại
    try {
      const r = await fetch(API + "?" + qs + "&t=" + Date.now(), { signal: c.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  async function get(action) {
    if (DEMO) return demo.get(action);
    return call("action=" + action);
  }
  async function post(body) {
    if (DEMO) return demo.post(body);
    return call("action=" + encodeURIComponent(body.action) + "&p=" + encodeURIComponent(JSON.stringify(body)));
  }
  // Thử lại khi mạng chập chờn hoặc máy chủ bận (nhiều khách gửi cùng lúc)
  async function retry(fn, tries = 6) {
    let wait = 700;
    for (let i = 0; ; i++) {
      try { const r = await fn(); if (r && r.busy) throw new Error("busy"); return r; }
      catch (e) { if (i >= tries - 1) throw e; await sleep(wait + Math.random() * wait); wait = Math.min(wait * 2, 8000); }
    }
  }

  /* ---- chế độ thử: giống hệt cách tính điểm của Code.gs ---- */
  const DQ = [
    ["Cô dâu và chú rể quen nhau lần đầu ở đâu?", ["Qua bạn bè giới thiệu", "Ở trường học", "Ở công ty", "Trên mạng"], 0, 15],
    ["Ai là người tỏ tình trước?", ["Cô dâu", "Chú rể"], 1, 10],
    ["Chú rể làm nghề gì?", ["Lập trình game", "Bác sĩ", "Giáo viên", "Kiến trúc sư"], 0, 15],
    ["Món ăn cô dâu thích nhất?", ["Phở", "Bún chả", "Lẩu", "Pizza"], 1, 15],
    ["Hai người yêu nhau bao lâu thì cưới?", ["Dưới 1 năm", "1–2 năm", "3–5 năm", "Trên 5 năm"], 2, 15]
  ];
  const DK = "quizDemo.v1";
  const dload = () => { try { return JSON.parse(localStorage.getItem(DK)) || { open: true, rows: [] }; } catch (e) { return { open: true, rows: [] }; } };
  const dsave = d => { try { localStorage.setItem(DK, JSON.stringify(d)); } catch (e) {} };
  const better = (a, b) => b.score - a.score || a.time - b.time || a.row - b.row;
  const demo = {
    async get(action) {
      await sleep(250); const d = dload();
      if (action === "board") {
        const rs = d.rows.map((r, i) => ({ ...r, row: i })).sort(better), teams = {};
        rs.forEach(r => { if (!r.side) return; const t = teams[r.side] || (teams[r.side] = { n: 0, sum: 0 }); t.n++; t.sum += r.score; });
        Object.keys(teams).forEach(k => teams[k] = { n: teams[k].n, avg: Math.round(teams[k].sum / teams[k].n) });
        return { ok: true, count: rs.length, open: d.open, top: rs.slice(0, 10), teams };
      }
      if (action === "answers") return d.open ? { ok: false, open: true } : { ok: true, questions: DQ.map(x => ({ q: x[0], options: x[1], key: x[2] })) };
      return { ok: true, open: d.open, bride: "Cô dâu", groom: "Chú rể", questions: DQ.map(x => ({ q: x[0], options: x[1], secs: x[3] })) };
    },
    async post(b) {
      await sleep(400); const d = dload();
      if (b.action === "setStatus") { if (String(b.pin) !== "1234") return { ok: false, error: "Sai mã PIN (chế độ thử: 1234)." }; d.open = !!b.open; dsave(d); return { ok: true, open: d.open }; }
      if (!d.open) return { ok: false, closed: true, error: "Trò chơi đang đóng." };
      const old = d.rows.findIndex(r => r.device === b.device);
      if (old >= 0) { const me = { ...d.rows[old], row: old }; return { ok: true, again: true, score: me.score, correct: me.correct, total: DQ.length, rank: d.rows.map((r, i) => ({ ...r, row: i })).filter(r => better(r, me) < 0).length + 1, count: d.rows.length }; }
      let score = 0, correct = 0, total = 0;
      DQ.forEach((q, i) => { const t = Math.max(0, Math.min(q[3] * 1000, +b.times[i] || q[3] * 1000)); total += t; if (+b.answers[i] === q[2]) { correct++; score += 100 + Math.round(50 * (1 - t / (q[3] * 1000))); } });
      const me = { name: String(b.name).slice(0, 40), side: b.side || "", score, correct, time: Math.round(total / 100) / 10, device: b.device, row: d.rows.length };
      d.rows.push(me); dsave(d);
      const rank = d.rows.map((r, i) => ({ ...r, row: i })).filter(r => better(r, me) < 0).length + 1;
      return { ok: true, score, correct, total: DQ.length, rank, count: d.rows.length };
    }
  };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  window.Quiz = { get, post, retry, sleep, esc, DEMO };
})();
