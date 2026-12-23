/**
 * ==========================================================
 * VIVE RE XION (VRX) — Backend Google Sheets + Apps Script
 * 1. Buat Google Sheets baru (kosong)
 * 2. Klik Ekstensi -> Apps Script
 * 3. Hapus semua kode lama, tempel seluruh file ini, lalu Simpan
 * 4. Klik Deploy -> New deployment -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin URL Web App yang muncul ke js/config.js (appsScriptUrl)
 * ==========================================================
 */

const CHAIRPERSON = {
  username: "ItzPutraaaaa",
  email: "denisbagus.nemangkara@gmail.com",
  niy: "0000012019",
  generation: 0,
  joinMonth: 11,
  joinYear: 2019,
  seqInMonth: 1,
  whatsapp: "083107917455",
  quote: "With great power, come great responsibility.",
  role: "Ketua Yayasan"
};

const HEADERS = {
  users: ["uid", "email", "passwordHash", "username", "whatsapp", "quote", "role", "generation", "joinMonth", "joinYear", "seqInMonth", "niy", "photoData", "createdAt"],
  announcements: ["id", "category", "date", "title", "body", "createdBy", "createdAt"],
  events: ["id", "day", "month", "title", "location", "desc", "createdBy", "createdAt"],
  votings: ["id", "category", "question", "optionsJson", "visiMisiJson", "votesJson", "votersJson", "isOpen", "createdBy", "createdAt"]
};

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(HEADERS[name]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function readRows(name) {
  const sh = getSheet(name);
  const values = sh.getDataRange().getValues();
  if (values.length <= 1) return [];
  const head = values[0];
  return values.slice(1).map((row, i) => {
    const obj = { _row: i + 2 };
    head.forEach((k, idx) => { obj[k] = row[idx]; });
    return obj;
  });
}

function hashPassword(password) {
  const salt = "VRX_ADTRA_2019_";
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + String(password));
  return digest.map(b => ("0" + (b & 0xff).toString(16)).slice(-2)).join("");
}

function makeToken(uid) {
  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty("VRX_SECRET");
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty("VRX_SECRET", secret);
  }
  const sig = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, uid + "|" + secret)
    .map(b => ("0" + (b & 0xff).toString(16)).slice(-2)).join("");
  return uid + "." + sig;
}

function verifyToken(token) {
  if (!token || String(token).indexOf(".") === -1) return null;
  const uid = String(token).split(".")[0];
  if (makeToken(uid) !== token) return null;
  const user = readRows("users").find(u => u.uid === uid);
  return user || null;
}

function isKetua(user) {
  return Boolean(user && (String(user.email).toLowerCase() === CHAIRPERSON.email || user.role === "Ketua Yayasan"));
}

function isAdmin(user) {
  return Boolean(user && (isKetua(user) || user.role === "Admin" || user.role === "Leader"));
}

function safeUser(u) {
  return {
    uid: u.uid,
    email: u.email,
    username: u.username,
    whatsapp: u.whatsapp,
    quote: u.quote,
    role: u.role,
    generation: Number(u.generation || 0),
    joinMonth: Number(u.joinMonth || 1),
    joinYear: Number(u.joinYear || 2026),
    seqInMonth: Number(u.seqInMonth || 1),
    niy: String(u.niy || ""),
    photoData: String(u.photoData || ""),
    createdAt: Number(u.createdAt || 0)
  };
}

function calcGen(year, month) {
  const y = Number(year), m = Number(month);
  if (y < 2019 || (y === 2019 && m <= 6)) return 0;
  return Math.max(0, (y - 2019) * 2 + (m >= 7 ? 0 : -1));
}

function formatNIY(gen, seq, year) {
  return String(gen).padStart(3, "0") + String(seq).padStart(3, "0") + String(year).padStart(4, "0");
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonOut({ ok: true, service: "VRX Google Sheets API", status: "ready" });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents || "{}");
    const action = req.action;
    const p = req.payload || {};
    const actor = verifyToken(req.token);

    if (action === "getPublicData") {
      return jsonOut({
        ok: true,
        announcements: readRows("announcements").sort((a, b) => Number(b.createdAt) - Number(a.createdAt)),
        events: readRows("events").sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
      });
    }

    if (action === "register") {
      const email = String(p.email || "").trim().toLowerCase();
      if (!email || !p.password || String(p.password).length < 6) {
        return jsonOut({ ok: false, error: "Email valid dan password minimal 6 karakter wajib diisi." });
      }
      const users = readRows("users");
      if (users.some(u => String(u.email).toLowerCase() === email)) {
        return jsonOut({ ok: false, error: "Email sudah terdaftar. Silakan login." });
      }
      const k = email === CHAIRPERSON.email;
      const now = new Date();
      const y = k ? CHAIRPERSON.joinYear : (Number(p.joinYear) || now.getFullYear());
      const m = k ? CHAIRPERSON.joinMonth : (Number(p.joinMonth) || (now.getMonth() + 1));
      const gen = k ? CHAIRPERSON.generation : calcGen(y, m);
      const seq = k ? 1 : (users.filter(u => Number(u.joinYear) === y && Number(u.joinMonth) === m).length + 1);
      const niy = k ? CHAIRPERSON.niy : formatNIY(gen, seq, y);

      const user = {
        uid: "usr-" + Date.now() + "-" + Math.floor(Math.random() * 999),
        email: email,
        passwordHash: hashPassword(p.password),
        username: k ? CHAIRPERSON.username : String(p.username || "").trim(),
        whatsapp: k ? CHAIRPERSON.whatsapp : String(p.whatsapp || "").trim(),
        quote: k ? CHAIRPERSON.quote : (String(p.quote || "").trim() || "Play Together, Grow Together."),
        role: k ? "Ketua Yayasan" : "Member",
        generation: gen,
        joinMonth: m,
        joinYear: y,
        seqInMonth: seq,
        niy: niy,
        photoData: "",
        createdAt: Date.now()
      };
      getSheet("users").appendRow(HEADERS.users.map(h => user[h]));
      return jsonOut({ ok: true, user: safeUser(user), token: makeToken(user.uid) });
    }

    if (action === "login") {
      const email = String(p.email || "").trim().toLowerCase();
      const passHash = hashPassword(p.password || "");
      const found = readRows("users").find(u => String(u.email).toLowerCase() === email && u.passwordHash === passHash);
      if (!found) return jsonOut({ ok: false, error: "Email atau password salah." });
      return jsonOut({ ok: true, user: safeUser(found), token: makeToken(found.uid) });
    }

    if (action === "me") {
      if (!actor) return jsonOut({ ok: false, error: "Sesi berakhir." });
      return jsonOut({ ok: true, user: safeUser(actor) });
    }

    if (action === "updateProfile") {
      if (!actor) return jsonOut({ ok: false, error: "Silakan login terlebih dahulu." });
      const sh = getSheet("users");
      const row = actor._row;
      sh.getRange(row, HEADERS.users.indexOf("username") + 1).setValue(String(p.username || actor.username).trim());
      sh.getRange(row, HEADERS.users.indexOf("whatsapp") + 1).setValue(String(p.whatsapp || actor.whatsapp).trim());
      sh.getRange(row, HEADERS.users.indexOf("quote") + 1).setValue(String(p.quote || actor.quote).trim());
      if (p.photoData !== undefined) {
        sh.getRange(row, HEADERS.users.indexOf("photoData") + 1).setValue(String(p.photoData));
      }
      const updated = readRows("users").find(u => u.uid === actor.uid);
      return jsonOut({ ok: true, user: safeUser(updated) });
    }

    // KHUSUS KETUA YAYASAN
    if (action === "listMembers") {
      if (!isKetua(actor)) return jsonOut({ ok: false, error: "Khusus Ketua Yayasan." });
      return jsonOut({ ok: true, members: readRows("users").map(safeUser) });
    }

    if (action === "createAdmin") {
      if (!isKetua(actor)) return jsonOut({ ok: false, error: "Khusus Ketua Yayasan." });
      const email = String(p.email || "").trim().toLowerCase();
      const users = readRows("users");
      if (users.some(u => String(u.email).toLowerCase() === email)) {
        return jsonOut({ ok: false, error: "Email sudah terdaftar." });
      }
      const role = ["Admin", "Leader", "Member"].includes(p.role) ? p.role : "Admin";
      const now = new Date();
      const y = Number(p.joinYear) || now.getFullYear();
      const m = Number(p.joinMonth) || (now.getMonth() + 1);
      const gen = calcGen(y, m);
      const seq = users.filter(u => Number(u.joinYear) === y && Number(u.joinMonth) === m).length + 1;
      const user = {
        uid: "adm-" + Date.now() + "-" + Math.floor(Math.random() * 999),
        email: email,
        passwordHash: hashPassword(p.password || ""),
        username: String(p.username || "").trim(),
        whatsapp: String(p.whatsapp || "").trim(),
        quote: String(p.quote || "").trim() || "Play Together, Grow Together.",
        role: role,
        generation: gen,
        joinMonth: m,
        joinYear: y,
        seqInMonth: seq,
        niy: formatNIY(gen, seq, y),
        photoData: "",
        createdAt: Date.now()
      };
      getSheet("users").appendRow(HEADERS.users.map(h => user[h]));
      return jsonOut({ ok: true, user: safeUser(user) });
    }

    if (action === "updateRole") {
      if (!isKetua(actor)) return jsonOut({ ok: false, error: "Khusus Ketua Yayasan." });
      const target = readRows("users").find(u => u.uid === p.targetUid);
      if (!target) return jsonOut({ ok: false, error: "Member tidak ditemukan." });
      if (target.role === "Ketua Yayasan") return jsonOut({ ok: false, error: "Role Ketua Yayasan tidak dapat diubah." });
      const newRole = ["Admin", "Leader", "Member"].includes(p.newRole) ? p.newRole : "Member";
      getSheet("users").getRange(target._row, HEADERS.users.indexOf("role") + 1).setValue(newRole);
      return jsonOut({ ok: true });
    }

    // PENGUMUMAN & EVENT
    if (action === "addAnnouncement") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const item = { id: "ann-" + Date.now(), category: p.category, date: p.date, title: p.title, body: p.body, createdBy: actor.username, createdAt: Date.now() };
      getSheet("announcements").appendRow(HEADERS.announcements.map(h => item[h]));
      return jsonOut({ ok: true, item });
    }

    if (action === "deleteAnnouncement") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const found = readRows("announcements").find(r => r.id === p.id);
      if (found) getSheet("announcements").deleteRow(found._row);
      return jsonOut({ ok: true });
    }

    if (action === "addEvent") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const item = { id: "evt-" + Date.now(), day: p.day, month: p.month, title: p.title, location: p.location, desc: p.desc, createdBy: actor.username, createdAt: Date.now() };
      getSheet("events").appendRow(HEADERS.events.map(h => item[h]));
      return jsonOut({ ok: true, item });
    }

    if (action === "deleteEvent") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const found = readRows("events").find(r => r.id === p.id);
      if (found) getSheet("events").deleteRow(found._row);
      return jsonOut({ ok: true });
    }

    // VOTING CUSTOM
    if (action === "getVotings") {
      if (!actor) return jsonOut({ ok: false, error: "Login untuk mengakses voting." });
      const rows = readRows("votings").sort((a, b) => Number(b.createdAt) - Number(a.createdAt)).map(r => ({
        id: r.id,
        category: r.category || "Umum",
        question: r.question,
        options: JSON.parse(r.optionsJson || "[]"),
        visiMisi: JSON.parse(r.visiMisiJson || "[]"),
        votes: JSON.parse(r.votesJson || "{}"),
        voters: JSON.parse(r.votersJson || "{}"),
        isOpen: String(r.isOpen) !== "false" && r.isOpen !== false,
        createdBy: r.createdBy,
        createdAt: Number(r.createdAt || 0)
      }));
      return jsonOut({ ok: true, votings: rows });
    }

    if (action === "createVoting") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const opts = (p.options || []).map(x => String(x).trim()).filter(Boolean);
      const votes = {};
      opts.forEach((_, i) => { votes[String(i)] = 0; });
      const rowObj = {
        id: "vote-" + Date.now(),
        category: p.category || "Umum",
        question: p.question,
        optionsJson: JSON.stringify(opts),
        visiMisiJson: JSON.stringify((p.visiMisi || []).map(x => String(x).trim()).filter(Boolean)),
        votesJson: JSON.stringify(votes),
        votersJson: JSON.stringify({}),
        isOpen: true,
        createdBy: actor.username,
        createdAt: Date.now()
      };
      getSheet("votings").appendRow(HEADERS.votings.map(h => rowObj[h]));
      return jsonOut({ ok: true });
    }

    if (action === "castVote") {
      if (!actor) return jsonOut({ ok: false, error: "Login untuk ikut voting." });
      const sh = getSheet("votings");
      const found = readRows("votings").find(r => r.id === p.votingId);
      if (!found) return jsonOut({ ok: false, error: "Voting tidak ditemukan." });
      if (String(found.isOpen) === "false" || found.isOpen === false) return jsonOut({ ok: false, error: "Voting sudah ditutup." });
      const voters = JSON.parse(found.votersJson || "{}");
      if (voters[actor.uid] !== undefined) return jsonOut({ ok: false, error: "Kamu sudah memilih di voting ini." });
      const votes = JSON.parse(found.votesJson || "{}");
      const key = String(p.optionIndex);
      votes[key] = (votes[key] || 0) + 1;
      voters[actor.uid] = Number(p.optionIndex);
      sh.getRange(found._row, HEADERS.votings.indexOf("votesJson") + 1).setValue(JSON.stringify(votes));
      sh.getRange(found._row, HEADERS.votings.indexOf("votersJson") + 1).setValue(JSON.stringify(voters));
      return jsonOut({ ok: true });
    }

    if (action === "toggleVoting") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const sh = getSheet("votings");
      const found = readRows("votings").find(r => r.id === p.votingId);
      if (found) {
        const cur = String(found.isOpen) !== "false" && found.isOpen !== false;
        sh.getRange(found._row, HEADERS.votings.indexOf("isOpen") + 1).setValue(!cur);
      }
      return jsonOut({ ok: true });
    }

    if (action === "deleteVoting") {
      if (!isAdmin(actor)) return jsonOut({ ok: false, error: "Khusus Admin." });
      const found = readRows("votings").find(r => r.id === p.votingId);
      if (found) getSheet("votings").deleteRow(found._row);
      return jsonOut({ ok: true });
    }

    return jsonOut({ ok: false, error: "Action tidak dikenal: " + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err.message || err) });
  }
}
