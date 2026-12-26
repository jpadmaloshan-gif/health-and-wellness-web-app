
const el = (q) => document.querySelector(q);
const els = (q) => document.querySelectorAll(q);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


function showToast(msg, type = "info") {
  let toastBox = el("#toastBox");
  if (!toastBox) {
    toastBox = document.createElement("div");
    toastBox.id = "toastBox";
    toastBox.style.cssText = `
      position:fixed;bottom:20px;right:20px;z-index:9999;
      display:flex;flex-direction:column;gap:8px;`;
    document.body.appendChild(toastBox);
  }
  const toast = document.createElement("div");
  toast.textContent = msg;
  toast.style.cssText = `
    padding:10px 14px;border-radius:8px;font-size:14px;
    background:${type === "error" ? "#ff4444" : type === "success" ? "#22c55e" : "#333"};
    color:white;box-shadow:0 2px 8px rgba(0,0,0,0.2);opacity:0;transform:translateY(10px);
    transition:all .3s ease;`;
  toastBox.appendChild(toast);
  requestAnimationFrame(() => { toast.style.opacity = "1"; toast.style.transform = "translateY(0)"; });
  setTimeout(() => {
    toast.style.opacity = "0"; toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}


function showLoader(show = true) {
  let loader = el("#globalLoader");
  if (!loader && show) {
    loader = document.createElement("div");
    loader.id = "globalLoader";
    loader.innerHTML = `<div class="spinner"></div>`;
    loader.style.cssText = `
      position:fixed;top:0;left:0;width:100%;height:100%;
      display:flex;align-items:center;justify-content:center;
      background:rgba(0,0,0,0.4);z-index:9998;`;
    document.body.appendChild(loader);
  } else if (loader && !show) loader.remove();
}


const API = {
  base: "",
  get token() { return localStorage.getItem("hm_token"); },
  set token(v) { if (v) localStorage.setItem("hm_token", v); else localStorage.removeItem("hm_token"); },
  headers(auth = true) {
    const h = { "Content-Type": "application/json" };
    if (auth && this.token) h["Authorization"] = `Bearer ${this.token}`;
    return h;
  },
  async get(path) {
    showLoader(true);
    const r = await fetch(path, { headers: this.headers(true) });
    showLoader(false);
    return r.json();
  },
  async post(path, body, auth = true) {
    showLoader(true);
    const r = await fetch(path, { method: "POST", headers: this.headers(auth), body: JSON.stringify(body) });
    showLoader(false);
    return r.json();
  },
  async put(path, body) {
    showLoader(true);
    const r = await fetch(path, { method: "PUT", headers: this.headers(true), body: JSON.stringify(body) });
    showLoader(false);
    return r.json();
  },
  async del(path) {
    showLoader(true);
    const r = await fetch(path, { method: "DELETE", headers: this.headers(true) });
    showLoader(false);
    return r.json();
  }
};


async function login(username, password) {
  try {
    const res = await API.post("/api/auth/login", { username, password }, false);
    if (res.token) {
      API.token = res.token;
      localStorage.setItem("hm_role", res.role);
      showToast("Login successful ✅", "success");
      return { ok: true, role: res.role };
    } else {
      showToast(res.error || "Login failed", "error");
      return { ok: false };
    }
  } catch (e) {
    showToast(e.message, "error");
    return { ok: false };
  }
}

async function signup(username, password, name, signupCode = "0000") {
  try {
    const res = await API.post("/api/auth/signup", { username, password, name, signupCode }, false);
    if (res.token) {
      API.token = res.token;
      showToast("Account created 🎉", "success");
      return { ok: true };
    } else {
      showToast(res.error || "Signup failed", "error");
      return { ok: false };
    }
  } catch (e) {
    showToast(e.message, "error");
    return { ok: false };
  }
}


async function fetchProfile() {
  const res = await API.get("/api/profile");
  return res.user || null;
}
async function updateProfile(data) {
  const res = await API.put("/api/profile", data);
  showToast("Profile updated ✅", "success");
  return res;
}


async function addReminder(type, text, time) {
  const r = await API.post("/api/reminders", { type, text, time });
  showToast("Reminder added ⏰", "success");
  return r;
}
async function getReminders() {
  const r = await API.get("/api/reminders");
  return r.reminders || [];
}
async function deleteReminder(id) {
  await API.del("/api/reminders/" + id);
  showToast("Reminder deleted 🗑️", "success");
  renderReminders();
}


async function getTips() {
  const r = await API.get("/api/tips", false);
  return r.tips || [];
}
async function addTip(text) {
  const r = await API.post("/api/tips", { text });
  showToast("Tip added 💡", "success");
  return r;
}


async function chatMessage(message) {
  const r = await API.post("/api/chat", { message });
  return r.reply;
}


document.addEventListener("DOMContentLoaded", () => {

  const themeToggle = el("#themeToggle");
  if (themeToggle) {
    const saved = localStorage.getItem("hm_theme") || "light";
    document.body.dataset.theme = saved;
    themeToggle.textContent = saved === "dark" ? "Light" : "Dark";
    themeToggle.onclick = () => {
      const next = document.body.dataset.theme === "dark" ? "light" : "dark";
      document.body.dataset.theme = next;
      localStorage.setItem("hm_theme", next);
      themeToggle.textContent = next === "dark" ? "Light" : "Dark";
      showToast(`Switched to ${next} mode 🌗`);
    };
  }

 
  const dq = el("#dailyQuote");
  if (dq) {
    getTips().then((tips) => {
      dq.textContent = tips.length
        ? tips[Math.floor(Math.random() * tips.length)].text
        : "Stay positive, stay healthy 💪";
    });
  }


  const loginBtn = el("#btnLogin");
  if (loginBtn) {
    loginBtn.onclick = async () => {
      const u = el("#loginUsername").value.trim();
      const p = el("#loginPassword").value.trim();
      if (!u || !p) return showToast("Enter all fields", "error");
      const res = await login(u, p);
      if (res.ok) window.location.href = "profile.html";
    };
  }


  const sendBtn = el("#btnSend");
  if (sendBtn) {
    sendBtn.onclick = () => chatSendFlow();
    el("#chatInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") chatSendFlow();
    });
  }

 
  const adminAdd = el("#btnAdminAdd");
  if (adminAdd) {
    adminAdd.onclick = async () => {
      const tip = prompt("Enter new health tip:");
      if (!tip) return;
      await addTip(tip);
      renderAdminTips();
    };
    renderAdminTips();
  }
});


async function chatSendFlow() {
  const input = el("#chatInput");
  const val = input.value.trim();
  if (!val) return;
  appendChat("user", val);
  input.value = "";
  appendChat("bot", "🤖 typing...");
  await sleep(1000);
  const reply = await chatMessage(val);
  replaceLastBot(reply);
}

function appendChat(who, text) {
  const stream = el("#chatStream");
  const div = document.createElement("div");
  div.className = `bubble ${who}`;
  div.textContent = text;
  stream.appendChild(div);
  stream.scrollTop = stream.scrollHeight;
}
function replaceLastBot(text) {
  const stream = el("#chatStream");
  const bots = stream.querySelectorAll(".bubble.bot");
  const last = bots[bots.length - 1];
  if (last) last.textContent = text;
}


async function renderReminders() {
  const container = el("#adminTips") || el("#remindersContainer");
  if (!container) return;
  const rems = await getReminders();
  container.innerHTML = "";
  if (!rems.length) return (container.innerHTML = "<div class='muted'>No reminders</div>");
  rems.forEach((r) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="flex-between">
        <div>
          <strong>${r.type}</strong> — ${r.text}
          <div class="muted">${new Date(r.time).toLocaleString()}</div>
        </div>
        <button class="btn ghost" onclick="deleteReminder(${r.id})">🗑</button>
      </div>`;
    container.appendChild(card);
  });
}

async function renderAdminTips() {
  const box = el("#adminTips");
  if (!box) return;
  const tips = await getTips();
  box.innerHTML = "";
  tips.forEach((t) => {
    const div = document.createElement("div");
    div.className = "card";
    div.textContent = t.text;
    box.appendChild(div);
  });
}


document.addEventListener("DOMContentLoaded", () => {
  const chatStream = document.getElementById("chatStream");
  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.getElementById("btnSend");
  const typingIndicator = document.getElementById("typingIndicator");

  function addMessage(text, sender = "bot") {
    const msg = document.createElement("div");
    msg.classList.add("bubble", sender);
    msg.innerText = text;
    chatStream.appendChild(msg);
    chatStream.scrollTop = chatStream.scrollHeight;
  }

  async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    addMessage(message, "user");
    chatInput.value = "";
    typingIndicator.style.display = "block";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
      const data = await response.json();
      typingIndicator.style.display = "none";
      addMessage(data.reply, "bot");
    } catch (error) {
      typingIndicator.style.display = "none";
      addMessage("⚠️ Error: Could not reach the AI server.", "bot");
    }
  }

  sendBtn.addEventListener("click", sendMessage);
  chatInput.addEventListener("keypress", e => {
    if (e.key === "Enter") sendMessage();
  });
});

async function chatSendFlow() {
  const input = el("#chatInput");
  const val = input.value.trim();
  if (!val) return;
  appendChat("user", val);
  input.value = "";
  appendChat("bot", "🤖 typing...");
  await sleep(1000);
  const reply = await chatMessage(val);
  replaceLastBot(reply);
 
  
  if (typeof speakText === 'function') {
    speakText(reply);
  }
}