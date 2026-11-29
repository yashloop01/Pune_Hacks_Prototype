/* ============================================================
   app.js — SafeRoute Application Logic
   Vanilla JS, zero dependencies, zero build tools.
   ============================================================ */

"use strict";

// ── STATE ──────────────────────────────────────────────────
const state = {
  lang: "en",
  timeOfDay: "day", // "morning" | "day" | "evening" | "night"
  isNight: false,
  travelMode: "walking", // "walking" | "transit" | "auto" | "driving"
  viaStopover: "none",
  prefs: {
    wellLit: false,
    activePublic: false,
    accessibleTransport: false,
    stepFree: false,
    helpPoints: false,
    avoidIsolated: false,
    openShops24x7: false,
    cctvPatrolled: false,
    womenFriendlyStops: false,
    mainArterial: false,
  },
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
  isSpeaking: false,
  activePartner: "all",
  reportFilter: "all",
  reportSearch: "",
  reportSort: "confirmed",
  confirmedReportIds: new Set(),
  expandedReportIds: new Set(),
  highlightedCorridor: null,
};

// ── CRISP INLINE SVG ICONS (Zero Emojis) ──────────────────
const SVG_ICONS = {
  streetlight: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  harassment:  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  footpath:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19L8 5"/><path d="M16 5l4 14"/><path d="M12 5v2"/><path d="M12 11v2"/><path d="M12 17v2"/></svg>`,
  transit:     `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M8 21l2-4"/><path d="M16 21l-2-4"/></svg>`,
  isolated:    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  walk:        `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4" r="1.5"/><path d="M13 7l-2 5 3 3-1 6"/><path d="M9 11l2-4 3 1 2 3"/></svg>`,
  alert:       `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  check:       `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  wheelchair:  `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="1.5"/><path d="M12 8v5l4 2v4"/><path d="M9 11h5"/><circle cx="10" cy="17" r="4"/></svg>`,
  camera:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  bolt:        `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  moon:        `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  clock:       `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  play:        `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>`,
  extLink:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>`,
  volume:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  mapPin:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  flag:        `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  thumbsUp:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z"/></svg>`,
};

// ── INIT ───────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  state.reports = initReports();
  state.tickets = initTickets();
  state.metrics = initMetrics();
  state.vault   = initVault();

  try {
    const savedConf = JSON.parse(localStorage.getItem("saferoute_confirmed_ids") || "[]");
    state.confirmedReportIds = new Set(savedConf);
  } catch {
    state.confirmedReportIds = new Set();
  }

  const keyInp = document.getElementById("api-key-input");
  if (keyInp && MAPS_EMBED_API_KEY) keyInp.value = MAPS_EMBED_API_KEY;

  populateLocationDropdowns();
  populateViaDropdown();
  renderReports();
  renderClinics();
  renderSkilling();
  renderVault();
  renderDashboard();
  applyI18n();
  startCheckinTimer();
  setupEventListeners();
  compareRoutes(); // Show live scored routes + map on initial load
});

// ── DROPDOWNS ──────────────────────────────────────────────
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

function populateViaDropdown() {
  const sel = document.getElementById("via-select");
  if (!sel) return;
  sel.innerHTML = "";
  VIA_STOPOVERS.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v.id;
    opt.textContent = v.label;
    sel.appendChild(opt);
  });
  state.viaStopover = "none";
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
      document.querySelectorAll(".lang-btn").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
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
  document.getElementById("badge-dismiss-btn")?.addEventListener("click", () => { document.getElementById("map-key-badge").hidden = true; });

  // API Key modal
  document.getElementById("api-modal-close").addEventListener("click",     () => hideModal("api-key-modal"));
  document.getElementById("api-modal-cancel-btn").addEventListener("click",() => hideModal("api-key-modal"));
  document.getElementById("api-key-save-btn").addEventListener("click", saveApiKey);
  document.getElementById("api-key-clear-btn").addEventListener("click", clearApiKey);

  // Accessibility (Monochrome Top Bar)
  document.getElementById("listen-route-btn").addEventListener("click", toggleListenToRoute);
  document.getElementById("high-contrast-btn").addEventListener("click", toggleHighContrast);
  document.getElementById("reduced-motion-btn").addEventListener("click", toggleReducedMotion);
  document.getElementById("step-free-global-btn").addEventListener("click", toggleStepFreeGlobal);
  document.querySelectorAll(".a11y-size-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".a11y-size-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      document.documentElement.setAttribute("data-text-size", btn.dataset.size);
    });
  });

  // Swap & Trip Selectors
  document.getElementById("swap-btn").addEventListener("click", swapOriginDest);
  document.getElementById("origin-select").addEventListener("change", e => {
    state.origin = e.target.value;
    toggleCustomInput("origin", e.target.value === "custom");
  });
  document.getElementById("dest-select").addEventListener("change", e => {
    state.dest = e.target.value;
    toggleCustomInput("dest", e.target.value === "custom");
  });
  document.getElementById("via-select")?.addEventListener("change", e => {
    state.viaStopover = e.target.value;
    if (state.computedRoutes.length) recomputeAndRender();
  });
  document.getElementById("origin-custom").addEventListener("input", e => { state.originCustom = e.target.value; });
  document.getElementById("dest-custom").addEventListener("input",   e => { state.destCustom  = e.target.value; });

  // Travel Mode (4 modes: walking, transit, auto, driving)
  document.querySelectorAll(".mode-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-pill").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      state.travelMode = btn.dataset.mode;
      if (state.computedRoutes.length) recomputeAndRender();
    });
  });

  // Time-of-Day (4 slots: morning, day, evening, night)
  document.querySelectorAll(".day-night-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      setTimeOfDay(btn.dataset.time || "day");
    });
  });

  // Expanded Route Preferences (10 chips)
  document.querySelectorAll(".pref-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const pref = btn.dataset.pref;
      state.prefs[pref] = !state.prefs[pref];
      btn.classList.toggle("active", state.prefs[pref]);
      btn.setAttribute("aria-pressed", String(state.prefs[pref]));
      if (pref === "stepFree") {
        state.stepFreeGlobal = state.prefs.stepFree;
        const gBtn = document.getElementById("step-free-global-btn");
        if (gBtn) {
          gBtn.setAttribute("aria-pressed", String(state.stepFreeGlobal));
          gBtn.classList.toggle("active", state.stepFreeGlobal);
        }
      }
      if (state.computedRoutes.length) recomputeAndRender();
      renderReports();
    });
  });

  // Compare Routes
  document.getElementById("compare-routes-btn").addEventListener("click", compareRoutes);

  // Community tabs
  document.querySelectorAll(".comm-tab").forEach(tab => {
    tab.addEventListener("click", () => switchCommTab(tab));
  });

  // Community Reports Toolbar (Filter, Search, Sort)
  document.querySelectorAll(".rfilter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".rfilter-pill").forEach(p => {
        p.classList.remove("active");
        p.setAttribute("aria-pressed", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-pressed", "true");
      state.reportFilter = pill.dataset.cat;
      renderReports();
    });
  });
  document.getElementById("reports-search")?.addEventListener("input", e => {
    state.reportSearch = e.target.value.trim().toLowerCase();
    renderReports();
  });
  document.getElementById("reports-sort")?.addEventListener("change", e => {
    state.reportSort = e.target.value;
    renderReports();
  });

  // Report modal
  document.getElementById("add-report-btn").addEventListener("click",     () => showModal("report-modal"));
  document.getElementById("report-modal-close").addEventListener("click", () => hideModal("report-modal"));
  document.getElementById("report-cancel-btn").addEventListener("click",  () => hideModal("report-modal"));
  document.getElementById("report-submit-btn").addEventListener("click",  submitReport);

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
    showToast("Link copied to clipboard.");
  });
  document.getElementById("revoke-btn").addEventListener("click", () => {
    document.getElementById("trust-link-input").value = "[Access Revoked]";
    showToast("Trusted contact access revoked.");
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

  // Modal keyboard & backdrop close
  document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", e => { if (e.target === modal) hideModal(modal.id); });
    modal.addEventListener("keydown", e => { if (e.key === "Escape") hideModal(modal.id); });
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
    t.setAttribute("aria-selected", "false");
  });
  clickedTab.classList.add("active");
  clickedTab.setAttribute("aria-selected", "true");

  const panels = ["tab-reports", "tab-clinics", "tab-skilling", "tab-vault"];
  const panelId = clickedTab.getAttribute("aria-controls");
  panels.forEach(id => { document.getElementById(id).hidden = id !== panelId; });
}

// ── CUSTOM INPUT TOGGLE ────────────────────────────────────
function toggleCustomInput(type, show) {
  const sel = document.getElementById(`${type}-select`);
  const inp = document.getElementById(`${type}-custom`);
  sel.style.borderRadius = show ? "14px 14px 0 0" : "";
  inp.hidden = !show;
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
  document.getElementById("origin-custom").value = state.originCustom;
  document.getElementById("dest-custom").value = state.destCustom;
  toggleCustomInput("origin", state.origin === "custom");
  toggleCustomInput("dest",   state.dest === "custom");
  if (state.computedRoutes.length) compareRoutes();
}

// ── TIME OF DAY (4 SLOTS) ──────────────────────────────────
function setTimeOfDay(timeSlot) {
  state.timeOfDay = timeSlot;
  state.isNight = isDarkWindow(timeSlot);
  document.querySelectorAll(".day-night-btn").forEach(btn => {
    const active = btn.dataset.time === timeSlot;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if (state.computedRoutes.length) recomputeAndRender();
  renderReports();
}

// ── COMPARE ROUTES ─────────────────────────────────────────
function compareRoutes() {
  const originLoc = resolveLocation("origin");
  const destLoc   = resolveLocation("dest");
  if (!originLoc || !destLoc) { showToast("Please select both origin and destination."); return; }
  if (originLoc.id !== "custom" && originLoc.id === destLoc.id) {
    showToast("Origin and destination cannot be the same.");
    return;
  }

  recomputeAndRender();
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
  const selectedRouteId = state.computedRoutes[state.selectedRouteIdx]?.id || null;
  const scored = ROUTE_TEMPLATES.map(route => ({
    ...route,
    score: computeRouteScore(route, state.reports, state.timeOfDay, state.prefs, state.viaStopover),
    etaDisplay: getEta(route),
    dynamicPills: buildDynamicPills(route, state.prefs, state.viaStopover),
  }));
  scored.sort((a, b) => b.score - a.score);
  state.computedRoutes = scored;

  const preservedIdx = selectedRouteId ? Math.max(0, scored.findIndex(r => r.id === selectedRouteId)) : 0;
  renderRouteCards(scored, preservedIdx);
}

function getEta(route) {
  if (state.travelMode === "walking") return `${route.etaWalking} min walk`;
  if (state.travelMode === "transit") return `${route.etaTransit} min transit`;
  if (state.travelMode === "auto")    return `${route.etaAuto} min auto/cab`;
  return `${route.etaDriving} min drive`;
}

// ── RENDER ROUTE CARDS ─────────────────────────────────────
function renderRouteCards(routes, activeIdx = 0) {
  const container = document.getElementById("routes-container");
  container.innerHTML = "";

  routes.forEach((route, idx) => {
    const isTop = idx === 0;
    const scoreColor = getScoreColor(route.score);
    const scoreDesc  = getScoreLabel(route.score);
    const card = document.createElement("div");
    card.className = `route-card${isTop ? " top-pick" : ""}${activeIdx === idx ? " selected" : ""}`;
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `${route.name}, Condition Score ${route.score}`);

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

    const pillsHtml = (route.dynamicPills || route.pills).map(p => `<span class="condition-pill">${escapeHtml(p)}</span>`).join("");

    card.innerHTML = `
      <div class="route-card-header">
        <div class="route-score-ring">${svgRing}</div>
        <div class="route-card-info">
          <div class="route-name">${escapeHtml(route.name)}</div>
          <div class="route-desc">${escapeHtml(route.description)}</div>
          <div class="route-eta">${SVG_ICONS.clock} <span>${route.etaDisplay}</span> • <span style="color:${scoreColor};font-weight:700">${scoreDesc}</span></div>
        </div>
      </div>
      <div class="route-pills">${pillsHtml}</div>
      <div class="route-card-actions">
        <button class="btn-primary btn-green start-journey-btn" data-idx="${idx}" aria-label="Start journey on ${escapeAttr(route.name)}">
          ${SVG_ICONS.play} <span>Start Journey</span>
        </button>
        <button class="btn-primary btn-blue open-maps-btn" data-idx="${idx}" aria-label="Open ${escapeAttr(route.name)} in Google Maps">
          <span>Google Maps</span> ${SVG_ICONS.extLink}
        </button>
        <button class="btn-sm btn-green-light listen-route-card-btn" data-idx="${idx}" aria-label="Listen to route conditions">
          ${SVG_ICONS.volume} <span>Listen</span>
        </button>
      </div>`;

    card.addEventListener("click", e => {
      if (!e.target.closest("button")) selectRoute(idx);
    });
    card.addEventListener("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("button")) {
        e.preventDefault();
        selectRoute(idx);
      }
    });

    container.appendChild(card);
  });

  container.querySelectorAll(".start-journey-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); startJourney(+btn.dataset.idx); });
  });
  container.querySelectorAll(".open-maps-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); openGoogleMaps(+btn.dataset.idx); });
  });
  container.querySelectorAll(".listen-route-card-btn").forEach(btn => {
    btn.addEventListener("click", e => { e.stopPropagation(); speakRoute(state.computedRoutes[+btn.dataset.idx]); });
  });

  selectRoute(activeIdx);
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
    renderLiteSummary(state.computedRoutes[idx]);
  }
}

function renderLiteSummary(route) {
  const workspace = document.getElementById("map-workspace");
  let summary = document.getElementById("lite-route-summary");
  if (!summary) {
    summary = document.createElement("div");
    summary.id = "lite-route-summary";
    summary.className = "lite-route-summary";
    workspace.prepend(summary);
  }
  const activeHazards = state.reports.filter(r => r.corridor === route.id && r.status === "verified" && daysUntilExpiry(r) > 0);
  summary.innerHTML = `
    <h3>Lite Mode Summary — ${escapeHtml(route.name)} (${route.score}/100)</h3>
    <ol class="lite-step-list">
      ${route.checkpoints.map(cp => `<li><strong>${escapeHtml(cp.label)}:</strong> ${escapeHtml(cp.note)}</li>`).join("")}
    </ol>
    ${activeHazards.length ? `<p style="margin-top:10px;font-size:0.78rem;color:#B45309"><strong>Active corridor alerts (${activeHazards.length}):</strong> ${activeHazards.map(h => escapeHtml(h.category)).join(", ")}</p>` : ""}
  `;
}

// ── MAP ────────────────────────────────────────────────────
function getCombinedWaypoints(route) {
  const stop = VIA_STOPOVERS.find(v => v.id === state.viaStopover);
  if (stop && stop.waypoint) return `${stop.waypoint}|${route.waypoint}`;
  return route.waypoint;
}

function getGoogleTravelMode() {
  if (state.travelMode === "auto") return "driving";
  return state.travelMode;
}

function updateMap(origin, dest, route) {
  const iframe = document.getElementById("map-iframe");
  const placeholder = document.getElementById("map-placeholder");
  const badge = document.getElementById("map-key-badge");

  const mapsMode = getGoogleTravelMode();
  const dirFlag = { walking: "w", transit: "r", driving: "d" }[mapsMode] || "w";
  const waypoints = getCombinedWaypoints(route);
  let src;

  if (MAPS_EMBED_API_KEY) {
    src = `https://www.google.com/maps/embed/v1/directions?key=${MAPS_EMBED_API_KEY}&origin=${encodeURIComponent(origin.mapQuery)}&destination=${encodeURIComponent(dest.mapQuery)}&waypoints=${encodeURIComponent(waypoints)}&mode=${mapsMode}`;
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
  document.getElementById("map-workspace").scrollIntoView({ behavior: "smooth", block: "center" });
}

// ── OPEN GOOGLE MAPS ───────────────────────────────────────
function openGoogleMaps(idx) {
  const route = state.computedRoutes[idx];
  if (!route) return;
  const origin = resolveLocation("origin");
  const dest   = resolveLocation("dest");
  if (!origin || !dest) return;
  const mapsMode = getGoogleTravelMode();
  const waypoints = getCombinedWaypoints(route);
  const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin.mapQuery)}&destination=${encodeURIComponent(dest.mapQuery)}&waypoints=${encodeURIComponent(waypoints)}&travelmode=${mapsMode}&dir_action=navigate`;
  window.open(url, "_blank", "noopener,noreferrer");
}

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
  sim.scrollIntoView({ behavior: "smooth", block: "nearest" });

  renderCheckpoint(0);
  updateProgress(0);
}

function renderCheckpoint(cpIdx) {
  const route = state.computedRoutes[state.journeyRouteIdx];
  if (!route) return;
  const cp = route.checkpoints[cpIdx];
  document.getElementById("checkpoint-icon").innerHTML = SVG_ICONS[cp.icon] || SVG_ICONS.walk;
  document.getElementById("checkpoint-label").textContent = cp.label;
  document.getElementById("checkpoint-note").textContent  = cp.note;
  updateProgress((cpIdx / (route.checkpoints.length - 1)) * 100);

  const eta = state.travelMode === "walking" ? route.etaWalking : state.travelMode === "transit" ? route.etaTransit : state.travelMode === "auto" ? route.etaAuto : route.etaDriving;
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
  const totalMs = state.demoMode ? 15000 : 60000;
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
  document.getElementById("checkin-timer").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function checkIn() {
  document.getElementById("checkin-missed").hidden = true;
  state.checkinSecondsLeft = 1500;
  renderCheckinTimer();
  showToast("Checked in! Timer reset.");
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

// ── WEB SPEECH API (Monochrome Toggle State) ───────────────
function toggleListenToRoute() {
  const btn = document.getElementById("listen-route-btn");
  if (state.isSpeaking) {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    state.isSpeaking = false;
    btn.setAttribute("aria-pressed", "false");
    btn.classList.remove("active");
    return;
  }

  if (!state.computedRoutes.length) compareRoutes();
  const route = state.computedRoutes[state.selectedRouteIdx];
  if (!route) return;

  state.isSpeaking = true;
  btn.setAttribute("aria-pressed", "true");
  btn.classList.add("active");

  if (!window.speechSynthesis) {
    showToast(`Reading route summary: ${route.name} (${route.score}/100).`);
    return;
  }
  speakRoute(route, () => {
    state.isSpeaking = false;
    btn.setAttribute("aria-pressed", "false");
    btn.classList.remove("active");
  });
}

function speakRoute(route, onDone) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const text = `${route.name}. Condition Score: ${route.score} out of 100. ${getScoreLabel(route.score)}. ${(route.dynamicPills || route.pills).join(". ")}. Disclaimer: Scores reflect community reports, not a guarantee of safety.`;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = "en-IN";
  utt.rate = 0.92;
  if (onDone) {
    utt.onend = onDone;
    utt.onerror = onDone;
  }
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
  utt.rate = 0.92;
  document.getElementById("sim-read-btn").dataset.reading = "true";
  utt.onend = () => { document.getElementById("sim-read-btn").dataset.reading = "false"; };
  window.speechSynthesis.speak(utt);
}

// ── ACCESSIBILITY TOGGLES (Monochrome Dock) ────────────────
function toggleLiteMode() {
  state.liteMode = !state.liteMode;
  document.body.classList.toggle("lite-mode", state.liteMode);
  document.getElementById("lite-badge").hidden = !state.liteMode;
  const btn = document.getElementById("lite-mode-btn");
  btn.setAttribute("aria-pressed", String(state.liteMode));
  btn.classList.toggle("active", state.liteMode);
  if (state.computedRoutes[state.selectedRouteIdx]) {
    renderLiteSummary(state.computedRoutes[state.selectedRouteIdx]);
  }
}

function toggleHighContrast() {
  state.highContrast = !state.highContrast;
  document.documentElement.setAttribute("data-theme", state.highContrast ? "high-contrast" : "light");
  const btn = document.getElementById("high-contrast-btn");
  btn.setAttribute("aria-pressed", String(state.highContrast));
  btn.classList.toggle("active", state.highContrast);
}

function toggleReducedMotion() {
  state.reducedMotion = !state.reducedMotion;
  document.documentElement.setAttribute("data-reduced-motion", String(state.reducedMotion));
  const btn = document.getElementById("reduced-motion-btn");
  btn.setAttribute("aria-pressed", String(state.reducedMotion));
  btn.classList.toggle("active", state.reducedMotion);
}

function toggleStepFreeGlobal() {
  state.stepFreeGlobal = !state.stepFreeGlobal;
  state.prefs.stepFree = state.stepFreeGlobal;
  const btn = document.getElementById("step-free-global-btn");
  btn.setAttribute("aria-pressed", String(state.stepFreeGlobal));
  btn.classList.toggle("active", state.stepFreeGlobal);

  const chip = document.querySelector(".pref-chip[data-pref='stepFree']");
  if (chip) {
    chip.classList.toggle("active", state.stepFreeGlobal);
    chip.setAttribute("aria-pressed", String(state.stepFreeGlobal));
  }
  if (state.computedRoutes.length) recomputeAndRender();
  renderReports();
}

// ── QUICK HIDE ─────────────────────────────────────────────
function activateQuickHide() {
  const decoy = document.getElementById("decoy-screen");
  decoy.hidden = false;
  decoy.removeAttribute("hidden");
  decoy.setAttribute("aria-hidden", "false");
  document.getElementById("app-wrapper").style.visibility = "hidden";
}

function restoreFromDecoy() {
  const decoy = document.getElementById("decoy-screen");
  decoy.hidden = true;
  decoy.setAttribute("aria-hidden", "true");
  document.getElementById("app-wrapper").style.visibility = "";
}

// ── COMMUNITY REPORTS (2-COLUMN EDITORIAL BENTO GRID) ──────
function getCategoryVisuals(category) {
  switch (category) {
    case "Broken Streetlight":
      return { wellClass: "well-streetlight", icon: SVG_ICONS.streetlight };
    case "Harassment Hotspot":
      return { wellClass: "well-harassment",  icon: SVG_ICONS.harassment };
    case "Broken Footpath":
      return { wellClass: "well-footpath",    icon: SVG_ICONS.footpath };
    case "Inaccessible Transit":
      return { wellClass: "well-transit",     icon: SVG_ICONS.transit };
    default:
      return { wellClass: "well-isolated",    icon: SVG_ICONS.isolated };
  }
}

function formatTimeContextLabel() {
  return { morning: "Morning", day: "Day", evening: "Evening", night: "Night" }[state.timeOfDay] || "Day";
}

function renderReports() {
  const list = document.getElementById("reports-list");
  if (!list) return;
  list.innerHTML = "";

  const corridorNames = {
    route_a: "Well-Lit Arterial (FC/JM Rd)",
    route_b: "Transit Feeder (Shivajinagar)",
    route_c: "Inner Shortcut (Model Colony)",
  };

  let active = state.reports.filter(r => r.status !== "dismissed" && daysUntilExpiry(r) > 0);

  if (state.reportFilter !== "all") {
    active = active.filter(r => r.category === state.reportFilter);
  }

  if (state.reportSearch) {
    active = active.filter(r => {
      const cName = (corridorNames[r.corridor] || "").toLowerCase();
      return (
        r.category.toLowerCase().includes(state.reportSearch) ||
        (r.note || "").toLowerCase().includes(state.reportSearch) ||
        cName.includes(state.reportSearch)
      );
    });
  }

  const sevRank = { High: 3, Medium: 2, Low: 1 };
  active.sort((a, b) => {
    if (state.reportSort === "severity") {
      return (sevRank[b.severity] - sevRank[a.severity]) || (b.confirmations - a.confirmations);
    }
    if (state.reportSort === "expiring") {
      return daysUntilExpiry(a) - daysUntilExpiry(b);
    }
    return b.confirmations - a.confirmations;
  });

  if (!active.length) {
    list.innerHTML = `<div class="report-empty-state">No community reports match your current filter or search.</div>`;
    return;
  }

  active.forEach(report => {
    const remaining = daysUntilExpiry(report);
    const expiryPct = Math.max(6, Math.min(100, Math.round((remaining / Math.max(1, report.expiryDays)) * 100)));
    const expiryBarClass = expiryPct <= 25 ? "expiring-urgent" : expiryPct <= 50 ? "expiring-soon" : "";

    const corridorName = corridorNames[report.corridor] || report.corridor;
    const visuals = getCategoryVisuals(report.category);
    const isConfirmed = state.confirmedReportIds.has(report.id);
    const isExpanded  = state.expandedReportIds.has(report.id);
    const isHighlighted = state.highlightedCorridor === report.corridor;

    const rawImpact = getReportRouteImpact(report, state.timeOfDay, state.prefs);
    const roundedImpact = Math.round(rawImpact);
    const impactText = report.status === "verified"
      ? `Impact: -${roundedImpact} pts (${formatTimeContextLabel()})`
      : "Pending review: 0 pts";

    const sevDotClass = report.severity === "High" ? "dot-high" : report.severity === "Medium" ? "dot-medium" : "dot-low";
    const statusDotClass = report.status === "verified" ? "dot-verified" : "dot-pending";
    const statusLabel = report.status === "verified" ? "Verified" : "Pending";

    const corrGoal = 5;
    const corrPct = Math.min(100, Math.round((report.confirmations / corrGoal) * 100));
    const corrStatus = report.confirmations >= corrGoal
      ? `${report.confirmations} / ${corrGoal} confirmations — Escalated to Civic Queue`
      : `${report.confirmations} / ${corrGoal} confirmations toward Civic Escalation`;
    const createdStr = new Date(report.createdAt).toLocaleString(undefined, {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });

    const card = document.createElement("article");
    card.className = `report-card${isExpanded ? " expanded" : ""}${isHighlighted ? " corridor-highlighted" : ""}`;
    card.dataset.id = report.id;
    card.dataset.cat = report.category;
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-expanded", String(isExpanded));

    card.innerHTML = `
      <div class="report-card-top">
        <div class="report-icon-well ${visuals.wellClass}">${visuals.icon}</div>
        <div class="report-head-main">
          <div class="report-title-row">
            <h3 class="report-title">${escapeHtml(report.category)}</h3>
            <span class="expand-hint">${isExpanded ? "Hide details" : "Details"}</span>
          </div>
          <div class="report-badges-row">
            <span class="dot-badge"><span class="status-dot ${statusDotClass}"></span>${statusLabel}</span>
            <span class="dot-badge"><span class="status-dot ${sevDotClass}"></span>${escapeHtml(report.severity)} Priority</span>
          </div>
        </div>
      </div>

      ${report.note ? `<p class="report-note">${escapeHtml(report.note)}</p>` : ""}

      <div class="report-meta-strip">
        <span class="corridor-tag">${SVG_ICONS.mapPin} <span>${escapeHtml(corridorName)}</span></span>
        <span class="impact-tag ${report.status !== "verified" ? "impact-zero" : ""}">${impactText}</span>
      </div>

      <div class="expiry-row" title="Auto-expiry countdown">
        <div class="expiry-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${expiryPct}">
          <div class="expiry-fill ${expiryBarClass}" style="width:${expiryPct}%"></div>
        </div>
        <span class="mono-meta">${remaining}d left</span>
      </div>

      <div class="report-details-drawer">
        <div class="report-drawer-inner">
          <div class="report-drawer-box">
            <div class="drawer-meta-grid">
              <div>
                <div class="drawer-kv-label">Moderation Status</div>
                <div class="drawer-kv-val">${report.status === "verified" ? "Community Verified" : "Pending Moderation"}</div>
              </div>
              <div>
                <div class="drawer-kv-label">Logged Timestamp</div>
                <div class="drawer-kv-val">${createdStr}</div>
              </div>
            </div>
            <div class="corroboration-bar-wrap">
              <div class="drawer-kv-label">${corrStatus}</div>
              <div class="corroboration-track"><div class="corroboration-fill" style="width:${corrPct}%"></div></div>
            </div>
          </div>
        </div>
      </div>

      <div class="report-card-footer">
        <div class="report-footer-left">
          <button class="btn-confirm-toggle${isConfirmed ? " confirmed-active" : ""}" data-id="${report.id}" aria-pressed="${isConfirmed}" aria-label="Confirm this report">
            ${SVG_ICONS.thumbsUp}
            <span>${isConfirmed ? "Confirmed" : "+1 Confirm"} (${report.confirmations})</span>
          </button>
        </div>
        <div class="report-footer-right">
          <button class="btn-card-action view-corridor-btn" data-corridor="${report.corridor}">View Corridor</button>
          <button class="btn-card-action btn-flag-subtle flag-btn" data-id="${report.id}" aria-label="Flag report for moderation">
            ${SVG_ICONS.flag}
            <span>Flag</span>
          </button>
        </div>
      </div>
    `;

    card.addEventListener("click", e => {
      if (e.target.closest("button")) return;
      toggleReportDetails(report.id);
    });
    card.addEventListener("keydown", e => {
      if ((e.key === "Enter" || e.key === " ") && !e.target.closest("button")) {
        e.preventDefault();
        toggleReportDetails(report.id);
      }
    });

    card.querySelector(".btn-confirm-toggle").addEventListener("click", e => {
      e.stopPropagation();
      confirmReport(report.id);
    });
    card.querySelector(".view-corridor-btn").addEventListener("click", e => {
      e.stopPropagation();
      viewReportCorridor(report.corridor);
    });
    card.querySelector(".flag-btn").addEventListener("click", e => {
      e.stopPropagation();
      flagReport(report.id);
    });

    list.appendChild(card);
  });
}

function toggleReportDetails(id) {
  if (state.expandedReportIds.has(id)) {
    state.expandedReportIds.delete(id);
  } else {
    state.expandedReportIds.add(id);
  }
  renderReports();
}

function confirmReport(id) {
  const r = state.reports.find(rep => rep.id === id);
  if (!r) return;

  if (state.confirmedReportIds.has(id)) {
    state.confirmedReportIds.delete(id);
    r.confirmations = Math.max(0, r.confirmations - 1);
    showToast("Confirmation removed. Route condition scores updated.");
  } else {
    state.confirmedReportIds.add(id);
    r.confirmations++;
    showToast("Confirmed! Route condition scores recalculated.");
  }

  localStorage.setItem("saferoute_confirmed_ids", JSON.stringify([...state.confirmedReportIds]));
  saveReports(state.reports);
  if (state.computedRoutes.length) recomputeAndRender();
  renderReports();
}

function viewReportCorridor(corridorId) {
  state.highlightedCorridor = corridorId;
  if (!state.computedRoutes.length) compareRoutes();

  const idx = state.computedRoutes.findIndex(r => r.id === corridorId);
  if (idx >= 0) {
    selectRoute(idx);
    const route = state.computedRoutes[idx];
    showToast(`Previewing ${route.name} on map.`);
  }
  renderReports();
  document.getElementById("map-workspace").scrollIntoView({ behavior: "smooth", block: "center" });
}

function flagReport(id) {
  const r = state.reports.find(rep => rep.id === id);
  if (!r) return;
  r.status = "pending";
  saveReports(state.reports);
  renderReports();
  renderModeration();
  if (state.computedRoutes.length) recomputeAndRender();
  showToast("Report flagged for moderation.");
}

function submitReport() {
  const category = document.getElementById("report-category").value;
  const corridor = document.getElementById("report-corridor").value;
  const severity = document.getElementById("report-severity").value;
  const expiry   = +document.getElementById("report-expiry").value;
  const note     = document.getElementById("report-note").value.trim();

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
  document.getElementById("report-note").value = "";
  hideModal("report-modal");
  renderReports();
  renderModeration();
  if (state.computedRoutes.length) recomputeAndRender();
  showToast("Report submitted to moderation queue. Zero-PII preserved.");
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
          <div class="clinic-name">${escapeHtml(clinic.name)}</div>
          <div class="clinic-type">${escapeHtml(clinic.type)} • ${escapeHtml(clinic.address)}</div>
        </div>
        <span class="hours-badge">${escapeHtml(clinic.hours)}</span>
      </div>
      <div class="clinic-meta">
        <strong>Helpline: ${escapeHtml(clinic.phone)}</strong><br>
        <strong>Verification:</strong> ${escapeHtml(clinic.verificationSource)} • <strong>Updated:</strong> ${escapeHtml(clinic.lastUpdated)}
      </div>
      <div class="clinic-actions">
        <button class="btn-sm btn-green-light preview-map-btn" data-query="${escapeAttr(clinic.mapQuery)}">Preview on Map</button>
        <button class="btn-sm btn-blue directions-btn" data-query="${escapeAttr(clinic.mapQuery)}">Directions ↗</button>
      </div>
      <details class="next-steps-details">
        <summary>Next Steps &amp; Support Pathways</summary>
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
    const programsHtml = hub.programs.map(p => `<span class="program-tag">${escapeHtml(p)}</span>`).join("");
    card.innerHTML = `
      <div class="skilling-header">
        <div>
          <div class="skilling-name">${escapeHtml(hub.name)}</div>
          <div class="skilling-type">${escapeHtml(hub.type)} • ${escapeHtml(hub.address)}</div>
        </div>
        <div class="skilling-scores">
          <span class="score-chip score-chip-day">Day ${hub.dayScore}</span>
          <span class="score-chip score-chip-night">Night ${hub.nightScore}</span>
        </div>
      </div>
      <div class="skilling-meta"><strong>Verification:</strong> ${escapeHtml(hub.verificationSource)} • ${escapeHtml(hub.lastUpdated)}</div>
      <div class="programs-list">${programsHtml}</div>
      <button class="btn-sm btn-green-light plan-route-btn" data-query="${escapeAttr(hub.mapQuery)}">Plan SafeRoute Here</button>`;

    card.querySelector(".plan-route-btn").addEventListener("click", () => {
      const dSel = document.getElementById("dest-select");
      dSel.value = "custom";
      state.dest = "custom";
      state.destCustom = hub.address;
      toggleCustomInput("dest", true);
      document.getElementById("dest-custom").value = hub.address;
      switchMainTab("commuter");
      compareRoutes();
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast(`"${hub.name}" set as destination.`);
    });

    list.appendChild(card);
  });
}

// ── VAULT ──────────────────────────────────────────────────
function saveVaultEntry() {
  const note = document.getElementById("vault-note-input").value.trim();
  if (!note) return;
  const retention = +document.getElementById("vault-retention-select").value;
  const entry = { id: "v" + Date.now(), note, retention, createdAt: Date.now() };
  state.vault.unshift(entry);
  saveVault(state.vault);
  document.getElementById("vault-note-input").value = "";
  renderVault();
  showToast("Saved locally. Never uploaded.");
}

function renderVault() {
  const list = document.getElementById("vault-list");
  list.innerHTML = "";

  const now = Date.now();
  state.vault = state.vault.filter(e => {
    if (e.retention === 0) return true;
    return (now - e.createdAt) / 86400000 < e.retention;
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
        <span class="vault-entry-retention">${retLabel}</span>
      </div>
      <div class="vault-entry-note">${escapeHtml(entry.note)}</div>
      <div class="vault-entry-actions">
        <button class="btn-sm btn-green-light export-btn" data-id="${entry.id}">Export TXT</button>
        <button class="btn-sm btn-outline delete-btn" data-id="${entry.id}" style="color:var(--color-red)">Delete</button>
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
  a.href = url;
  a.download = `saferoute-incident-${entry.id}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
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
  showToast("All local records wiped.");
}

function saveJourneyNote() {
  const note = document.getElementById("journey-incident-note").value.trim();
  if (!note) return;
  const retention = +document.getElementById("journey-retention-select").value;
  const entry = { id: "jv" + Date.now(), note, retention, createdAt: Date.now() };
  state.vault.unshift(entry);
  saveVault(state.vault);
  document.getElementById("journey-incident-note").value = "";
  renderVault();
  showToast("Note saved locally to Incident Vault.");
}

// ── POCKET CARD ────────────────────────────────────────────
function showPocketCard() {
  const route = state.computedRoutes[state.journeyRouteIdx] || state.computedRoutes[0];
  const origin = resolveLocation("origin");
  const dest   = resolveLocation("dest");

  const content = `
SAFEROUTE — OFFLINE POCKET CARD
====================================
ROUTE: ${route ? route.name : "—"}
FROM:  ${origin ? origin.label : "—"}
TO:    ${dest ? dest.label : "—"}
SCORE: ${route ? route.score + "/100" : "—"}

EMERGENCY HELPLINES
------------------------------------
112  — All-Purpose Emergency
1091 — Women's Helpline
181  — Sakhi One-Stop Centre
100  — Police
108  — Ambulance

CONDITIONS ON THIS ROUTE:
${route ? (route.dynamicPills || route.pills).join("\n") : "—"}

NOTE: Condition scores reflect community
reports — not a guarantee of safety.
  `.trim();

  document.getElementById("pocket-card-content").textContent = content;
  showModal("pocket-modal");
}

function copyPocketCard() {
  const content = document.getElementById("pocket-card-content").textContent;
  navigator.clipboard?.writeText(content).then(() => showToast("Pocket card copied!"));
}

// ── API KEY ────────────────────────────────────────────────
function saveApiKey() {
  const val = document.getElementById("api-key-input").value.trim();
  MAPS_EMBED_API_KEY = val;
  localStorage.setItem("saferoute_embed_key", val);
  hideModal("api-key-modal");
  if (state.computedRoutes.length) selectRoute(state.selectedRouteIdx);
  showToast(val ? "Embed API key saved and applied to map preview." : "API key cleared.");
}

function clearApiKey() {
  MAPS_EMBED_API_KEY = "";
  localStorage.removeItem("saferoute_embed_key");
  document.getElementById("api-key-input").value = "";
  hideModal("api-key-modal");
  if (state.computedRoutes.length) selectRoute(state.selectedRouteIdx);
  showToast("API key cleared. Switched to free map preview.");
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
    const corridorName = { route_a: "Well-Lit Arterial", route_b: "Transit Feeder", route_c: "Inner Shortcut" }[ticket.corridor] || ticket.corridor;
    const item = document.createElement("div");
    item.className = `ticket-item${ticket.status === "Fixed" ? " ticket-fixed" : ""}`;
    item.innerHTML = `
      <div>
        <div class="ticket-category">${escapeHtml(ticket.category)}</div>
        <div class="ticket-corridor">${corridorName} • Ward: ${escapeHtml(ticket.ward)}</div>
        <div class="ticket-count">${ticket.count} corroborated report${ticket.count !== 1 ? "s" : ""}</div>
        ${ticket.count >= 3 ? `<span class="ticket-repeat">Repeat Hotspot</span>` : ""}
      </div>
      <select class="ticket-status-select" data-id="${ticket.id}" aria-label="Update status">
        <option${ticket.status === "Reported" ? " selected" : ""}>Reported</option>
        <option${ticket.status === "Acknowledged" ? " selected" : ""}>Acknowledged</option>
        <option${ticket.status === "Fixed" ? " selected" : ""}>Fixed</option>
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

    state.reports.forEach(r => {
      if (r.corridor === ticket.corridor && r.category === ticket.category) {
        r.expiryDays = 0;
      }
    });
    saveReports(state.reports);
    if (state.computedRoutes.length) recomputeAndRender();
    renderReports();
    showToast("Marked Fixed! Route scores & KPIs updated.");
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
    const corridorName = { route_a: "Well-Lit Arterial", route_b: "Transit Feeder", route_c: "Inner Shortcut" }[report.corridor] || report.corridor;
    const item = document.createElement("div");
    item.className = "mod-item";
    item.innerHTML = `
      <div class="mod-info">
        <div class="mod-category">${escapeHtml(report.category)} — ${corridorName}</div>
        ${report.note ? `<div class="mod-note">"${escapeHtml(report.note)}"</div>` : ""}
        <div class="mod-actions">
          <button class="btn-sm btn-green approve-btn" data-id="${report.id}">Approve &amp; Verify</button>
          <button class="btn-sm btn-outline dismiss-btn" data-id="${report.id}" style="color:var(--color-red)">Dismiss</button>
        </div>
      </div>`;

    item.querySelector(".approve-btn").addEventListener("click", () => approveReport(report.id));
    item.querySelector(".dismiss-btn").addEventListener("click", () => dismissReport(report.id));
    list.appendChild(item);
  });
}

function approveReport(id) {
  const r = state.reports.find(rep => rep.id === id);
  if (!r) return;
  r.status = "verified";
  saveReports(state.reports);
  renderModeration();
  renderReports();
  if (state.computedRoutes.length) recomputeAndRender();
  showToast("Report approved and activated on commuter map.");
}

function dismissReport(id) {
  const r = state.reports.find(rep => rep.id === id);
  if (!r) return;
  r.status = "dismissed";
  saveReports(state.reports);
  renderModeration();
  renderReports();
  showToast("Report dismissed.");
}

// ── SVG CHART ──────────────────────────────────────────────
function renderChart() {
  const container = document.getElementById("chart-container");
  const W = Math.max(container.clientWidth || 640, 520);
  const H = 190;
  const groups = CORRIDOR_READINESS;
  const cols = ["#0071E3", "#16A34A", "#D97757"];
  const barW = 24, groupGap = Math.floor((W - 100) / groups.length), startX = 75;

  let svgContent = `<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Corridor infrastructure readiness">`;

  [0, 25, 50, 75, 100].forEach(val => {
    const y = H - 30 - (val / 100) * (H - 50);
    svgContent += `<line x1="50" y1="${y}" x2="${W - 15}" y2="${y}" stroke="#E8E2D9" stroke-width="1"/>`;
    svgContent += `<text x="44" y="${y + 4}" text-anchor="end" font-size="10" fill="#78746C">${val}</text>`;
  });

  groups.forEach((g, gi) => {
    const gx = startX + gi * groupGap;
    const vals = [g.lighting, g.footpath, g.transit];
    vals.forEach((v, vi) => {
      const bh = (v / 100) * (H - 50);
      const bx = gx + vi * (barW + 6);
      const by = H - 30 - bh;
      svgContent += `<rect x="${bx}" y="${by}" width="${barW}" height="${bh}" fill="${cols[vi]}" rx="4" aria-label="${g.label}: ${["Lighting", "Footpath", "Transit"][vi]} ${v}"/>`;
      svgContent += `<text x="${bx + barW / 2}" y="${by - 4}" text-anchor="middle" font-size="10" font-weight="700" fill="${cols[vi]}">${v}</text>`;
    });
    const labelX = gx + (barW * 3 + 12) / 2;
    svgContent += `<text x="${labelX}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#5F5D57" font-weight="600">${g.label}</text>`;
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
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return String(str).replace(/"/g, "&quot;");
}
