// ------- BASIC STEP HANDLING -------

const stepLanding  = document.getElementById("step-landing");
const stepAccount  = document.getElementById("step-account");
const stepProfile  = document.getElementById("step-profile");
const stepSections = document.getElementById("step-sections");
const stepPlanner  = document.getElementById("step-planner");

const steps = [stepLanding, stepAccount, stepProfile, stepSections, stepPlanner];

function showStep(stepEl) {
  steps.forEach((s) => {
    if (!s) return;
    if (s === stepEl) {
      s.classList.add("active");
      s.classList.remove("hidden");
    } else {
      s.classList.remove("active");
      s.classList.add("hidden");
    }
  });
}

// ------- STORAGE (email-based user data) -------

const STORAGE_KEY = "plannerUsers";
let currentEmail = null;

function loadUsers() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : {};
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function setCurrentEmail(email) {
  currentEmail = email;
  localStorage.setItem("currentEmail", email);
}

function getCurrentEmail() {
  if (currentEmail) return currentEmail;
  const fromStorage = localStorage.getItem("currentEmail");
  currentEmail = fromStorage || null;
  return currentEmail;
}

// ------- HEADER NAME + BIRTHDAY BANNER -------

const plannerForTextMain = document.getElementById("plannerForTextMain");
const displayNameSpan    = document.getElementById("displayName");
const birthdayBanner     = document.getElementById("birthdayBanner");
const confettiContainer  = document.getElementById("confetti");

function applyProfileToHeader(profile) {
  const nameToShow = profile?.nickname || profile?.fullName || "Student";

  if (plannerForTextMain) {
    plannerForTextMain.innerHTML =
      `This planner is for: <span id="displayName">${nameToShow}</span>`;
  }

  const newDisplaySpan = document.getElementById("displayName");
  if (newDisplaySpan) {
    newDisplaySpan.textContent = nameToShow;
  }
}

function checkBirthdayAndShowGreeting(profile) {
  if (!birthdayBanner || !profile || !profile.birthday) return;

  const today = new Date();
  const [year, month, day] = profile.birthday.split("-");
  if (!month || !day) return;

  const isBirthday =
    today.getMonth() + 1 === Number(month) &&
    today.getDate()       === Number(day);

  if (isBirthday) {
    const name = profile.nickname || profile.fullName || "you";
    birthdayBanner.innerHTML =
      `Happy Birthday, <strong>${name}</strong>! 🎉<br>` +
      `May Allah fill your year with barakah, ease, and beautiful opportunities.`;
    birthdayBanner.classList.add("show");
    if (confettiContainer) confettiContainer.classList.add("show");
  } else {
    birthdayBanner.classList.remove("show");
    if (confettiContainer) confettiContainer.classList.remove("show");
  }
}

// ------- CONFETTI INIT (cute pastel) -------

function initConfetti() {
  if (!confettiContainer) return;
  confettiContainer.innerHTML = "";

  const colors = ["#ffd6e8", "#ffe4b8", "#e1f5ff", "#e5d9ff", "#c8f7dc"];
  const pieceCount = 80;

  for (let i = 0; i < pieceCount; i++) {
    const piece = document.createElement("div");
    piece.classList.add("confetti-piece");
    piece.style.left = Math.random() * 100 + "%";
    piece.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
    piece.style.background = colors[i % colors.length];
    confettiContainer.appendChild(piece);
  }
}

// ------- BUTTONS & FORMS -------

const startBtn          = document.getElementById("startBtn");
const accountForm       = document.getElementById("accountForm");
const authEmailInput    = document.getElementById("authEmailInput");

const profileForm       = document.getElementById("profileForm");
const fullNameInput     = document.getElementById("fullNameInput");
const nicknameInput     = document.getElementById("nicknameInput");
const icInput           = document.getElementById("icInput");
const phoneInput        = document.getElementById("phoneInput");
const birthdayInput     = document.getElementById("birthdayInput");
const addressInput      = document.getElementById("addressInput");
const schoolInput       = document.getElementById("schoolInput");

const plannerForTextSetup = document.getElementById("plannerForIntro");
const toPlannerBtn        = document.getElementById("toPlannerBtn");

// Landing -> Account
if (startBtn) {
  startBtn.addEventListener("click", () => {
    showStep(stepAccount);
  });
}

// Account (email only) -> Profile or Sections (login)
if (accountForm) {
  accountForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = (authEmailInput.value || "").trim().toLowerCase();
    if (!email) {
      alert("Please enter your email.");
      return;
    }

    const modeInput = document.querySelector('input[name="authMode"]:checked');
    const mode = modeInput ? modeInput.value : "signup";

    const users = loadUsers();

    if (mode === "signup") {
      if (users[email]) {
        alert("This email already has an account. Please choose Log in.");
        return;
      }
      users[email] = {
        email,
        profile: null,
        createdAt: new Date().toISOString(),
      };
      saveUsers(users);
      setCurrentEmail(email);

      if (profileForm) profileForm.reset();
      showStep(stepProfile);
    } else {
      // login
      if (!users[email]) {
        alert("No account found for this email. Please sign up first.");
        return;
      }
      setCurrentEmail(email);
      const profile = users[email].profile;

      if (profile && fullNameInput) {
        // pre-fill profile
        fullNameInput.value = profile.fullName || "";
        nicknameInput.value = profile.nickname || "";
        icInput.value       = profile.icNumber || "";
        phoneInput.value    = profile.phone || "";
        birthdayInput.value = profile.birthday || "";
        addressInput.value  = profile.address || "";
        schoolInput.value   = profile.school || "";

        applyProfileToHeader(profile);
        if (plannerForTextSetup) {
          const name = profile.nickname || profile.fullName || "Student";
          plannerForTextSetup.textContent = `This planner is for: ${name}`;
        }
        checkBirthdayAndShowGreeting(profile);
        showStep(stepSections);
      } else {
        showStep(stepProfile);
      }
    }
  });
}

// Profile -> Sections
if (profileForm) {
  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = getCurrentEmail();
    if (!email) {
      alert("Something went wrong. Please sign in again.");
      showStep(stepAccount);
      return;
    }

    const users = loadUsers();
    const user = users[email] || { email };

    const profile = {
      fullName: (fullNameInput.value || "").trim(),
      nickname: (nicknameInput.value || "").trim(),
      icNumber: (icInput.value || "").trim(),
      phone:    (phoneInput.value || "").trim(),
      birthday: birthdayInput.value || "",
      address:  (addressInput.value || "").trim(),
      school:   (schoolInput.value || "").trim(),
    };

    user.profile = profile;
    user.updatedAt = new Date().toISOString();
    users[email] = user;
    saveUsers(users);

    const nameForText = profile.nickname || profile.fullName || "Student";
    if (plannerForTextSetup) {
      plannerForTextSetup.textContent = `This planner is for: ${nameForText}`;
    }

    applyProfileToHeader(profile);
    checkBirthdayAndShowGreeting(profile);

    showStep(stepSections);
  });
}

// Sections -> Planner
if (toPlannerBtn) {
  toPlannerBtn.addEventListener("click", () => {
    showStep(stepPlanner);

    // check birthday again when entering planner
    const email = getCurrentEmail();
    const users = loadUsers();
    const user = users[email];
    if (user && user.profile) {
      checkBirthdayAndShowGreeting(user.profile);
    }
  });
}

// ------- CUSTOM SECTION LIST -------

const customSectionInput = document.getElementById("customSectionInput");
const addSectionBtn      = document.getElementById("addSectionBtn");
const customSectionList  = document.getElementById("customSectionList");

if (addSectionBtn && customSectionInput && customSectionList) {
  addSectionBtn.addEventListener("click", () => {
    const text = customSectionInput.value.trim();
    if (!text) return;

    const li = document.createElement("li");
    li.textContent = text;
    customSectionList.appendChild(li);

    customSectionInput.value = "";
  });
}

// ------- WATER TRACKER DOTS -------

document.querySelectorAll(".water-dot").forEach((dot) => {
  dot.addEventListener("click", () => {
    dot.classList.toggle("filled");
  });
});

/* ---- CUSTOM PLANNER DATE (saved by email user) ---- */

const plannerDateInput = document.getElementById("plannerDateInput");

function loadPlannerDate() {
  const email = getCurrentEmail();
  if (!email || !plannerDateInput) return;

  const users = loadUsers();
  const user = users[email];

  if (user && user.plannerDate) {
    plannerDateInput.value = user.plannerDate;
  } else {
    // default -> today
    const today = new Date().toISOString().split("T")[0];
    plannerDateInput.value = today;
  }
}

function savePlannerDate() {
  const email = getCurrentEmail();
  if (!email) return;

  const users = loadUsers();
  const user = users[email] || {};
  user.plannerDate = plannerDateInput.value;
  users[email] = user;
  saveUsers(users);
}

if (plannerDateInput) {
  plannerDateInput.addEventListener("change", savePlannerDate);
}

document.addEventListener("DOMContentLoaded", loadPlannerDate);

/* ----------------- ZIKR: USER CUSTOM LIST ----------------- */

function loadUserZikr() {
  const stored = localStorage.getItem("userZikrList");
  return stored ? JSON.parse(stored) : [];
}

function saveUserZikr(list) {
  localStorage.setItem("userZikrList", JSON.stringify(list));
}

function renderUserZikr() {
  const userZikrListEl = document.getElementById("userZikrList");
  if (!userZikrListEl) return;

  userZikrListEl.innerHTML = "";
  const zikrItems = loadUserZikr();

  if (zikrItems.length === 0) {
    userZikrListEl.innerHTML =
      '<li style="opacity: 0.7;">No custom zikr yet. Add one above 🌸</li>';
    return;
  }

  zikrItems.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${item.text}</strong><br />
      ${item.meaning ? item.meaning : ""}
      <div style="text-align:right; margin-top:4px;">
        <button type="button" class="small-delete-btn" data-index="${index}">Remove</button>
      </div>
    `;
    userZikrListEl.appendChild(li);
  });

  userZikrListEl.querySelectorAll(".small-delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = e.target.getAttribute("data-index");
      const arr = loadUserZikr();
      arr.splice(idx, 1);
      saveUserZikr(arr);
      renderUserZikr();
    });
  });
}

/* ----------------- DU'A: USER CUSTOM LIST ----------------- */

function loadUserDua() {
  const stored = localStorage.getItem("userDuaList");
  return stored ? JSON.parse(stored) : [];
}

function saveUserDua(list) {
  localStorage.setItem("userDuaList", JSON.stringify(list));
}

function renderUserDua() {
  const userDuaListEl = document.getElementById("userDuaList");
  if (!userDuaListEl) return;

  userDuaListEl.innerHTML = "";
  const duaItems = loadUserDua();

  if (duaItems.length === 0) {
    userDuaListEl.innerHTML =
      '<li style="opacity: 0.7;">No custom du’a added yet 🌙</li>';
    return;
  }

  duaItems.forEach((item, index) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${item.text}</strong><br>
      ${item.meaning ? `<em>${item.meaning}</em>` : ""}
      <div style="text-align:right;">
        <button type="button" class="small-delete-btn" data-index="${index}">Remove</button>
      </div>
    `;
    userDuaListEl.appendChild(li);
  });

  userDuaListEl.querySelectorAll(".small-delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = btn.getAttribute("data-index");
      const arr = loadUserDua();
      arr.splice(idx, 1);
      saveUserDua(arr);
      renderUserDua();
    });
  });
}

/* ----------------- QUOTES DATA ----------------- */

const studyQuotes = [
  "Small progress is still progress. Keep going.",
  "Study because your future deserves the best version of you.",
  "Discipline beats motivation — show up even when it’s hard.",
  "One page today is better than zero pages forever.",
  "Don’t wait to feel ready. Start, then grow.",
  "Success is built from consistent boring days.",
  "If it doesn’t challenge you, it won’t change you.",
  "Your only competition is yesterday’s you.",
  "A little studying every day beats cramming in panic.",
  "You’re capable of more than you think."
];

const lifeQuotes = [
  "Sometimes what you lose is teaching you what you need.",
  "Healing takes time — and that is okay.",
  "Your journey is not meant to look like anyone else’s.",
  "Peace begins when you stop forcing what isn’t meant for you.",
  "Gratitude turns what you have into enough.",
  "Life is tough, but so are you.",
  "Trust the timing — some things need patience to bloom.",
  "You don’t have to be perfect to be worthy.",
  "Let go of what drains you and hold on to what grows you.",
  "Better days always start with one brave decision."
];

const encouragementQuotes = [
  "You’re doing your best, even on days you feel slow.",
  "Don’t underestimate how far you’ve already come.",
  "It’s okay to rest — it doesn’t mean you’re giving up.",
  "You matter more than your mistakes.",
  "Keep your heart steady — better days are coming.",
  "You’re allowed to outgrow people, places, and versions of yourself.",
  "Even when you doubt yourself, you’re getting stronger.",
  "You are worthy of love, peace, and good things.",
  "Things will fall into place — give them time.",
  "You’re not alone. You’re going to be okay."
];

const islamicQuotes = [
  "Allah’s plan is always better than your expectations.",
  "What is written for you will reach you, even if it’s beneath two mountains.",
  "Your heart finds real peace only in remembering Allah.",
  "Allah never leaves you empty — He replaces, He heals, He restores.",
  "The delay is not a denial; it’s Allah preparing something better.",
  "Sabr is beautiful because its reward is promised by Allah.",
  "When Allah closes a door, He opens a better one — trust Him.",
  "You lose nothing when you place your trust in Allah.",
  "Every hardship has a purpose, even if you don’t see it yet.",
  "A peaceful heart is a heart that surrenders to Allah.",
  "Dua can change what you thought was impossible.",
  "Even a broken heart can shine when it remembers Allah.",
  "Allah hears you even when your lips don’t move.",
  "The closer you are to Allah, the calmer your world becomes.",
  "Allah’s mercy is greater than your fears and mistakes."
];

function showRandomQuote(quotesArray, elementId) {
  const el = document.getElementById(elementId);
  if (!el || !quotesArray.length) return;
  const idx = Math.floor(Math.random() * quotesArray.length);
  el.textContent = quotesArray[idx];
}

/* ----------------- PLANNER TABS (Daily / Zikr / Du'a / Solat + Quotes) ----------------- */

const tabButtons        = document.querySelectorAll(".tab-btn");
const dailyView         = document.getElementById("dailyView");
const zikrView          = document.getElementById("zikrView");
const duaView           = document.getElementById("duaView");
const solatView         = document.getElementById("solatView");
const studyQuotesView   = document.getElementById("studyQuotesView");
const lifeQuotesView    = document.getElementById("lifeQuotesView");
const encouragementView = document.getElementById("encouragementView");
const islamicQuotesView = document.getElementById("islamicQuotesView");

function showPlannerView(viewName) {
  if (dailyView) dailyView.style.display = "none";
  if (zikrView) zikrView.style.display = "none";
  if (duaView) duaView.style.display = "none";
  if (solatView) solatView.style.display = "none";
  if (studyQuotesView) studyQuotesView.style.display = "none";
  if (lifeQuotesView) lifeQuotesView.style.display = "none";
  if (encouragementView) encouragementView.style.display = "none";
  if (islamicQuotesView) islamicQuotesView.style.display = "none";

  tabButtons.forEach((btn) => btn.classList.remove("active"));

  if (viewName === "daily" && dailyView) {
    dailyView.style.display = "block";
  } else if (viewName === "zikr" && zikrView) {
    zikrView.style.display = "block";
  } else if (viewName === "dua" && duaView) {
    duaView.style.display = "block";
  } else if (viewName === "solat" && solatView) {
    solatView.style.display = "block";
  } else if (viewName === "studyQuotes" && studyQuotesView) {
    studyQuotesView.style.display = "block";
  } else if (viewName === "lifeQuotes" && lifeQuotesView) {
    lifeQuotesView.style.display = "block";
  } else if (viewName === "encouragement" && encouragementView) {
    encouragementView.style.display = "block";
  } else if (viewName === "islamicQuotes" && islamicQuotesView) {
    islamicQuotesView.style.display = "block";
  }

  tabButtons.forEach((btn) => {
    if (btn.getAttribute("data-view") === viewName) {
      btn.classList.add("active");
    }
  });
}

// initial: show daily
showPlannerView("daily");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.getAttribute("data-view");
    if (!view) return;
    showPlannerView(view);
  });
});

/* ----------------- INIT THINGS ON DOM READY ----------------- */

document.addEventListener("DOMContentLoaded", () => {
  // Confetti
  initConfetti();

  // Zikr & Du'a custom lists
  renderUserZikr();
  renderUserDua();

  // First quote for each section
  showRandomQuote(studyQuotes, "studyQuoteText");
  showRandomQuote(lifeQuotes, "lifeQuoteText");
  showRandomQuote(encouragementQuotes, "encouragementQuoteText");
  showRandomQuote(islamicQuotes, "islamicQuoteText");

  const studyBtn         = document.getElementById("studyQuoteNextBtn");
  const lifeBtn          = document.getElementById("lifeQuoteNextBtn");
  const encouragementBtn = document.getElementById("encouragementQuoteNextBtn");
  const islamicBtn       = document.getElementById("islamicQuoteNextBtn");

  if (studyBtn) {
    studyBtn.addEventListener("click", () =>
      showRandomQuote(studyQuotes, "studyQuoteText")
    );
  }
  if (lifeBtn) {
    lifeBtn.addEventListener("click", () =>
      showRandomQuote(lifeQuotes, "lifeQuoteText")
    );
  }
  if (encouragementBtn) {
    encouragementBtn.addEventListener("click", () =>
      showRandomQuote(encouragementQuotes, "encouragementQuoteText")
    );
  }
  if (islamicBtn) {
    islamicBtn.addEventListener("click", () =>
      showRandomQuote(islamicQuotes, "islamicQuoteText")
    );
  }
});

/* ----------------- SOLAT TUTORIAL TABS ----------------- */

const solatTabButtons = document.querySelectorAll(".solat-tab-btn");
const solatPanels     = document.querySelectorAll(".solat-panel");

function showSolat(prayerName) {
  solatPanels.forEach((panel) => panel.classList.remove("active"));
  solatTabButtons.forEach((btn) => btn.classList.remove("active"));

  const targetPanel = document.getElementById("solat-" + prayerName);
  if (targetPanel) {
    targetPanel.classList.add("active");
  }

  solatTabButtons.forEach((btn) => {
    if (btn.getAttribute("data-prayer") === prayerName) {
      btn.classList.add("active");
    }
  });
}

// default: Fajr
showSolat("fajr");

solatTabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const prayerName = btn.getAttribute("data-prayer");
    showSolat(prayerName);
  });
});
