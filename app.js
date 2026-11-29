/* ============================================================
   app.js — SafeRoute Application Logic
   Vanilla JS, zero dependencies, zero build tools.
   ============================================================ */

"use strict";

// ── STATE ──────────────────────────────────────────────────
const state = {
  lang: "en",
  isNight: false,
  travelMode: "walking",
  prefs: { wellLit: false, activePublic: false, accessibleTransport: false, stepFree: false, helpPoints: false },
  origin: null,
  dest: null,
  originCustom: "",
  destCustom: "",
  reports: [],
  tickets: [],
  metrics: {},
  vault: [],
  computedRoutes: [],
  selectedRouteIdx: 0,
  journeyActive: false,
  journeyRouteIdx: 0,
  checkpointIdx: 0,
  simInterval: null,
  checkinInterval: null,
  checkinSecondsLeft: 1500,
  demoMode: false,
  liteMode: false,
  highContrast: false,
  reducedMotion: false,
  stepFreeGlobal: false,
  activePartner: "all",
  speechUtterance: null,
};

// ── INIT ───────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  state.reports = initReports();
  state.tickets = initTickets();
  state.metrics = initMetrics();
  state.vault   = initVault();

  populateLocationDropdowns();
  renderReports();
  renderClinics();
  renderSkilling();
  renderVault();
  renderDashboard();
  applyI18n();
  startCheckinTimer();
  setupEventListeners();
});

// ── LOCATION DROPDOWNS ─────────────────────────────────────
function populateLocationDropdowns() {
  ["origin-select", "dest-select"].forEach((id, idx) => {
    const sel = document.getElementById(id);
    sel.innerHTML = "";
    PUNE_LOCATIONS.forEach((loc, i) => {
      const opt = document.createElement("option");
      opt.value = loc.id;
      opt.textContent = loc.label;
      if (idx === 0 && i === 0) opt.selected = true;
      if (idx === 1 && i === 4) opt.selected = true;
      sel.appendChild(opt);
    });
    state[idx === 0 ? "origin" : "dest"] = PUNE_LOCATIONS[idx === 0 ? 0 : 4].id;
  });
}

// ── EVENT LISTENERS ────────────────────────────────────────
function setupEventListeners() {
  // Main tabs
  document.getElementById("tab-commuter").addEventListener("click",  () => switchMainTab("commuter"));
  document.getElementById("tab-dashboard").addEventListener("click", () => switchMainTab("dashboard"));

  // Language
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      document.querySelectorAll(".lang-btn").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed","false"); });
      btn.classList.add("active"); btn.setAttribute("aria-pressed","true");
      document.documentElement.setAttribute("data-lang", state.lang);
      applyI18n();
    });
  });

  // Utility
  document.getElementById("lite-mode-btn").addEventListener("click", toggleLiteMode);
  document.getElementById("quick-hide-btn").addEventListener("click", activateQuickHide);
  document.getElementById("decoy-restore-btn").addEventListener("click", restoreFromDecoy);
  document.getElementById("api-key-btn").addEventListener("click", () => showModal("api-key-modal"));
  document.getElementById("add-key-inline-btn")?.addEventListener("click", () => showModal("api-key-modal"));
  document.getElementById("badge-dismiss-btn")?.addEventListener("click", () => document.getElementById("map-key-badge").hidden = true);

  // API Key modal
  document.getElementById("api-modal-close").addEventListener("click",    () => hideModal("api-key-modal"));
  document.getElementById("api-modal-cancel-btn").addEventListener("click",() => hideModal("api-key-modal"));
  document.getElementById("api-key-save-btn").addEventListener("click", saveApiKey);
  document.getElementById("api-key-clear-btn").addEventListener("click", clearApiKey);

  // Accessibility
  document.getElementById("listen-route-btn").addEventListener("click", listenToRoute);
  document.getElementById("high-contrast-btn").addEventListener("click", toggleHighContrast);
  document.getElementById("reduced-motion-btn").addEventListener("click", toggleReducedMotion);
  document.getElementById("step-free-global-btn").addEventListener("click", toggleStepFreeGlobal);
  document.querySelectorAll(".a11y-size-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".a11y-size-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.documentElement.setAttribute("data-text-size", btn.dataset.size);
    });
  });

  // Swap
  document.getElementById("swap-btn").addEventListener("click", swapOriginDest);

  // Origin / Dest selects
  document.getElementById("origin-select").addEventListener("change", e => {
    state.origin = e.target.value;
    toggleCustomInput("origin", e.target.value === "custom");
  });
  document.getElementById("dest-select").addEventListener("change", e => {
    state.dest = e.target.value;
    toggleCustomInput("dest", e.target.value === "custom");
  });
  document.getElementById("origin-custom").addEventListener("input", e => { state.originCustom = e.target.value; });
  document.getElementById("dest-custom").addEventListener("input",  e => { state.destCustom  = e.target.value; });

  // Travel mode
  document.querySelectorAll(".mode-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-pill").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed","false"); });
      btn.classList.add("active"); btn.setAttribute("aria-pressed","true");
      state.travelMode = btn.dataset.mode;
    });
  });

  // Day/Night
  document.getElementById("day-btn").addEventListener("click", () => setDayNight(false));
  document.getElementById("night-btn").addEventListener("click", () => setDayNight(true));

  // Prefs
  document.querySelectorAll(".pref-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const pref = btn.dataset.pref;
      state.prefs[pref] = !state.prefs[pref];
      btn.classList.toggle("active", state.prefs[pref]);
      btn.setAttribute("aria-pressed", String(state.prefs[pref]));
      if (state.computedRoutes.length) recomputeAndRender();
    });
  });

  // Compare Routes
  document.getElementById("compare-routes-btn").addEventListener("click", compareRoutes);

  // Community tabs
  document.querySelectorAll(".comm-tab").forEach(tab => {
    tab.addEventListener("click", () => switchCommTab(tab));
  });

  // Report modal
  document.getElementById("add-report-btn").addEventListener("click",    () => showModal("report-modal"));
  document.getElementById("report-modal-close").addEventListener("click",() => hideModal("report-modal"));
  document.getElementById("report-cancel-btn").addEventListener("click", () => hideModal("report-modal"));
  document.getElementById("report-submit-btn").addEventListener("click", submitReport);

  // Journey simulator
  document.getElementById("sim-close-btn").addEventListener("click", closeJourneySim);
  document.getElementById("sim-play-btn").addEventListener("click",  startJourneySim);
  document.getElementById("sim-pause-btn").addEventListener("click", pauseJourneySim);
  document.getElementById("sim-next-btn").addEventListener("click",  nextCheckpoint);
  document.getElementById("sim-reset-btn").addEventListener("click", resetJourneySim);
  document.getElementById("sim-read-btn").addEventListener("click",  readCheckpointAloud);
  document.getElementById("sim-demo-mode").addEventListener("change", e => { state.demoMode = e.target.checked; });
  document.getElementById("navigate-live-btn").addEventListener("click", navigateLive);

  // Check-in
  document.getElementById("checkin-btn").addEventListener("click",       checkIn);
  document.getElementById("checkin-reset-btn").addEventListener("click", resetCheckinTimer);

  // Trusted Contact
  document.getElementById("copy-link-btn").addEventListener("click", () => {
    const inp = document.getElementById("trust-link-input");
    navigator.clipboard?.writeText(inp.value).catch(() => {});
    showToast("Link copied!");
  });
  document.getElementById("revoke-btn").addEventListener("click", () => {
    document.getElementById("trust-link-input").value = "[Access Revoked]";
    showToast("Access revoked.");
  });

  // Journey note
  document.getElementById("save-journey-note-btn").addEventListener("click", saveJourneyNote);
  document.getElementById("pocket-card-btn").addEventListener("click", showPocketCard);

  // Pocket Card modal
  document.getElementById("pocket-modal-close").addEventListener("click", () => hideModal("pocket-modal"));
  document.getElementById("pocket-close-btn").addEventListener("click",   () => hideModal("pocket-modal"));
  document.getElementById("pocket-copy-btn").addEventListener("click",    copyPocketCard);

  // Vault
  document.getElementById("vault-save-btn").addEventListener("click", saveVaultEntry);
  document.getElementById("vault-wipe-btn").addEventListener("click", wipeVault);

  // Dashboard
  document.querySelectorAll(".partner-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".partner-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.activePartner = btn.dataset.partner;
      renderTickets();
      renderModeration();
    });
  });

  // Keyboard trap for modals
  document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", e => { if (e.target === modal) { const id = modal.id; hideModal(id); } });
    modal.addEventListener("keydown", e => { if (e.key === "Escape") { const id = modal.id; hideModal(id); } });
  });
}

// ── MAIN TAB SWITCH ────────────────────────────────────────
function switchMainTab(view) {
  const isCommuter = view === "commuter";
  document.getElementById("view-commuter").hidden  = !isCommuter;
  document.getElementById("view-dashboard").hidden = isCommuter;
  document.getElementById("view-commuter").classList.toggle("active", isCommuter);
  document.getElementById("tab-commuter").classList.toggle("active", isCommuter);
  document.getElementById("tab-dashboard").classList.toggle("active", !isCommuter);
  document.getElementById("tab-commuter").setAttribute("aria-selected", String(isCommuter));
  document.getElementById("tab-dashboard").setAttribute("aria-selected", String(!isCommuter));
}

// ── COMMUNITY TAB SWITCH ───────────────────────────────────
function switchCommTab(clickedTab) {
  document.querySelectorAll(".comm-tab").forEach(t => {
    t.classList.remove("active");
    t.setAttribute("aria-selected","false");
  });
  clickedTab.classList.add("active");
  clickedTab.setAttribute("aria-selected","true");

  const panels = ["tab-reports","tab-clinics","tab-skilling","tab-vault"];
  const panelId = clickedTab.getAttribute("aria-controls");
  panels.forEach(id => { document.getElementById(id).hidden = id !== panelId; });
}

// ── CUSTOM INPUT TOGGLE ────────────────────────────────────
function toggleCustomInput(type, show) {
  const sel = document.getElementById(`${type}-select`);
  const inp = document.getElementById(`${type}-custom`);
  sel.style.borderRadius = show ? "14px 14px 0 0" : "";
  inp.hidden     = !show;
  inp.setAttribute("aria-hidden", String(!show));
  if (show) inp.focus();
}

// ── SWAP ───────────────────────────────────────────────────
function swapOriginDest() {
  const oSel = document.getElementById("origin-select");
  const dSel = document.getElementById("dest-select");
  [oSel.value, dSel.value] = [dSel.value, oSel.value];
  [state.origin, state.dest] = [state.dest, state.origin];
  [state.originCustom, state.destCustom] = [state.destCustom, state.originCustom];
  toggleCustomInput("origin", state.origin === "custom");
  toggleCustomInput("dest",   state.dest === "custom");
}

// ── DAY / NIGHT ────────────────────────────────────────────
function setDayNight(isNight) {
  state.isNight = isNight;
  document.getElementById("day-btn").classList.toggle("active", !isNight);
  document.getElementById("night-btn").classList.toggle("active", isNight);
  document.getElementById("day-btn").setAttribute("aria-pressed", String(!isNight));
  document.getElementById("night-btn").setAttribute("aria-pressed", String(isNight));
  if (state.computedRoutes.length) recomputeAndRender();
}

// ── COMPARE ROUTES ─────────────────────────────────────────
function compareRoutes() {
  const originLoc = resolveLocation("origin");
  const destLoc   = resolveLocation("dest");
  if (!originLoc || !destLoc) { showToast("Please select both origin and destination."); return; }
  if (originLoc.id === destLoc.id) { showToast("Origin and destination cannot be the same."); return; }

  recomputeAndRender();
  updateMap(originLoc, destLoc, ROUTE_TEMPLATES[state.selectedRouteIdx]);
}

function resolveLocation(type) {
  const id = state[type];
  if (id === "custom") {
    const custom = state[`${type}Custom`].trim();
    if (!custom) return null;
    return { id: "custom", label: custom, mapQuery: custom };
  }
  return PUNE_LOCATIONS.find(l => l.id === id) || null;
}

function recomputeAndRender() {
  const scored = ROUTE_TEMPLATES.map(route => ({
    ...route,
    score: computeRouteScore(route, state.reports, state.isNight, state.prefs),
    etaDisplay: getEta(route),
  }));
  scored.sort((a, b) => b.score - a.score);
  state.computedRoutes = scored;
  renderRouteCards(scored);
}

function getEta(route) {
  if (state.travelMode === "walking")  return `${route.etaWalking} min walk`;
  if (state.travelMode === "transit")  return `${route.etaTransit} min transit`;
  return `${route.etaDriving} min drive`;
}

// ── RENDER ROUTE CARDS ─────────────────────────────────────
function renderRouteCards(routes) {
  const container = document.getElementById("routes-container");
  container.innerHTML = "";

  routes.forEach((route, idx) => {
    const isTop = idx === 0;
    const scoreColor = getScoreColor(route.score);
    const scoreDesc  = getScoreLabel(route.score);
    const card = document.createElement("div");
    card.className = `route-card${isTop ? " top-pick" : ""}${state.selectedRouteIdx === idx ? " selected" : ""}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `${route.name}, Condition Score ${route.score}`);

    // SVG Score Ring
    const r = 30, circ = 2 * Math.PI * r;
    const fill = circ - (route.score / 100) * circ;
    const svgRing = `
      <svg class="score-ring-svg" width="72" height="72" viewBox="0 0 72 72" role="img" aria-label="Score ${route.score}">
        <circle cx="36" cy="36" r="${r}" fill="none" stroke="#E8E2D9" stroke-width="6"/>
        <circle class="score-ring-circle" cx="36" cy="36" r="${r}" fill="none" stroke="${scoreColor}" stroke-width="6"
          stroke-linecap="round" transform="rotate(-90 36 36)"
          stroke-dasharray="${circ}" stroke-dashoffset="${fill}"/>
        <text x="36" y="34" text-anchor="middle" class="score-num" fill="${scoreColor}" font-weight="800" font-size="15">${route.score}</text>
        <text x="36" y="46" text-anchor="middle" class="score-label-txt" fill="#78746C" font-size="7">/ 100</text>
      </svg>`;

    const pillsHtml = route.pills.map(p => `<span class="condition-pill">${p}</span>`).join("");

    card.innerHTML = `
      <div class="route-card-header">
        <div class="route-score-ring">${svgRing}</div>
        <div class="route-card-info">
          <div class="route-name">${route.name}</div>
          <div class="route-desc">${route.description}</div>
          <div class="route-eta">🕐 ${route.etaDisplay} &nbsp;•&nbsp; <span style="color:${scoreColor};font-weight:700">${scoreDesc}</span></div>
        </div>
      </div>
      <div class="route-pills">${pillsHtml}</div>
      <div class="route-card-actions">
        <button class="btn-primary btn-green start-journey-btn" data-idx="${idx}" aria-label="Start journey on ${route.name}">🟢 Start Journey</button>
        <button class="btn-primary btn-blue open-maps-btn" data-idx="${idx}" aria-label="Open ${route.name} in Google Maps">🗺 Google Maps ↗️</button>
        <button class="btn-sm btn-green-light listen-route-card-btn" data-idx="${idx}" aria-label="Listen to route conditions">🔊 Listen</button>
      </div>`;

    card.addEventListener("click", e => {
      if (!e.target.closest("button")) selectRoute(idx);
    });
    card.addEventListener("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("button")) {
        e.preventDefault(); selectRoute(idx);
      }
    });

    container.appendChild(card);
  });

  // Attach route action buttons
  container.querySelectorAll(".start-journey-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); startJourney(+btn.dataset.idx); });
  });
  container.querySelectorAll(".open-maps-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); openGoogleMaps(+btn.dataset.idx); });
  });
  container.querySelectorAll(".listen-route-card-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); speakRoute(state.computedRoutes[+btn.dataset.idx]); });
  });

  selectRoute(0);
}

function selectRoute(idx) {
  state.selectedRouteIdx = idx;
  document.querySelectorAll(".route-card").forEach((c, i) => {
    c.classList.toggle("selected", i === idx);
  });
  if (state.computedRoutes[idx]) {
    const originLoc = resolveLocation("origin");
    const destLoc   = resolveLocation("dest");
    if (originLoc && destLoc) updateMap(originLoc, destLoc, state.computedRoutes[idx]);
  }
}

// ── MAP ────────────────────────────────────────────────────
function updateMap(origin, dest, route) {
  const iframe = document.getElementById("map-iframe");
  const placeholder = document.getElementById("map-placeholder");
  const badge = document.getElementById("map-key-badge");

  const dirFlag = { walking: "w", transit: "r", driving: "d" }[state.travelMode] || "w";
  let src;

  if (MAPS_EMBED_API_KEY) {
    src = `https://www.google.com/maps/embed/v1/directions?key=${MAPS_EMBED_API_KEY}&origin=${encodeURIComponent(origin.mapQuery)}&destination=${encodeURIComponent(dest.mapQuery)}&waypoints=${encodeURIComponent(route.waypoint)}&mode=${state.travelMode === "transit" ? "transit" : state.travelMode}`;
    badge.hidden = true;
  } else {
    src = `https://maps.google.com/maps?saddr=${encodeURIComponent(origin.mapQuery)}&daddr=${encodeURIComponent(dest.mapQuery)}&dirflg=${dirFlag}&t=m&ie=UTF8&output=embed`;
    badge.hidden = false;
  }

  placeholder.style.display = "none";
  iframe.src = src;
  iframe.style.display = "block";
}

function placePreviewMap(mapQuery) {
  const iframe = document.getElementById("map-iframe");
  const placeholder = document.getElementById("map-placeholder");
  placeholder.style.display = "none";
  iframe.style.display = "block";
  if (MAPS_EMBED_API_KEY) {
    iframe.src = `https://www.google.com/maps/embed/v1/place?key=${MAPS_EMBED_API_KEY}&q=${encodeURIComponent(mapQuery)}`;
  } else {
    iframe.src = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=m&ie=UTF8&output=embed`;
  }
  // Scroll map into view
  document.getElementById("map-workspace").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ── OPEN GOOGLE MAPS ───────────────────────────────────────
function openGoogleMaps(idx) {
  const route = state.computedRoutes[idx];
  if (!route) return;
  const origin = resolveLocation("origin");
  const dest   = resolveLocation("dest");
  if (!origin || !dest) return;
  const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin.mapQuery)}&destination=${encodeURIComponent(dest.mapQuery)}&waypoints=${encodeURIComponent(route.waypoint)}&travelmode=${state.travelMode}&dir_action=navigate`;
  window.open(url, "_blank", "noopener,noreferrer");
}

// ── NAVIGATE LIVE (from Simulator) ─────────────────────────
function navigateLive() {
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  openGoogleMaps(state.journeyRouteIdx);
}

// ── JOURNEY SIMULATOR ──────────────────────────────────────
function startJourney(idx) {
  state.journeyRouteIdx = idx;
  state.checkpointIdx   = 0;
  state.journeyActive   = true;

  const route = state.computedRoutes[idx];
  document.getElementById("sim-route-title").textContent = route.name;
  const sv = document.getElementById("sim-score-value");
  sv.textContent = route.score;
  sv.style.color = getScoreColor(route.score);
  document.getElementById("sim-score-desc").textContent = getScoreLabel(route.score);
  document.getElementById("sim-score-desc").style.color = getScoreColor(route.score);
  document.getElementById("esc-corridor").textContent   = route.name;

  const sim = document.getElementById("journey-simulator");
  sim.hidden = false;
  sim.removeAttribute("hidden");
  sim.scrollIntoView({ behavior: "smooth", block: "start" });

  renderCheckpoint(0);
  updateProgress(0);
}

function renderCheckpoint(cpIdx) {
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  const cp = route.checkpoints[cpIdx];
  document.getElementById("checkpoint-icon").textContent  = cp.icon;
  document.getElementById("checkpoint-label").textContent = cp.label;
  document.getElementById("checkpoint-note").textContent  = cp.note;
  updateProgress((cpIdx / (route.checkpoints.length - 1)) * 100);

  const eta = state.travelMode === "walking" ? route.etaWalking : state.travelMode === "transit" ? route.etaTransit : route.etaDriving;
  const remaining = Math.round(eta * (1 - cpIdx / (route.checkpoints.length - 1)));
  document.getElementById("sim-eta-value").textContent = `${remaining} min`;
}

function updateProgress(pct) {
  const fill = document.getElementById("sim-progress-fill");
  fill.style.width = `${pct}%`;
  fill.parentElement.setAttribute("aria-valuenow", Math.round(pct));
}

function startJourneySim() {
  if (state.simInterval) return;
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  const totalMs = (state.demoMode ? 15000 : 60000);
  const stepMs  = totalMs / (route.checkpoints.length - 1);

  state.simInterval = setInterval(() => {
    if (state.checkpointIdx < route.checkpoints.length - 1) {
      state.checkpointIdx++;
      renderCheckpoint(state.checkpointIdx);
      if (document.getElementById("sim-read-btn").dataset.reading === "true") readCheckpointAloud();
    } else {
      clearInterval(state.simInterval);
      state.simInterval = null;
    }
  }, stepMs);
}

function pauseJourneySim() {
  clearInterval(state.simInterval);
  state.simInterval = null;
}

function nextCheckpoint() {
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  if (state.checkpointIdx < route.checkpoints.length - 1) {
    state.checkpointIdx++;
    renderCheckpoint(state.checkpointIdx);
  }
}

function resetJourneySim() {
  pauseJourneySim();
  state.checkpointIdx = 0;
  renderCheckpoint(0);
}

function closeJourneySim() {
  pauseJourneySim();
  document.getElementById("journey-simulator").hidden = true;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// ── CHECK-IN TIMER ─────────────────────────────────────────
function startCheckinTimer() {
  state.checkinSecondsLeft = 1500;
  renderCheckinTimer();
  state.checkinInterval = setInterval(() => {
    state.checkinSecondsLeft--;
    renderCheckinTimer();
    if (state.checkinSecondsLeft <= 0) {
      clearInterval(state.checkinInterval);
      triggerMissedCheckin();
    }
  }, 1000);
}

function renderCheckinTimer() {
  const m = Math.floor(state.checkinSecondsLeft / 60);
  const s = state.checkinSecondsLeft % 60;
  document.getElementById("checkin-timer").textContent = `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}

function checkIn() {
  document.getElementById("checkin-missed").hidden = true;
  state.checkinSecondsLeft = 1500;
  renderCheckinTimer();
  showToast("✅ Checked in! Timer reset.");
}

function resetCheckinTimer() {
  state.checkinSecondsLeft = 1500;
  renderCheckinTimer();
  document.getElementById("checkin-missed").hidden = true;
}

function triggerMissedCheckin() {
  document.getElementById("checkin-missed").hidden = false;
  document.getElementById("checkin-missed").removeAttribute("hidden");
}

// ── WEB SPEECH API ─────────────────────────────────────────
function listenToRoute() {
  if (!window.speechSynthesis) { showToast("Web Speech API not available in this browser."); return; }
  const route = state.computedRoutes[state.selectedRouteIdx];
  if (!route) { showToast("Compare routes first to listen to conditions."); return; }
  speakRoute(route);
}

function speakRoute(route) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const text = `${route.name}. Condition Score: ${route.score} out of 100. ${getScoreLabel(route.score)}. ${route.pills.join(". ")}. Disclaimer: Scores reflect community reports, not a guarantee of safety.`;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "en-IN";
  utt.rate = 0.9;
  window.speechSynthesis.speak(utt);
}

function readCheckpointAloud() {
  if (!window.speechSynthesis) return;
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  const cp = route.checkpoints[state.checkpointIdx];
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(`${cp.label}. ${cp.note}`);
  utt.lang = "en-IN";
  utt.rate = 0.9;
  document.getElementById("sim-read-btn").dataset.reading = "true";
  utt.onend = () => { document.getElementById("sim-read-btn").dataset.reading = "false"; };
  window.speechSynthesis.speak(utt);
}

// ── LITE MODE ──────────────────────────────────────────────
function toggleLiteMode() {
  state.liteMode = !state.liteMode;
  document.body.classList.toggle("lite-mode", state.liteMode);
  document.getElementById("lite-badge").hidden = !state.liteMode;
  document.getElementById("lite-mode-btn").setAttribute("aria-pressed", String(state.liteMode));
}

// ── HIGH CONTRAST ──────────────────────────────────────────
function toggleHighContrast() {
  state.highContrast = !state.highContrast;
  document.documentElement.setAttribute("data-theme", state.highContrast ? "high-contrast" : "light");
  const btn = document.getElementById("high-contrast-btn");
  btn.setAttribute("aria-pressed", String(state.highContrast));
}

// ── REDUCED MOTION ─────────────────────────────────────────
function toggleReducedMotion() {
  state.reducedMotion = !state.reducedMotion;
  document.documentElement.setAttribute("data-reduced-motion", String(state.reducedMotion));
  const btn = document.getElementById("reduced-motion-btn");
  btn.setAttribute("aria-pressed", String(state.reducedMotion));
}

// ── STEP FREE GLOBAL ───────────────────────────────────────
function toggleStepFreeGlobal() {
  state.stepFreeGlobal = !state.stepFreeGlobal;
  state.prefs.stepFree = state.stepFreeGlobal;
  const btn = document.getElementById("step-free-global-btn");
  btn.setAttribute("aria-pressed", String(state.stepFreeGlobal));
  btn.classList.toggle("active-filter", state.stepFreeGlobal);

  // Sync pref chip
  const chip = document.querySelector(".pref-chip[data-pref='stepFree']");
  if (chip) {
    chip.classList.toggle("active", state.stepFreeGlobal);
    chip.setAttribute("aria-pressed", String(state.stepFreeGlobal));
  }
  if (state.computedRoutes.length) recomputeAndRender();
}

// ── QUICK HIDE ─────────────────────────────────────────────
function activateQuickHide() {
  document.getElementById("decoy-screen").hidden = false;
  document.getElementById("decoy-screen").removeAttribute("hidden");
  document.getElementById("decoy-screen").setAttribute("aria-hidden","false");
  document.getElementById("app-wrapper").style.visibility = "hidden";
}

function restoreFromDecoy() {
  document.getElementById("decoy-screen").hidden = true;
  document.getElementById("decoy-screen").setAttribute("aria-hidden","true");
  document.getElementById("app-wrapper").style.visibility = "";
}

// ── REPORTS ────────────────────────────────────────────────
function renderReports() {
  const list = document.getElementById("reports-list");
  list.innerHTML = "";
  const active = state.reports.filter(r => r.status !== "dismissed");
  if (!active.length) {
    list.innerHTML = "<p style='color:var(--color-meta);padding:1rem'>No active reports. Be the first to report!</p>";
    return;
  }

  active.forEach(report => {
    const remaining = daysUntilExpiry(report);
    if (remaining <= 0) return;
    const icon = { "Broken Streetlight":"💡","Harassment Hotspot":"⚠️","Broken Footpath":"🧱","Isolated Stretch":"🌑","Inaccessible Transit":"♿" }[report.category] || "📌";
    const corridorName = { route_a:"Well-Lit Arterial", route_b:"Transit Feeder", route_c:"Inner Shortcut" }[report.corridor] || report.corridor;

    const card = document.createElement("div");
    card.className = "report-card";
    card.dataset.id = report.id;
    card.innerHTML = `
      <div class="report-category-badge">
        <span class="report-icon">${icon}</span>
        <span class="report-cat-label">${report.category}</span>
      </div>
      <div class="report-info">
        <div class="report-header">
          <span class="report-title">${report.category}</span>
          <span class="report-verify-badge ${report.status === "verified" ? "verified-badge" : "pending-badge"}">
            ${report.status === "verified" ? "✅ Community Verified" : "⏳ Pending Moderation"}
          </span>
          <span class="report-verify-badge pending-badge sev-${report.severity.toLowerCase()}">${report.severity} Severity</span>
        </div>
        ${report.note ? `<div class="report-note">${escapeHtml(report.note)}</div>` : ""}
        <div class="report-meta">
          <span>📍 ${corridorName}</span>
          <span>⏳ Expires in ${remaining} day${remaining !== 1 ? "s" : ""}</span>
          <span>👥 ${report.confirmations} confirmation${report.confirmations !== 1 ? "s" : ""}</span>
        </div>
      </div>
      <div class="report-actions">
        <button class="btn-sm btn-green confirm-btn" data-id="${report.id}" aria-label="Confirm this report">+1 Confirm</button>
        <span class="confirm-count">${report.confirmations} confirmed</span>
        <button class="btn-sm btn-outline flag-btn" data-id="${report.id}" aria-label="Flag for moderation" style="font-size:0.72rem">🚩 Flag</button>
      </div>`;

    card.querySelector(".confirm-btn").addEventListener("click", e => {
      e.stopPropagation();
      confirmReport(report.id);
    });
    card.querySelector(".flag-btn").addEventListener("click", e => {
      e.stopPropagation();
      flagReport(report.id);
    });

    list.appendChild(card);
  });
}

function confirmReport(id) {
  const r = state.reports.find(r => r.id === id);
  if (!r) return;
  r.confirmations++;
  saveReports(state.reports);
  if (state.computedRoutes.length) recomputeAndRender();
  renderReports();
  showToast("✅ Confirmation recorded! Route scores updated.");
}

function flagReport(id) {
  const r = state.reports.find(r => r.id === id);
  if (!r) return;
  r.status = "pending";
  saveReports(state.reports);
  renderReports();
  renderModeration();
  showToast("🚩 Report flagged for moderation.");
}

function submitReport() {
  const category = document.getElementById("report-category").value;
  const corridor  = document.getElementById("report-corridor").value;
  const severity  = document.getElementById("report-severity").value;
  const expiry    = +document.getElementById("report-expiry").value;
  const note      = document.getElementById("report-note").value.trim();

  const newReport = {
    id: "r" + Date.now(),
    corridor, category, severity, note,
    confirmations: 0,
    status: "pending",
    createdAt: Date.now(),
    expiryDays: expiry,
  };

  state.reports.unshift(newReport);
  saveReports(state.reports);
  hideModal("report-modal");
  renderReports();
  renderModeration();
  if (state.computedRoutes.length) recomputeAndRender();
  showToast("✅ Report submitted! Zero-PII: your identity is not attached.");
}

// ── CLINICS ────────────────────────────────────────────────
function renderClinics() {
  const list = document.getElementById("clinics-list");
  list.innerHTML = "";
  VERIFIED_CLINICS.forEach(clinic => {
    const card = document.createElement("div");
    card.className = "clinic-card";
    card.innerHTML = `
      <div class="clinic-header">
        <div>
          <div class="clinic-name">${clinic.name}</div>
          <div class="clinic-type">📍 ${clinic.type} &nbsp;•&nbsp; ${clinic.address}</div>
        </div>
        <span class="hours-badge">${clinic.hours}</span>
      </div>
      <div class="clinic-meta">
        <strong>📞 ${clinic.phone}</strong><br>
        <strong>Verification:</strong> ${clinic.verificationSource} &nbsp;•&nbsp; <strong>Updated:</strong> ${clinic.lastUpdated}
      </div>
      <div class="clinic-actions">
        <button class="btn-sm btn-green-light preview-map-btn" data-query="${escapeAttr(clinic.mapQuery)}">🗺 Preview on Map</button>
        <button class="btn-sm btn-blue directions-btn" data-query="${escapeAttr(clinic.mapQuery)}">↗ Directions</button>
      </div>
      <details class="next-steps-details">
        <summary>📋 Next Steps &amp; Support Pathways</summary>
        <div class="next-steps-body">${escapeHtml(clinic.nextSteps)}</div>
      </details>`;

    card.querySelector(".preview-map-btn").addEventListener("click", () => placePreviewMap(clinic.mapQuery));
    card.querySelector(".directions-btn").addEventListener("click", () => {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clinic.mapQuery)}`, "_blank", "noopener");
    });
    list.appendChild(card);
  });
}

// ── SKILLING HUBS ──────────────────────────────────────────
function renderSkilling() {
  const list = document.getElementById("skilling-list");
  list.innerHTML = "";
  SKILLING_HUBS.forEach(hub => {
    const card = document.createElement("div");
    card.className = "skilling-card";
    const programsHtml = hub.programs.map(p => `<span class="program-tag">${p}</span>`).join("");
    card.innerHTML = `
      <div class="skilling-header">
        <div>
          <div class="skilling-name">${hub.name}</div>
          <div class="skilling-type">${hub.type} &nbsp;•&nbsp; ${hub.address}</div>
        </div>
        <div class="skilling-scores">
          <span class="score-chip score-chip-day">☀️ ${hub.dayScore}</span>
          <span class="score-chip score-chip-night">🌙 ${hub.nightScore}</span>
        </div>
      </div>
      <div class="skilling-meta"><strong>Verification:</strong> ${hub.verificationSource} &nbsp;•&nbsp; ${hub.lastUpdated}</div>
      <div class="programs-list">${programsHtml}</div>
      <button class="btn-sm btn-green-light plan-route-btn" data-query="${escapeAttr(hub.mapQuery)}">🗺 Plan SafeRoute Here</button>`;

    card.querySelector(".plan-route-btn").addEventListener("click", () => {
      // Set as destination
      const dSel = document.getElementById("dest-select");
      dSel.value = "custom";
      state.dest = "custom";
      state.destCustom = hub.address;
      toggleCustomInput("dest", true);
      document.getElementById("dest-custom").value = hub.address;
      switchMainTab("commuter");
      showToast(`📍 "${hub.name}" set as destination. Click Compare Routes!`);
    });

    list.appendChild(card);
  });
}

// ── VAULT ──────────────────────────────────────────────────
function saveVaultEntry() {
  const note = document.getElementById("vault-note-input").value.trim();
  if (!note) return;
  const retention = +document.getElementById("vault-retention-select").value;
  const entry = {
    id: "v" + Date.now(),
    note,
    retention,
    createdAt: Date.now(),
  };
  state.vault.unshift(entry);
  saveVault(state.vault);
  document.getElementById("vault-note-input").value = "";
  renderVault();
  showToast("🔒 Saved locally. Never uploaded.");
}

function renderVault() {
  const list = document.getElementById("vault-list");
  list.innerHTML = "";

  // Auto-delete expired
  const now = Date.now();
  state.vault = state.vault.filter(e => {
    if (e.retention === 0) return true;
    const ageMs = now - e.createdAt;
    const ageDays = ageMs / 86400000;
    return ageDays < e.retention;
  });
  saveVault(state.vault);

  if (!state.vault.length) {
    list.innerHTML = "<p style='color:var(--color-meta);padding:0.5rem'>No entries yet. All notes stored locally on your device only.</p>";
    return;
  }

  state.vault.forEach(entry => {
    const item = document.createElement("div");
    item.className = "vault-entry";
    const time = new Date(entry.createdAt).toLocaleString();
    const retLabel = entry.retention === 0 ? "Keep until deleted" : `Auto-delete in ${entry.retention} day${entry.retention !== 1 ? "s" : ""}`;
    item.innerHTML = `
      <div class="vault-entry-header">
        <span class="vault-entry-time">${time}</span>
        <span class="vault-entry-retention">🗑 ${retLabel}</span>
      </div>
      <div class="vault-entry-note">${escapeHtml(entry.note)}</div>
      <div class="vault-entry-actions">
        <button class="btn-sm btn-green-light export-btn" data-id="${entry.id}">📤 Export</button>
        <button class="btn-sm btn-outline delete-btn" data-id="${entry.id}" style="color:var(--color-red)">🗑 Delete</button>
      </div>`;

    item.querySelector(".export-btn").addEventListener("click", () => exportVaultEntry(entry));
    item.querySelector(".delete-btn").addEventListener("click", () => deleteVaultEntry(entry.id));
    list.appendChild(item);
  });
}

function exportVaultEntry(entry) {
  const text = `SafeRoute Incident Record\nDate: ${new Date(entry.createdAt).toLocaleString()}\n\n${entry.note}`;
  const blob = new Blob([text], { type: "text/plain" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = `saferoute-incident-${entry.id}.txt`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

function deleteVaultEntry(id) {
  state.vault = state.vault.filter(e => e.id !== id);
  saveVault(state.vault);
  renderVault();
}

function wipeVault() {
  if (!confirm("Wipe ALL local incident records? This cannot be undone.")) return;
  state.vault = [];
  localStorage.removeItem("saferoute_vault");
  renderVault();
  showToast("🗑 All local records wiped.");
}

function saveJourneyNote() {
  const note = document.getElementById("journey-incident-note").value.trim();
  if (!note) return;
  const retention = +document.getElementById("journey-retention-select").value;
  const entry = { id: "jv" + Date.now(), note, retention, createdAt: Date.now() };
  state.vault.unshift(entry);
  saveVault(state.vault);
  document.getElementById("journey-incident-note").value = "";
  showToast("🔒 Note saved locally to Incident Vault.");
}

// ── POCKET CARD ────────────────────────────────────────────
function showPocketCard() {
  const route = state.computedRoutes[state.journeyRouteIdx] || state.computedRoutes[0];
  const origin = resolveLocation("origin");
  const dest   = resolveLocation("dest");

  const content = `
╔══════════════════════════════════╗
║   SAFEROUTE — OFFLINE POCKET CARD ║
╚══════════════════════════════════╝

🗺 ROUTE: ${route ? route.name : "—"}
📍 FROM:  ${origin ? origin.label : "—"}
📍 TO:    ${dest ? dest.label : "—"}
📊 SCORE: ${route ? route.score + "/100" : "—"}

──────────────────────────────────
🆘 EMERGENCY HELPLINES
──────────────────────────────────
📞 112  — All-Purpose Emergency
📞 1091 — Women's Helpline
📞 181  — Sakhi One-Stop Centre
📞 100  — Police
📞 108  — Ambulance

──────────────────────────────────
⚠ CONDITIONS ON THIS ROUTE:
${route ? route.pills.join("\n") : "—"}

──────────────────────────────────
NOTE: Scores reflect community
reports — not a safety guarantee.
──────────────────────────────────
  `.trim();

  document.getElementById("pocket-card-content").textContent = content;
  showModal("pocket-modal");
}

function copyPocketCard() {
  const content = document.getElementById("pocket-card-content").textContent;
  navigator.clipboard?.writeText(content).then(() => showToast("📋 Pocket card copied!"));
}

// ── API KEY ────────────────────────────────────────────────
function saveApiKey() {
  const val = document.getElementById("api-key-input").value.trim();
  MAPS_EMBED_API_KEY = val;
  localStorage.setItem("saferoute_embed_key", val);
  hideModal("api-key-modal");
  showToast(val ? "✅ API key saved. Reload maps to apply." : "API key cleared.");
}

function clearApiKey() {
  MAPS_EMBED_API_KEY = "";
  localStorage.removeItem("saferoute_embed_key");
  document.getElementById("api-key-input").value = "";
  hideModal("api-key-modal");
  showToast("🗑 API key cleared.");
}

// ── INSTITUTIONAL DASHBOARD ────────────────────────────────
function renderDashboard() {
  renderKPIs();
  renderTickets();
  renderModeration();
  renderChart();
}

function renderKPIs() {
  const m = state.metrics;
  document.getElementById("kpi-resolved").textContent   = m.reportsResolved;
  document.getElementById("kpi-time").textContent       = m.avgTimeToAction + " days";
  document.getElementById("kpi-hotspots").textContent   = m.hotspots;
  document.getElementById("kpi-confidence").textContent = m.confidenceIndex + "%";
  document.getElementById("kpi-referrals").textContent  = m.supportReferrals;
}

function renderTickets() {
  const list = document.getElementById("tickets-list");
  list.innerHTML = "";
  const filtered = state.activePartner === "all"
    ? state.tickets
    : state.tickets.filter(t => t.partner === state.activePartner);

  if (!filtered.length) {
    list.innerHTML = "<p style='color:var(--color-meta);font-size:0.84rem'>No tickets for this partner filter.</p>";
    return;
  }

  filtered.forEach(ticket => {
    const corridorName = { route_a:"Well-Lit Arterial", route_b:"Transit Feeder", route_c:"Inner Shortcut" }[ticket.corridor] || ticket.corridor;
    const item = document.createElement("div");
    item.className = `ticket-item${ticket.status === "Fixed" ? " ticket-fixed" : ""}`;
    item.innerHTML = `
      <div>
        <div class="ticket-category">${ticket.category}</div>
        <div class="ticket-corridor">${corridorName} &nbsp;•&nbsp; Ward: ${ticket.ward}</div>
        <div class="ticket-count">📋 ${ticket.count} corroborated report${ticket.count !== 1 ? "s" : ""}</div>
        ${ticket.count >= 3 ? `<span class="ticket-repeat">🔁 Repeat Hotspot</span>` : ""}
      </div>
      <select class="ticket-status-select" data-id="${ticket.id}" aria-label="Update status">
        <option${ticket.status==="Reported"?" selected":""}>Reported</option>
        <option${ticket.status==="Acknowledged"?" selected":""}>Acknowledged</option>
        <option${ticket.status==="Fixed"?" selected":""}>Fixed</option>
      </select>`;

    item.querySelector(".ticket-status-select").addEventListener("change", e => {
      updateTicketStatus(ticket.id, e.target.value);
    });
    list.appendChild(item);
  });
}

function updateTicketStatus(id, newStatus) {
  const ticket = state.tickets.find(t => t.id === id);
  if (!ticket) return;
  const wasFixed = ticket.status === "Fixed";
  ticket.status = newStatus;
  saveTickets(state.tickets);

  if (newStatus === "Fixed" && !wasFixed) {
    state.metrics.reportsResolved++;
    if (ticket.count >= 3) state.metrics.hotspots = Math.max(0, state.metrics.hotspots - 1);
    state.metrics.confidenceIndex = Math.min(100, state.metrics.confidenceIndex + 2);
    saveMetrics(state.metrics);
    renderKPIs();

    // Remove hazard penalty from commuter map: mark matched reports as verified+expired
    state.reports.forEach(r => {
      if (r.corridor === ticket.corridor && r.category === ticket.category) {
        r.expiryDays = 0; // expire immediately
      }
    });
    saveReports(state.reports);
    if (state.computedRoutes.length) recomputeAndRender();
    showToast("✅ Marked Fixed! Route scores & KPIs updated.");
  }
  renderTickets();
}

function renderModeration() {
  const list = document.getElementById("moderation-list");
  list.innerHTML = "";
  const pending = state.reports.filter(r => r.status === "pending");
  if (!pending.length) {
    list.innerHTML = "<p style='color:var(--color-meta);font-size:0.84rem'>No reports pending moderation.</p>";
    return;
  }

  pending.forEach(report => {
    const corridorName = { route_a:"Well-Lit Arterial", route_b:"Transit Feeder", route_c:"Inner Shortcut" }[report.corridor] || report.corridor;
    const item = document.createElement("div");
    item.className = "mod-item";
    item.innerHTML = `
      <div class="mod-info">
        <div class="mod-category">${report.category} — ${corridorName}</div>
        ${report.note ? `<div class="mod-note">"${escapeHtml(report.note)}"</div>` : ""}
        <div class="mod-actions">
          <button class="btn-sm btn-green approve-btn" data-id="${report.id}">✅ Approve &amp; Verify</button>
          <button class="btn-sm btn-outline dismiss-btn" data-id="${report.id}" style="color:var(--color-red)">✕ Dismiss</button>
        </div>
      </div>`;

    item.querySelector(".approve-btn").addEventListener("click", () => {
      approveReport(report.id);
    });
    item.querySelector(".dismiss-btn").addEventListener("click", () => {
      dismissReport(report.id);
    });
    list.appendChild(item);
  });
}

function approveReport(id) {
  const r = state.reports.find(r => r.id === id);
  if (!r) return;
  r.status = "verified";
  saveReports(state.reports);
  renderModeration();
  renderReports();
  if (state.computedRoutes.length) recomputeAndRender();
  showToast("✅ Report approved and activated on commuter map.");
}

function dismissReport(id) {
  const r = state.reports.find(r => r.id === id);
  if (!r) return;
  r.status = "dismissed";
  saveReports(state.reports);
  renderModeration();
  renderReports();
  showToast("🗑 Report dismissed.");
}

// ── SVG CHART ──────────────────────────────────────────────
function renderChart() {
  const container = document.getElementById("chart-container");
  const W = container.clientWidth || 600;
  const H = 180;
  const groups = CORRIDOR_READINESS;
  const cols = ["#0071E3","#16A34A","#D97757"];
  const barW = 18, groupGap = 60, startX = 60;

  let svgContent = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Corridor infrastructure readiness">`;

  // Grid lines
  [0, 25, 50, 75, 100].forEach(val => {
    const y = H - 30 - (val / 100) * (H - 50);
    svgContent += `<line x1="50" y1="${y}" x2="${W-10}" y2="${y}" stroke="#E8E2D9" stroke-width="1"/>`;
    svgContent += `<text x="45" y="${y+4}" text-anchor="end" font-size="10" fill="#78746C">${val}</text>`;
  });

  groups.forEach((g, gi) => {
    const gx = startX + gi * groupGap;
    const vals = [g.lighting, g.footpath, g.transit];
    vals.forEach((v, vi) => {
      const bh = (v / 100) * (H - 50);
      const bx = gx + vi * (barW + 4);
      const by = H - 30 - bh;
      svgContent += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" fill="${cols[vi]}" rx="4" aria-label="${g.label}: ${["Lighting","Footpath","Transit"][vi]} ${v}"/>`;
      svgContent += `<text x="${bx + barW/2}" y="${by - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="${cols[vi]}">${v}</text>`;
    });
    // Label
    const labelX = gx + barW + 4;
    const shortLabel = g.label.length > 18 ? g.label.slice(0,16) + "…" : g.label;
    svgContent += `<text x="${labelX}" y="${H-12}" text-anchor="middle" font-size="9" fill="#5F5D57" font-weight="600">${shortLabel}</text>`;
  });

  svgContent += "</svg>";
  container.innerHTML = svgContent;
}

// ── I18N ───────────────────────────────────────────────────
function applyI18n() {
  const t = I18N[state.lang] || I18N.en;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (t[key]) el.textContent = t[key];
  });
}

// ── MODALS ─────────────────────────────────────────────────
function showModal(id) {
  const modal = document.getElementById(id);
  modal.hidden = false;
  modal.removeAttribute("hidden");
  const firstFocusable = modal.querySelector("button, input, select, textarea, [tabindex]");
  if (firstFocusable) firstFocusable.focus();
}

function hideModal(id) {
  document.getElementById(id).hidden = true;
}

// ── TOAST NOTIFICATION ─────────────────────────────────────
let toastTimeout;
function showToast(msg) {
  let toast = document.getElementById("saferoute-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "saferoute-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    Object.assign(toast.style, {
      position: "fixed", bottom: "1.5rem", left: "50%",
      transform: "translateX(-50%) translateY(20px)",
      background: "rgba(20,20,19,0.92)",
      color: "#FFF", padding: "0.65rem 1.4rem",
      borderRadius: "999px", fontSize: "0.86rem",
      fontWeight: "600", zIndex: "9999",
      backdropFilter: "blur(12px)",
      transition: "all 0.3s cubic-bezier(0.22,1,0.36,1)",
      opacity: "0", pointerEvents: "none",
    });
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = "1";
  toast.style.transform = "translateX(-50%) translateY(0)";
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(20px)";
  }, 3200);
}

// ── HELPERS ────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function escapeAttr(str) {
  return String(str).replace(/"/g,"&quot;");
}

