(() => {
const { VRX_CONFIG, isSheetsConfigured } = window;
const { DEFAULT_ANNOUNCEMENTS, DEFAULT_EVENTS, DEFAULT_VOTINGS, calculateGeneration, formatNIY } = window;

const LS_KEYS = {
  users: "vrx_users",
  session: "vrx_session",
  token: "vrx_token",
  announcements: "vrx_announcements",
  events: "vrx_events",
  votings: "vrx_votings",
  counters: "vrx_counters"
};

function getMode() {
  return isSheetsConfigured() ? "sheets" : "local";
}

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getToken() {
  return localStorage.getItem(LS_KEYS.token) || "";
}

function setToken(tok) {
  if (tok) localStorage.setItem(LS_KEYS.token, tok);
  else localStorage.removeItem(LS_KEYS.token);
}

async function callApi(action, payload = {}) {
  const res = await fetch(VRX_CONFIG.appsScriptUrl, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action, token: getToken(), payload })
  });
  const data = await res.json();
  if (!data || !data.ok) {
    throw new Error((data && data.error) || "Gagal terhubung ke Google Sheets API.");
  }
  return data;
}

function isKetuaYayasan(profile) {
  if (!profile) return false;
  const email = (profile.email || "").toLowerCase();
  return email === VRX_CONFIG.chairperson.email.toLowerCase() || profile.role === "Ketua Yayasan";
}

function isUserAdmin(profile) {
  if (!profile) return false;
  const email = (profile.email || "").toLowerCase();
  return (
    isKetuaYayasan(profile) ||
    VRX_CONFIG.adminEmails.map(e => e.toLowerCase()).includes(email) ||
    profile.role === "Admin" ||
    profile.role === "Leader"
  );
}

function requireAdmin(profile) {
  if (!isUserAdmin(profile)) throw new Error("Akses ditolak: khusus Admin, Leader, atau Ketua Yayasan.");
}

function requireKetua(profile) {
  if (!isKetuaYayasan(profile)) throw new Error("Akses ditolak: khusus Ketua Yayasan.");
}

/* ---------- AUTH & PROFIL ---------- */
async function registerMember(payload) {
  if (isSheetsConfigured()) {
    const data = await callApi("register", payload);
    setToken(data.token);
    return data.user;
  }

  const cleanEmail = payload.email.trim().toLowerCase();
  const isKetua = cleanEmail === VRX_CONFIG.chairperson.email.toLowerCase();
  const cp = VRX_CONFIG.chairperson;
  const now = new Date();
  const y = isKetua ? cp.joinYear : (Number(payload.joinYear) || now.getFullYear());
  const m = isKetua ? cp.joinMonth : (Number(payload.joinMonth) || (now.getMonth() + 1));
  const gen = isKetua ? cp.generation : calculateGeneration(y, m);
  const monthKey = `${y}-${String(m).padStart(2, "0")}`;

  const users = readLS(LS_KEYS.users, []);
  if (users.some(u => u.email === cleanEmail)) throw new Error("Email sudah terdaftar. Silakan login.");

  const counters = readLS(LS_KEYS.counters, {});
  const seq = isKetua ? 1 : (counters[monthKey] || 0) + 1;
  if (!isKetua) { counters[monthKey] = seq; writeLS(LS_KEYS.counters, counters); }

  const profile = {
    uid: "usr-" + Date.now(),
    email: cleanEmail,
    password: payload.password,
    username: isKetua ? cp.username : payload.username.trim(),
    whatsapp: isKetua ? cp.whatsapp : payload.whatsapp.trim(),
    quote: isKetua ? cp.quote : ((payload.quote || "").trim() || "Play Together, Grow Together."),
    role: isKetua ? "Ketua Yayasan" : "Member",
    generation: gen,
    joinMonth: m,
    joinYear: y,
    seqInMonth: seq,
    niy: isKetua ? cp.niy : formatNIY(gen, seq, y),
    photoData: "",
    createdAt: Date.now()
  };

  users.push(profile);
  writeLS(LS_KEYS.users, users);
  writeLS(LS_KEYS.session, profile.uid);
  const { password: _, ...safe } = profile;
  return safe;
}

async function loginMember(email, password) {
  if (isSheetsConfigured()) {
    const data = await callApi("login", { email, password });
    setToken(data.token);
    return data.user;
  }

  const cleanEmail = email.trim().toLowerCase();
  const users = readLS(LS_KEYS.users, []);
  const found = users.find(u => u.email === cleanEmail && u.password === password);
  if (!found) throw new Error("Email atau password salah. Pastikan akun sudah terdaftar.");
  writeLS(LS_KEYS.session, found.uid);
  const { password: _, ...safe } = found;
  return safe;
}

async function logoutMember() {
  setToken("");
  localStorage.removeItem(LS_KEYS.session);
}

async function getCurrentMember() {
  if (isSheetsConfigured()) {
    if (!getToken()) return null;
    try {
      const data = await callApi("me");
      return data.user;
    } catch {
      setToken("");
      return null;
    }
  }
  const uid = readLS(LS_KEYS.session, null);
  if (!uid) return null;
  const found = readLS(LS_KEYS.users, []).find(u => u.uid === uid);
  if (!found) return null;
  const { password: _, ...safe } = found;
  return safe;
}

async function updateMemberProfile(uid, updates) {
  if (isSheetsConfigured()) {
    const data = await callApi("updateProfile", updates);
    return data.user;
  }
  const users = readLS(LS_KEYS.users, []);
  const idx = users.findIndex(u => u.uid === uid);
  if (idx === -1) throw new Error("Akun tidak ditemukan.");
  users[idx].username = updates.username;
  users[idx].whatsapp = updates.whatsapp;
  users[idx].quote = updates.quote;
  if (updates.photoData !== undefined) users[idx].photoData = updates.photoData;
  writeLS(LS_KEYS.users, users);
  const { password: _, ...safe } = users[idx];
  return safe;
}

/* ---------- KHUSUS KETUA YAYASAN ---------- */
async function listAllMembers(actor) {
  requireKetua(actor);
  if (isSheetsConfigured()) {
    const data = await callApi("listMembers");
    return data.members || [];
  }
  return readLS(LS_KEYS.users, []).map(({ password, ...rest }) => rest);
}

async function createAdminAccount(actor, payload) {
  requireKetua(actor);
  if (isSheetsConfigured()) {
    const data = await callApi("createAdmin", payload);
    return data.user;
  }
  const cleanEmail = payload.email.trim().toLowerCase();
  const users = readLS(LS_KEYS.users, []);
  if (users.some(u => u.email === cleanEmail)) throw new Error("Email tersebut sudah terdaftar.");
  const now = new Date();
  const y = Number(payload.joinYear) || now.getFullYear();
  const m = Number(payload.joinMonth) || (now.getMonth() + 1);
  const gen = calculateGeneration(y, m);
  const counters = readLS(LS_KEYS.counters, {});
  const monthKey = `${y}-${String(m).padStart(2, "0")}`;
  const seq = (counters[monthKey] || 0) + 1;
  counters[monthKey] = seq;
  writeLS(LS_KEYS.counters, counters);

  const profile = {
    uid: "adm-" + Date.now(),
    email: cleanEmail,
    password: payload.password,
    username: payload.username.trim(),
    whatsapp: payload.whatsapp.trim(),
    quote: (payload.quote || "").trim() || "Play Together, Grow Together.",
    role: ["Admin", "Leader", "Member"].includes(payload.role) ? payload.role : "Admin",
    generation: gen,
    joinMonth: m,
    joinYear: y,
    seqInMonth: seq,
    niy: formatNIY(gen, seq, y),
    photoData: "",
    createdAt: Date.now()
  };
  users.push(profile);
  writeLS(LS_KEYS.users, users);
  const { password: _, ...safe } = profile;
  return safe;
}

async function updateMemberRole(actor, targetUid, newRole) {
  requireKetua(actor);
  if (isSheetsConfigured()) {
    await callApi("updateRole", { targetUid, newRole });
    return;
  }
  const users = readLS(LS_KEYS.users, []);
  const idx = users.findIndex(u => u.uid === targetUid);
  if (idx === -1) throw new Error("Member tidak ditemukan.");
  if (users[idx].role === "Ketua Yayasan") throw new Error("Role Ketua Yayasan tidak dapat diubah.");
  users[idx].role = newRole;
  writeLS(LS_KEYS.users, users);
}

/* ---------- PENGUMUMAN & EVENT ---------- */
async function getAnnouncements() {
  if (isSheetsConfigured()) {
    try {
      const data = await callApi("getPublicData");
      return (data.announcements && data.announcements.length) ? data.announcements : DEFAULT_ANNOUNCEMENTS;
    } catch {
      return DEFAULT_ANNOUNCEMENTS;
    }
  }
  const list = readLS(LS_KEYS.announcements, null);
  if (!list) { writeLS(LS_KEYS.announcements, DEFAULT_ANNOUNCEMENTS); return DEFAULT_ANNOUNCEMENTS; }
  return list;
}

async function addAnnouncement(actor, item) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    const data = await callApi("addAnnouncement", item);
    return data.item;
  }
  const list = await getAnnouncements();
  const created = { id: "ann-" + Date.now(), ...item, createdBy: actor.username, createdAt: Date.now() };
  list.unshift(created);
  writeLS(LS_KEYS.announcements, list);
  return created;
}

async function deleteAnnouncement(actor, id) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    await callApi("deleteAnnouncement", { id });
    return;
  }
  writeLS(LS_KEYS.announcements, (await getAnnouncements()).filter(x => x.id !== id));
}

async function getEvents() {
  if (isSheetsConfigured()) {
    try {
      const data = await callApi("getPublicData");
      return (data.events && data.events.length) ? data.events : DEFAULT_EVENTS;
    } catch {
      return DEFAULT_EVENTS;
    }
  }
  const list = readLS(LS_KEYS.events, null);
  if (!list) { writeLS(LS_KEYS.events, DEFAULT_EVENTS); return DEFAULT_EVENTS; }
  return list;
}

async function addEvent(actor, item) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    const data = await callApi("addEvent", item);
    return data.item;
  }
  const list = await getEvents();
  const created = { id: "evt-" + Date.now(), ...item, createdBy: actor.username, createdAt: Date.now() };
  list.unshift(created);
  writeLS(LS_KEYS.events, list);
  return created;
}

async function deleteEvent(actor, id) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    await callApi("deleteEvent", { id });
    return;
  }
  writeLS(LS_KEYS.events, (await getEvents()).filter(x => x.id !== id));
}

/* ---------- VOTING CUSTOM ---------- */
async function getVotings() {
  if (isSheetsConfigured()) {
    const data = await callApi("getVotings");
    return (data.votings && data.votings.length) ? data.votings : [];
  }
  const list = readLS(LS_KEYS.votings, null);
  if (!list) { writeLS(LS_KEYS.votings, DEFAULT_VOTINGS); return DEFAULT_VOTINGS; }
  return list;
}

async function createVoting(actor, payload) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    await callApi("createVoting", payload);
    return;
  }
  const cleanOpts = (payload.options || []).map(o => o.trim()).filter(Boolean);
  if (cleanOpts.length < 2) throw new Error("Minimal harus ada 2 pilihan voting.");
  const votes = {};
  cleanOpts.forEach((_, idx) => { votes[String(idx)] = 0; });
  const list = await getVotings();
  list.unshift({
    id: "vote-" + Date.now(),
    category: payload.category || "Umum",
    question: payload.question.trim(),
    options: cleanOpts,
    visiMisi: (payload.visiMisi || []).map(v => v.trim()).filter(Boolean),
    votes,
    voters: {},
    isOpen: true,
    createdBy: actor.username,
    createdAt: Date.now()
  });
  writeLS(LS_KEYS.votings, list);
}

async function castVote(member, votingId, optionIndex) {
  if (!member || !member.uid) throw new Error("Silakan login untuk ikut voting.");
  if (isSheetsConfigured()) {
    await callApi("castVote", { votingId, optionIndex });
    return;
  }
  const list = await getVotings();
  const target = list.find(v => v.id === votingId);
  if (!target) throw new Error("Voting tidak ditemukan.");
  if (!target.isOpen) throw new Error("Voting sudah ditutup.");
  target.voters = target.voters || {};
  if (target.voters[member.uid] !== undefined) throw new Error("Kamu sudah memilih di voting ini.");
  target.votes = target.votes || {};
  const key = String(optionIndex);
  target.votes[key] = (target.votes[key] || 0) + 1;
  target.voters[member.uid] = Number(optionIndex);
  writeLS(LS_KEYS.votings, list);
}

async function toggleVotingStatus(actor, votingId) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    await callApi("toggleVoting", { votingId });
    return;
  }
  const list = await getVotings();
  const target = list.find(v => v.id === votingId);
  if (target) { target.isOpen = !target.isOpen; writeLS(LS_KEYS.votings, list); }
}

async function deleteVoting(actor, votingId) {
  requireAdmin(actor);
  if (isSheetsConfigured()) {
    await callApi("deleteVoting", { votingId });
    return;
  }
  writeLS(LS_KEYS.votings, (await getVotings()).filter(v => v.id !== votingId));
}

window.VRX_APP = {
  getMode,
  isKetuaYayasan,
  isUserAdmin,
  registerMember,
  loginMember,
  logoutMember,
  getCurrentMember,
  updateMemberProfile,
  listAllMembers,
  createAdminAccount,
  updateMemberRole,
  getAnnouncements,
  addAnnouncement,
  deleteAnnouncement,
  getEvents,
  addEvent,
  deleteEvent,
  getVotings,
  createVoting,
  castVote,
  toggleVotingStatus,
  deleteVoting
};
})();
