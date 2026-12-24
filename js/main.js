/* ==========================================================================
   Swami Ramanand Teerth Government ITI, Lohara — Core Shared Script
   Handles: GIGW Bar, Bilingual Toggle, Header/Footer Injection, Site Data
   Loader, Hero Slider, Ticker, Tabs, CBT Mini Quiz, Gallery Lightbox, Forms
   ========================================================================== */

(function () {
  "use strict";

  // Optional: Plug in a Formspree or Web3Forms endpoint URL to send Placement forms via AJAX instead of mailto.
  const FORM_ENDPOINT = ""; // Example: "https://formspree.io/f/your-id"
  const OFFICIAL_EMAIL = "iti.lohara@yahoo.in";

  const STORAGE_KEYS = {
    lang: "iti_lohara_lang",
    fontScale: "iti_lohara_font_scale",
    contrast: "iti_lohara_high_contrast",
    siteDataOverride: "iti_lohara_site_data_override",
    mahadbtChecklist: "iti_lohara_mahadbt_checks"
  };

  const FONT_SCALES = [90, 100, 112, 125];
  let currentLang = localStorage.getItem(STORAGE_KEYS.lang) || "mr";
  if (currentLang !== "mr" && currentLang !== "en") currentLang = "mr";

  let siteData = null;

  function t(key) {
    const dict = window.TRANSLATIONS || {};
    return (dict[currentLang] && dict[currentLang][key]) ||
           (dict.mr && dict.mr[key]) ||
           key;
  }

  function localize(obj, baseField) {
    if (!obj) return "";
    if (currentLang === "en") return obj[baseField + "En"] || obj[baseField + "Mr"] || "";
    return obj[baseField + "Mr"] || obj[baseField + "En"] || "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getActivePage() {
    const path = (window.location.pathname || "").split("/").pop().toLowerCase();
    return path || "index.html";
  }

  /* ----------------------------------------------------------------------
     Site Data Loading (localStorage override -> fetch JSON -> default JS)
     ---------------------------------------------------------------------- */
  async function loadSiteData() {
    const overrideRaw = localStorage.getItem(STORAGE_KEYS.siteDataOverride);
    if (overrideRaw) {
      try {
        siteData = JSON.parse(overrideRaw);
        return siteData;
      } catch (err) {
        console.warn("Invalid localStorage override, ignoring.", err);
      }
    }

    try {
      const resp = await fetch("data/site-data.json", { cache: "no-store" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      siteData = await resp.json();
      return siteData;
    } catch (err) {
      siteData = JSON.parse(JSON.stringify(window.DEFAULT_SITE_DATA || {}));
      return siteData;
    }
  }

  /* ----------------------------------------------------------------------
     Header, GIGW Bar, Footer & Screen Reader Modal Injection
     ---------------------------------------------------------------------- */
  function renderHeader() {
    const mount = document.getElementById("site-header-mount");
    if (!mount) return;
    const page = getActivePage();
    const isPreview = Boolean(localStorage.getItem(STORAGE_KEYS.siteDataOverride));
    const contrastActive = document.body.classList.contains("high-contrast");

    const previewHtml = isPreview ? `
      <div class="preview-banner" role="status">
        <span>${escapeHtml(t("previewBannerText"))}</span>
        <button type="button" id="reset-preview-btn">${escapeHtml(t("previewResetBtn"))}</button>
      </div>` : "";

    mount.innerHTML = `
      <a class="skip-link" href="#main-content">${escapeHtml(t("skipToContent"))}</a>
      ${previewHtml}
      <div class="tricolor-bar" aria-hidden="true"></div>
      <div class="gigw-bar" role="region" aria-label="Accessibility Controls">
        <div class="container">
          <div class="gigw-left">
            <a class="gigw-link" href="#main-content">↷ ${escapeHtml(t("skipToContent"))}</a>
            <span class="gigw-sep" aria-hidden="true">|</span>
            <button type="button" class="gigw-btn" id="sr-modal-open">🔊 ${escapeHtml(t("screenReader"))}</button>
            <span class="gigw-sep" aria-hidden="true">|</span>
            <a class="gigw-link" href="mailto:${OFFICIAL_EMAIL}">✉ ${OFFICIAL_EMAIL}</a>
          </div>
          <div class="gigw-right">
            <div class="font-controls" role="group" aria-label="Text Size">
              <button type="button" class="gigw-btn" data-font-action="dec" title="${escapeHtml(t("fontDecrease"))}" aria-label="${escapeHtml(t("fontDecrease"))}">A-</button>
              <button type="button" class="gigw-btn" data-font-action="reset" title="${escapeHtml(t("fontReset"))}" aria-label="${escapeHtml(t("fontReset"))}">A</button>
              <button type="button" class="gigw-btn" data-font-action="inc" title="${escapeHtml(t("fontIncrease"))}" aria-label="${escapeHtml(t("fontIncrease"))}">A+</button>
            </div>
            <button type="button" class="gigw-btn ${contrastActive ? "active" : ""}" id="contrast-toggle" aria-pressed="${contrastActive}">
              <span class="contrast-swatch" aria-hidden="true"></span>
              <span>${escapeHtml(contrastActive ? t("normalContrast") : t("highContrast"))}</span>
            </button>
            <button type="button" class="lang-toggle" id="lang-toggle" aria-label="${escapeHtml(t("langToggleAria"))}">
              🌐 <span>${escapeHtml(t("langToggleLabel"))}</span>
            </button>
          </div>
        </div>
      </div>

      <header class="site-header">
        <div class="container brand-bar">
          <div class="brand-grid">
            <div class="brand-left">
              <a href="index.html" class="logo-box" aria-label="ITI Lohara Home">
                <img class="logo-iti" src="assets/iti-logo-png_seeklogo-352946.png" alt="ITI Logo">
              </a>
              <div class="brand-titles">
                <div class="brand-dept">${escapeHtml(t("deptLabel"))}</div>
                <h1 class="brand-name-mr" style="font-size:clamp(1.02rem,2.1vw,1.42rem);">${escapeHtml(t("instituteNameMr"))}</h1>
                <p class="brand-name-en">${escapeHtml(t("instituteNameEn"))}</p>
                <div class="brand-meta">
                  <span class="brand-badge">${escapeHtml(t("itiCodeLabel"))} <strong>GR27000640</strong></span>
                  <span class="brand-badge">${escapeHtml(t("pinLabel"))} <strong>413608</strong></span>
                  <a class="brand-badge" href="mailto:${OFFICIAL_EMAIL}">✉ ${OFFICIAL_EMAIL}</a>
                </div>
              </div>
            </div>
            <div class="brand-logos-right">
              <div class="logo-box" title="DVET Maharashtra">
                <img class="logo-partner" src="assets/DVET logo.png" alt="DVET Maharashtra Logo">
              </div>
              <div class="logo-box" title="DGT / Skill India">
                <img class="logo-partner" src="assets/DGT logo.jpg" alt="DGT Skill India Logo">
              </div>
            </div>
          </div>
        </div>

        <nav class="main-nav" aria-label="Primary Navigation">
          <div class="container nav-inner">
            <span class="mobile-nav-label">ITI Lohara (GR27000640)</span>
            <button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="primary-nav-list">
              ☰ ${escapeHtml(t("menu"))}
            </button>
            <ul class="nav-list" id="primary-nav-list">
              <li class="nav-item"><a class="nav-link ${page === "index.html" ? "active" : ""}" href="index.html">${escapeHtml(t("navHome"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "about.html" ? "active" : ""}" href="about.html">${escapeHtml(t("navAbout"))}</a></li>
              <li class="nav-item has-dropdown">
                <a class="nav-link ${(page === "trades.html" || page === "copa.html" || page === "wireman.html") ? "active" : ""}" href="trades.html" aria-haspopup="true">
                  ${escapeHtml(t("navTrades"))} <span class="dropdown-caret" aria-hidden="true">▾</span>
                </a>
                <ul class="nav-dropdown" aria-label="Trades Submenu">
                  <li><a class="${page === "copa.html" ? "active" : ""}" href="copa.html"><span>💻 ${escapeHtml(t("navCopa"))}</span><small>1 Yr • 10th</small></a></li>
                  <li><a class="${page === "wireman.html" ? "active" : ""}" href="wireman.html"><span>⚡ ${escapeHtml(t("navWireman"))}</span><small>2 Yrs • 8th</small></a></li>
                </ul>
              </li>
              <li class="nav-item"><a class="nav-link nav-link-admission" href="https://admission.dvet.gov.in/" target="_blank" rel="noopener noreferrer">${escapeHtml(t("navAdmissions"))} ↗</a></li>
              <li class="nav-item"><a class="nav-link ${page === "trainee-corner.html" ? "active" : ""}" href="trainee-corner.html">${escapeHtml(t("navTrainee"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "placement.html" ? "active" : ""}" href="placement.html">${escapeHtml(t("navPlacement"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "statutory.html" ? "active" : ""}" href="statutory.html">${escapeHtml(t("navStatutory"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "gallery.html" ? "active" : ""}" href="gallery.html">${escapeHtml(t("navGallery"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "contact.html" ? "active" : ""}" href="contact.html">${escapeHtml(t("navContact"))}</a></li>
              <li class="nav-item"><a class="nav-link ${page === "admin.html" ? "active" : ""}" href="admin.html">⚙ ${escapeHtml(t("navAdmin"))}</a></li>
            </ul>
          </div>
        </nav>
      </header>
    `;

    // Bind header events
    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        setLanguage(currentLang === "mr" ? "en" : "mr");
      });
    }

    const contrastBtn = document.getElementById("contrast-toggle");
    if (contrastBtn) {
      contrastBtn.addEventListener("click", () => {
        const next = !document.body.classList.contains("high-contrast");
        document.body.classList.toggle("high-contrast", next);
        localStorage.setItem(STORAGE_KEYS.contrast, next ? "1" : "0");
        renderHeader();
      });
    }

    mount.querySelectorAll("[data-font-action]").forEach(btn => {
      btn.addEventListener("click", () => adjustFontScale(btn.dataset.fontAction));
    });

    const srBtn = document.getElementById("sr-modal-open");
    if (srBtn) srBtn.addEventListener("click", openScreenReaderModal);

    const navToggle = document.getElementById("nav-toggle");
    const navList = document.getElementById("primary-nav-list");
    if (navToggle && navList) {
      navToggle.addEventListener("click", () => {
        const expanded = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!expanded));
        navList.classList.toggle("open", !expanded);
      });
    }

    const resetPreview = document.getElementById("reset-preview-btn");
    if (resetPreview) {
      resetPreview.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.siteDataOverride);
        window.location.reload();
      });
    }
  }

  function renderFooter() {
    const mount = document.getElementById("site-footer-mount");
    if (!mount) return;
    const updated = (siteData && siteData.meta && siteData.meta.lastUpdated) || "2026-12-22";

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <h2 class="footer-heading">${escapeHtml(t("footerAboutTitle"))}</h2>
              <p style="font-size:0.88rem;line-height:1.7;margin:0 0 0.75rem;">${escapeHtml(t("footerAboutText"))}</p>
              <p style="font-size:0.82rem;margin:0;color:#FDE68A;"><strong>${escapeHtml(t("itiCodeLabel"))}</strong> GR27000640 &nbsp;|&nbsp; <strong>${escapeHtml(t("pinLabel"))}</strong> 413608</p>
            </div>
            <div>
              <h2 class="footer-heading">${escapeHtml(t("footerQuickLinks"))}</h2>
              <ul class="footer-links">
                <li><a href="index.html">${escapeHtml(t("navHome"))}</a></li>
                <li><a href="about.html">${escapeHtml(t("navAbout"))}</a></li>
                <li><a href="trades.html">${escapeHtml(t("navTrades"))}</a></li>
                <li><a href="https://admission.dvet.gov.in/" target="_blank" rel="noopener noreferrer">${escapeHtml(t("navAdmissions"))} ↗</a></li>
                <li><a href="trainee-corner.html">${escapeHtml(t("navTrainee"))}</a></li>
              </ul>
            </div>
            <div>
              <h2 class="footer-heading">${escapeHtml(t("footerStatutoryLinks"))}</h2>
              <ul class="footer-links">
                <li><a href="statutory.html#rti">${escapeHtml(t("tabRti"))}</a></li>
                <li><a href="statutory.html#anti-ragging">${escapeHtml(t("tabAntiRagging"))}</a></li>
                <li><a href="statutory.html#icc">${escapeHtml(t("tabIcc"))}</a></li>
                <li><a href="placement.html">${escapeHtml(t("navPlacement"))}</a></li>
                <li><a href="admin.html">⚙ ${escapeHtml(t("navAdmin"))}</a></li>
              </ul>
            </div>
            <div>
              <h2 class="footer-heading">${escapeHtml(t("footerContactTitle"))}</h2>
              <p style="font-size:0.86rem;line-height:1.65;margin:0 0 0.5rem;">${escapeHtml(t("contactAddress"))}</p>
              <p style="font-size:0.86rem;margin:0 0 0.4rem;">✉ <a href="mailto:${OFFICIAL_EMAIL}" style="color:#FDE68A;">${OFFICIAL_EMAIL}</a></p>
              <p style="font-size:0.82rem;margin:0;color:#94A3B8;">${escapeHtml(t("antiRaggingHelplineLabel"))}: <strong style="color:#FFFFFF;">1800-180-5522</strong></p>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 Swami Ramanand Teerth Govt. ITI, Lohara. ${escapeHtml(t("footerRights"))}</span>
            <span>${escapeHtml(t("footerLastUpdated"))} ${escapeHtml(updated)} &nbsp;|&nbsp; ${escapeHtml(t("footerTraineeNote"))}</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* ----------------------------------------------------------------------
     Accessibility: Font Scaling & Screen Reader Modal
     ---------------------------------------------------------------------- */
  function applySavedAccessibility() {
    const savedContrast = localStorage.getItem(STORAGE_KEYS.contrast);
    if (savedContrast === "1") document.body.classList.add("high-contrast");

    const savedScale = parseInt(localStorage.getItem(STORAGE_KEYS.fontScale), 10);
    if (FONT_SCALES.includes(savedScale)) {
      document.documentElement.style.setProperty("--font-scale", savedScale + "%");
    }
  }

  function adjustFontScale(action) {
    const cur = parseInt(localStorage.getItem(STORAGE_KEYS.fontScale), 10) || 100;
    let idx = FONT_SCALES.indexOf(cur);
    if (idx === -1) idx = 1;
    if (action === "dec") idx = Math.max(0, idx - 1);
    else if (action === "inc") idx = Math.min(FONT_SCALES.length - 1, idx + 1);
    else idx = 1;
    const next = FONT_SCALES[idx];
    document.documentElement.style.setProperty("--font-scale", next + "%");
    localStorage.setItem(STORAGE_KEYS.fontScale, String(next));
  }

  function ensureScreenReaderModal() {
    if (document.getElementById("sr-modal")) return;
    const modal = document.createElement("div");
    modal.id = "sr-modal";
    modal.className = "modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "sr-modal-title");
    modal.innerHTML = `
      <div class="modal-box">
        <div class="modal-header">
          <h2 class="modal-title" id="sr-modal-title"></h2>
          <button type="button" class="modal-close" id="sr-modal-close" aria-label="Close">×</button>
        </div>
        <div class="modal-body" id="sr-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
    modal.querySelector("#sr-modal-close").addEventListener("click", () => {
      modal.classList.remove("open");
    });
  }

  function openScreenReaderModal() {
    ensureScreenReaderModal();
    const modal = document.getElementById("sr-modal");
    document.getElementById("sr-modal-title").textContent = t("srModalTitle");
    document.getElementById("sr-modal-body").innerHTML = `
      <p style="margin-top:0;">${escapeHtml(t("srModalIntro"))}</p>
      <div class="table-wrap">
        <table class="data-table" style="min-width:420px;">
          <thead>
            <tr>
              <th>${escapeHtml(t("srColSoftware"))}</th>
              <th>${escapeHtml(t("srColWebsite"))}</th>
              <th>${escapeHtml(t("srColType"))}</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>NVDA</strong> (Windows)</td><td><a href="https://www.nvaccess.org/" target="_blank" rel="noopener noreferrer">nvaccess.org ↗</a></td><td>Free / Open Source</td></tr>
            <tr><td><strong>Orca</strong> (Linux)</td><td><a href="https://help.gnome.org/users/orca/" target="_blank" rel="noopener noreferrer">gnome.org/orca ↗</a></td><td>Free / Open Source</td></tr>
            <tr><td><strong>JAWS</strong> (Windows)</td><td><a href="https://www.freedomscientific.com/" target="_blank" rel="noopener noreferrer">freedomscientific.com ↗</a></td><td>Commercial</td></tr>
            <tr><td><strong>TalkBack</strong> (Android) / <strong>VoiceOver</strong> (iOS/Mac)</td><td>Built-in OS Accessibility</td><td>Free (Built-in)</td></tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-info" style="margin-bottom:0;">
        <strong>${escapeHtml(t("helpdesk"))}:</strong> <a href="mailto:${OFFICIAL_EMAIL}">${OFFICIAL_EMAIL}</a>
      </div>
    `;
    modal.classList.add("open");
    document.getElementById("sr-modal-close").focus();
  }

  /* ----------------------------------------------------------------------
     Bilingual Static Text Application
     ---------------------------------------------------------------------- */
  function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = t(key);
      if (val) el.setAttribute("placeholder", val);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach(el => {
      const key = el.getAttribute("data-i18n-alt");
      const val = t(key);
      if (val) el.setAttribute("alt", val);
    });
  }

  function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEYS.lang, lang);
    renderHeader();
    applyTranslations();
    renderFooter();
    renderDynamicSections();
    document.dispatchEvent(new CustomEvent("iti:langchange", { detail: { lang } }));
  }

  /* ----------------------------------------------------------------------
     Hero Slider (Home Page)
     ---------------------------------------------------------------------- */
  let sliderInterval = null;
  let sliderPaused = false;
  let sliderIndex = 0;

  function initHeroSlider() {
    const slider = document.getElementById("hero-slider");
    if (!slider) return;
    const slides = slider.querySelectorAll(".hero-slide");
    const dots = slider.querySelectorAll(".slider-dot");
    const prevBtn = slider.querySelector(".slider-prev");
    const nextBtn = slider.querySelector(".slider-next");
    const pauseBtn = slider.querySelector(".slider-pause");

    function goTo(i) {
      sliderIndex = (i + slides.length) % slides.length;
      slides.forEach((s, idx) => s.classList.toggle("active", idx === sliderIndex));
      dots.forEach((d, idx) => {
        d.classList.toggle("active", idx === sliderIndex);
        d.setAttribute("aria-selected", String(idx === sliderIndex));
      });
    }

    function startAuto() {
      stopAuto();
      if (!sliderPaused) {
        sliderInterval = setInterval(() => goTo(sliderIndex + 1), 5500);
      }
    }

    function stopAuto() {
      if (sliderInterval) clearInterval(sliderInterval);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { goTo(sliderIndex - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goTo(sliderIndex + 1); startAuto(); });
    dots.forEach((dot, idx) => dot.addEventListener("click", () => { goTo(idx); startAuto(); }));

    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        sliderPaused = !sliderPaused;
        pauseBtn.textContent = sliderPaused ? "▶ " + t("playSlider") : "❚❚ " + t("pauseSlider");
        if (sliderPaused) stopAuto();
        else startAuto();
      });
    }

    slider.addEventListener("mouseenter", stopAuto);
    slider.addEventListener("mouseleave", startAuto);
    goTo(0);
    startAuto();
  }

  /* ----------------------------------------------------------------------
     Dynamic Data Renderers (from data/site-data.json / localStorage)
     ---------------------------------------------------------------------- */
  function renderDynamicSections() {
    if (!siteData) return;

    // 1. Notices Ticker
    const tickerTrack = document.getElementById("notice-ticker-track");
    if (tickerTrack) {
      const notices = siteData.notices || [];
      tickerTrack.innerHTML = notices.map(n => {
        const title = escapeHtml(localize(n, "title"));
        const badge = n.isNew ? `<span class="ticker-badge">${escapeHtml(t("newBadge"))}</span>` : "";
        const ext = n.url && n.url.startsWith("http") ? ' target="_blank" rel="noopener noreferrer"' : "";
        const content = n.url
          ? `<a href="${escapeHtml(n.url)}"${ext}>${badge} ${title}</a>`
          : `<span>${badge} ${title}</span>`;
        return `<span class="ticker-item">• ${content}</span>`;
      }).join("");
    }

    // 2. Principal's Desk Message
    const pMsg = document.getElementById("principal-message");
    const pName = document.getElementById("principal-name");
    const pRole = document.getElementById("principal-role");
    const pNameTop = document.getElementById("principal-name-top");
    const pRoleTop = document.getElementById("principal-role-top");
    const pPhoto = document.getElementById("principal-photo");
    if (siteData.principal) {
      const displayName = localize(siteData.principal, "name");
      const displayRole = localize(siteData.principal, "designation");
      const roleWithPhone = siteData.principal.phone
        ? `${displayRole} | Mob: ${siteData.principal.phone}`
        : displayRole;
      if (pMsg) pMsg.textContent = localize(siteData.principal, "message");
      if (pName) pName.textContent = displayName;
      if (pRole) pRole.textContent = roleWithPhone;
      if (pNameTop) pNameTop.textContent = displayName;
      if (pRoleTop) pRoleTop.textContent = displayRole;
      if (pPhoto && siteData.principal.photo) {
        pPhoto.src = siteData.principal.photo;
        pPhoto.alt = `${displayName} — ${displayRole}`;
      }
    }

    // 3. Home Notices List
    const noticesBoard = document.getElementById("home-notices-board");
    if (noticesBoard) {
      const notices = siteData.notices || [];
      noticesBoard.innerHTML = notices.map(n => {
        const ext = n.url && n.url.startsWith("http");
        const linkHtml = n.url
          ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(n.url)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(ext ? t("openPortal") + " ↗" : t("learnMore"))}</a>`
          : "";
        return `
          <div class="notice-row ${n.isNew ? "important" : ""}">
            <div>
              <div class="notice-date">📅 ${escapeHtml(n.date)} &nbsp; <span class="badge">${escapeHtml(n.category || "Notice")}</span> ${n.isNew ? `<span class="badge badge-danger">${escapeHtml(t("newBadge"))}</span>` : ""}</div>
              <div class="notice-title">${escapeHtml(localize(n, "title"))}</div>
            </div>
            ${linkHtml ? `<div>${linkHtml}</div>` : ""}
          </div>
        `;
      }).join("");
    }

    // 4. IMC Committee Table (about.html)
    const imcBody = document.getElementById("imc-table-body");
    if (imcBody) {
      const list = siteData.imc || [];
      imcBody.innerHTML = list.map((m, idx) => `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td><strong>${escapeHtml(localize(m, "name"))}</strong></td>
          <td>${escapeHtml(localize(m, "role"))}</td>
          <td>${escapeHtml(m.contact || "-")}</td>
        </tr>
      `).join("");
    }

    // 5. Study Materials (trainee-corner.html)
    const smContainer = document.getElementById("study-materials-list");
    if (smContainer) {
      const items = siteData.studyMaterials || [];
      smContainer.innerHTML = items.map(item => {
        const isDataUrl = item.url && item.url.startsWith("data:");
        const dlAttr = isDataUrl ? ` download="${escapeHtml((item.titleEn || "study-material").replace(/\s+/g, "-"))}"` : ' target="_blank" rel="noopener noreferrer"';
        return `
          <div class="card card-hover" style="display:flex;flex-direction:column;gap:0.5rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <span class="badge badge-saffron">${escapeHtml(item.trade || "All")}</span>
              <span class="badge">${escapeHtml(item.type || "PDF")}</span>
            </div>
            <h3 style="margin:0.2rem 0;font-size:1rem;color:var(--navy);">${escapeHtml(localize(item, "title"))}</h3>
            <div style="margin-top:auto;padding-top:0.5rem;">
              ${item.url ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(item.url)}"${dlAttr}>${escapeHtml(t("download"))} ↗</a>` : ""}
            </div>
          </div>
        `;
      }).join("");
    }

    // 6. Exam Timetables (trainee-corner.html)
    const ttBody = document.getElementById("timetable-table-body");
    if (ttBody) {
      const items = siteData.timetables || [];
      ttBody.innerHTML = items.map(item => {
        let actionHtml = escapeHtml(localize(item, "notes"));
        if (item.url) {
          const isData = item.url.startsWith("data:");
          actionHtml += `<br><a class="btn btn-outline btn-sm" style="margin-top:0.4rem;" href="${escapeHtml(item.url)}" ${isData ? 'download="timetable.pdf"' : 'target="_blank" rel="noopener noreferrer"'}>${escapeHtml(t("download"))} ↗</a>`;
        }
        return `
          <tr>
            <td><span class="badge badge-saffron">${escapeHtml(item.trade || "All")}</span></td>
            <td><strong>${escapeHtml(localize(item, "title"))}</strong></td>
            <td>${escapeHtml(item.timing || "-")}<br><small style="color:var(--text-muted);">${escapeHtml(item.date || "")}</small></td>
            <td>${actionHtml}</td>
          </tr>
        `;
      }).join("");
    }

    // 7. Statutory Committees (statutory.html)
    renderStatutoryTable("rti-table-body", siteData.statutory && siteData.statutory.rti);
    renderStatutoryTable("antiragging-table-body", siteData.statutory && siteData.statutory.antiRagging);
    renderStatutoryTable("icc-table-body", siteData.statutory && siteData.statutory.icc);

    // 8. Gallery Grid (gallery.html)
    renderGallery();
  }

  function renderStatutoryTable(elId, rows) {
    const el = document.getElementById(elId);
    if (!el || !rows) return;
    el.innerHTML = rows.map((r, idx) => `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td><strong>${escapeHtml(localize(r, "name"))}</strong></td>
        <td>${escapeHtml(localize(r, "role"))}</td>
        <td>${escapeHtml(r.contact || OFFICIAL_EMAIL)}</td>
      </tr>
    `).join("");
  }

  /* ----------------------------------------------------------------------
     Notice Ticker Controls
     ---------------------------------------------------------------------- */
  function initTickerControls() {
    const btn = document.getElementById("ticker-pause-btn");
    const track = document.getElementById("notice-ticker-track");
    if (!btn || !track) return;
    btn.addEventListener("click", () => {
      const paused = track.classList.toggle("paused");
      btn.textContent = paused ? "▶ " + t("playTicker") : "❚❚ " + t("pauseTicker");
      btn.setAttribute("aria-pressed", String(paused));
    });
  }

  /* ----------------------------------------------------------------------
     Accessible Tabs (Trainee Corner & Statutory)
     ---------------------------------------------------------------------- */
  function initTabs() {
    document.querySelectorAll("[data-tabs-root]").forEach(root => {
      const buttons = root.querySelectorAll(".tab-btn");
      const panels = root.querySelectorAll(".tab-panel");

      function activate(tabId) {
        buttons.forEach(b => {
          const active = b.dataset.tab === tabId;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach(p => {
          p.classList.toggle("active", p.id === tabId);
        });
      }

      buttons.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          activate(btn.dataset.tab);
          if (history.replaceState) history.replaceState(null, "", "#" + btn.dataset.tab);
        });
        btn.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight") {
            const next = buttons[(idx + 1) % buttons.length];
            next.focus(); next.click();
          } else if (e.key === "ArrowLeft") {
            const prev = buttons[(idx - 1 + buttons.length) % buttons.length];
            prev.focus(); prev.click();
          }
        });
      });

      // Open tab from URL hash if present
      const hash = (window.location.hash || "").replace("#", "");
      if (hash && root.querySelector(`[data-tab="${hash}"]`)) {
        activate(hash);
      }
    });
  }

  /* ----------------------------------------------------------------------
     MahaDBT Document Checklist (persisted in localStorage)
     ---------------------------------------------------------------------- */
  function initMahadbtChecklist() {
    const boxes = document.querySelectorAll("[data-check-id]");
    if (!boxes.length) return;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.mahadbtChecklist) || "{}"); } catch {}
    boxes.forEach(box => {
      const id = box.dataset.checkId;
      box.checked = Boolean(saved[id]);
      box.addEventListener("change", () => {
        saved[id] = box.checked;
        localStorage.setItem(STORAGE_KEYS.mahadbtChecklist, JSON.stringify(saved));
      });
    });
  }

  /* ----------------------------------------------------------------------
     Interactive CBT Mini Mock Quiz (Trainee Corner)
     ---------------------------------------------------------------------- */
  const CBT_QUESTIONS = {
    copa: [
      {
        qMr: "CPU चे पूर्ण रूप काय आहे?",
        qEn: "What is the full form of CPU?",
        opts: ["Central Process Unit", "Central Processing Unit", "Computer Personal Unit", "Control Program Unit"],
        ans: 1
      },
      {
        qMr: "HTML चा उपयोग प्रामुख्याने कशासाठी केला जातो?",
        qEn: "HTML is primarily used for?",
        opts: ["Operating System तयार करण्यासाठी", "Web Pages ची रचना करण्यासाठी", "डेटाबेस बॅकअपसाठी", "नेटवर्क केबलिंगसाठी"],
        ans: 1
      },
      {
        qMr: "MS Excel मध्ये सूत्र (Formula) कोणत्या चिन्हाने सुरू होते?",
        qEn: "In MS Excel, every formula begins with which symbol?",
        opts: ["#", "@", "=", "&"],
        ans: 2
      },
      {
        qMr: "खालीलपैकी कोणते Input Device आहे?",
        qEn: "Which of the following is an Input Device?",
        opts: ["Monitor", "Printer", "Keyboard", "Speaker"],
        ans: 2
      },
      {
        qMr: "HTTPS मधील 'S' चा अर्थ काय आहे?",
        qEn: "What does 'S' stand for in HTTPS?",
        opts: ["Simple", "Secure", "System", "Server"],
        ans: 1
      }
    ],
    wireman: [
      {
        qMr: "विद्युत प्रवाहाचे (Electric Current) SI एकक कोणते आहे?",
        qEn: "What is the SI unit of Electric Current?",
        opts: ["Volt", "Ohm", "Ampere", "Watt"],
        ans: 2
      },
      {
        qMr: "भारतात घरगुती AC विद्युत पुरवठ्याची वारंवारता (Frequency) किती असते?",
        qEn: "What is the standard frequency of domestic AC supply in India?",
        opts: ["60 Hz", "50 Hz", "100 Hz", "25 Hz"],
        ans: 1
      },
      {
        qMr: "विद्युत शॉकपासून संरक्षणासाठी उपकरणांना काय केले जाते?",
        qEn: "What is done to electrical appliances for protection against electric shock?",
        opts: ["Painting", "Earthing", "Soldering", "Annealing"],
        ans: 1
      },
      {
        qMr: "ओमच्या नियमानुसार (Ohm's Law) कोणते सूत्र योग्य आहे?",
        qEn: "According to Ohm's Law, which formula is correct?",
        opts: ["V = I / R", "V = I × R", "I = V × R", "R = I / V"],
        ans: 1
      },
      {
        qMr: "विद्युत अग्नी (Electrical Fire) विझवण्यासाठी कोणता अग्निशामक वापरतात?",
        qEn: "Which fire extinguisher is used for electrical fires?",
        opts: ["पाणी (Water)", "CO2 / Dry Powder", "फोम (Foam)", "काहीही नाही"],
        ans: 1
      }
    ]
  };

  function initCbtQuiz() {
    const startBtns = document.querySelectorAll("[data-quiz-trade]");
    if (!startBtns.length) return;
    let modal = document.getElementById("quiz-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "quiz-modal";
      modal.className = "modal-backdrop";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = `
        <div class="modal-box">
          <div class="modal-header">
            <h2 class="modal-title" id="quiz-modal-title">CBT Mock Test</h2>
            <button type="button" class="modal-close" id="quiz-modal-close" aria-label="Close">×</button>
          </div>
          <div class="modal-body" id="quiz-modal-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });
      modal.querySelector("#quiz-modal-close").addEventListener("click", () => modal.classList.remove("open"));
    }

    function launchQuiz(trade) {
      const qs = CBT_QUESTIONS[trade] || CBT_QUESTIONS.copa;
      let idx = 0;
      let score = 0;
      document.getElementById("quiz-modal-title").textContent =
        (trade === "copa" ? "COPA" : "Wireman") + " — CBT Practice Quiz";
      const body = document.getElementById("quiz-modal-body");

      function renderQ() {
        if (idx >= qs.length) {
          const pct = Math.round((score / qs.length) * 100);
          body.innerHTML = `
            <div style="text-align:center;padding:1.25rem 0;">
              <div style="font-size:2.5rem;font-weight:800;color:var(--navy);">${score} / ${qs.length} (${pct}%)</div>
              <h3 style="margin:0.5rem 0 1.25rem;color:var(--saffron-dark);">${escapeHtml(t("quizScoreTitle"))}</h3>
              <button type="button" class="btn btn-primary" id="quiz-restart">${escapeHtml(t("quizRestartBtn"))}</button>
            </div>
          `;
          body.querySelector("#quiz-restart").addEventListener("click", () => launchQuiz(trade));
          return;
        }
        const q = qs[idx];
        const qText = currentLang === "en" ? q.qEn : q.qMr;
        body.innerHTML = `
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--text-muted);margin-bottom:0.75rem;">
            <span>Q ${idx + 1} / ${qs.length}</span>
            <span>Score: ${score}</span>
          </div>
          <h3 style="margin:0 0 1rem;color:var(--navy);font-size:1.08rem;">${escapeHtml(qText)}</h3>
          <div id="quiz-opts">
            ${q.opts.map((opt, oIdx) => `
              <button type="button" class="quiz-option" data-oidx="${oIdx}">
                <strong>${String.fromCharCode(65 + oIdx)}.</strong> <span>${escapeHtml(opt)}</span>
              </button>
            `).join("")}
          </div>
          <div style="margin-top:1rem;text-align:right;">
            <button type="button" class="btn btn-accent btn-sm" id="quiz-next" style="display:none;">${escapeHtml(t("quizNextBtn"))} →</button>
          </div>
        `;
        const optBtns = body.querySelectorAll(".quiz-option");
        const nextBtn = body.querySelector("#quiz-next");
        let answered = false;
        optBtns.forEach(ob => {
          ob.addEventListener("click", () => {
            if (answered) return;
            answered = true;
            const chosen = parseInt(ob.dataset.oidx, 10);
            if (chosen === q.ans) {
              score++;
              ob.classList.add("correct");
            } else {
              ob.classList.add("wrong");
              optBtns[q.ans].classList.add("correct");
            }
            nextBtn.style.display = "inline-flex";
          });
        });
        nextBtn.addEventListener("click", () => { idx++; renderQ(); });
      }

      renderQ();
      modal.classList.add("open");
    }

    startBtns.forEach(btn => {
      btn.addEventListener("click", () => launchQuiz(btn.dataset.quizTrade));
    });
  }

  /* ----------------------------------------------------------------------
     Gallery Filter & Accessible Lightbox (gallery.html)
     ---------------------------------------------------------------------- */
  let galleryFilter = "all";
  let lightboxItems = [];
  let lightboxIdx = 0;

  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid || !siteData) return;
    const all = siteData.gallery || [];
    lightboxItems = galleryFilter === "all" ? all : all.filter(g => g.category === galleryFilter);

    grid.innerHTML = lightboxItems.map((item, idx) => `
      <button type="button" class="gallery-card" data-gidx="${idx}">
        <img class="gallery-thumb" src="${escapeHtml(item.src)}" alt="${escapeHtml(localize(item, "caption"))}" loading="lazy">
        <div class="gallery-meta">
          <span class="gallery-cat">${escapeHtml(item.category)}</span>
          <div class="gallery-caption">${escapeHtml(localize(item, "caption"))}</div>
        </div>
      </button>
    `).join("");

    grid.querySelectorAll(".gallery-card").forEach(card => {
      card.addEventListener("click", () => openLightbox(parseInt(card.dataset.gidx, 10)));
    });
  }

  function initGalleryControls() {
    const filterBtns = document.querySelectorAll("[data-gallery-filter]");
    if (!filterBtns.length) return;
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        galleryFilter = btn.dataset.galleryFilter;
        filterBtns.forEach(b => b.classList.toggle("active", b === btn));
        renderGallery();
      });
    });

    const lb = document.getElementById("lightbox-modal");
    if (!lb) return;
    document.getElementById("lb-close").addEventListener("click", () => lb.classList.remove("open"));
    document.getElementById("lb-prev").addEventListener("click", () => stepLightbox(-1));
    document.getElementById("lb-next").addEventListener("click", () => stepLightbox(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("open"); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") lb.classList.remove("open");
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  function openLightbox(idx) {
    if (!lightboxItems.length) return;
    lightboxIdx = idx;
    updateLightbox();
    document.getElementById("lightbox-modal").classList.add("open");
    document.getElementById("lb-close").focus();
  }

  function stepLightbox(delta) {
    if (!lightboxItems.length) return;
    lightboxIdx = (lightboxIdx + delta + lightboxItems.length) % lightboxItems.length;
    updateLightbox();
  }

  function updateLightbox() {
    const item = lightboxItems[lightboxIdx];
    const img = document.getElementById("lb-img");
    const cap = document.getElementById("lb-caption");
    const cnt = document.getElementById("lb-count");
    img.src = item.src;
    img.alt = localize(item, "caption");
    cap.textContent = localize(item, "caption");
    cnt.textContent = `${lightboxIdx + 1} / ${lightboxItems.length}`;
  }

  /* ----------------------------------------------------------------------
     Placement & Alumni Forms (mailto: + Optional Formspree Endpoint)
     ---------------------------------------------------------------------- */
  function initPlacementForms() {
    bindValidatedMailtoForm("alumni-form", "alumni-status", "Alumni Registration — Govt. ITI Lohara", (fd) => [
      `Name: ${fd.get("name")}`,
      `Trade: ${fd.get("trade")}`,
      `Pass-out Year: ${fd.get("passYear")}`,
      `Current Company / Self-Employed: ${fd.get("company")}`,
      `Contact Number: ${fd.get("phone")}`,
      `Email: ${fd.get("email")}`
    ].join("\n"));

    bindValidatedMailtoForm("recruiter-form", "recruiter-status", "Rojgar Melava / Recruitment Enquiry — Govt. ITI Lohara", (fd) => [
      `Company Name: ${fd.get("companyName")}`,
      `HR Contact: ${fd.get("hrContact")}`,
      `Required Trade: ${fd.get("reqTrade")}`,
      `Vacancies: ${fd.get("vacancies")}`,
      `Proposed Date: ${fd.get("proposedDate")}`,
      `Additional Details: ${fd.get("notes") || "-"}`
    ].join("\n"));
  }

  function bindValidatedMailtoForm(formId, statusId, subject, buildBody) {
    const form = document.getElementById(formId);
    const status = document.getElementById(statusId);
    if (!form || !status) return;

    const copyBtn = form.querySelector("[data-copy-form]");

    function validate() {
      let valid = true;
      form.querySelectorAll("[required]").forEach(input => {
        const err = input.parentElement.querySelector(".form-error");
        let ok = input.value.trim().length > 0;
        if (ok && input.type === "email") {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        }
        if (ok && input.dataset.validate === "phone") {
          ok = /^[0-9+\-\s]{10,14}$/.test(input.value.trim());
        }
        if (err) err.classList.toggle("show", !ok);
        if (!ok) valid = false;
      });
      return valid;
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        if (!validate()) return;
        const text = `To: ${OFFICIAL_EMAIL}\nSubject: ${subject}\n\n${buildBody(new FormData(form))}`;
        navigator.clipboard.writeText(text).then(() => {
          status.innerHTML = `<div class="alert alert-success">${escapeHtml(t("copied"))} — <strong>${OFFICIAL_EMAIL}</strong></div>`;
        }).catch(() => {
          status.innerHTML = `<div class="alert alert-info"><pre style="white-space:pre-wrap;margin:0;">${escapeHtml(text)}</pre></div>`;
        });
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) return;
      const fd = new FormData(form);
      const bodyText = buildBody(fd);

      if (FORM_ENDPOINT) {
        try {
          const resp = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(Object.fromEntries(fd.entries()))
          });
          if (resp.ok) {
            status.innerHTML = `<div class="alert alert-success">Submitted successfully to Govt. ITI Lohara!</div>`;
            form.reset();
            return;
          }
        } catch (err) {
          console.warn("Endpoint submit failed, falling back to mailto:", err);
        }
      }

      const mailtoUrl = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      status.innerHTML = `
        <div class="alert alert-success">
          <strong>${escapeHtml(t("emailSentTitle"))}!</strong><br>
          ${escapeHtml(t("mailtoNote"))}<br>
          <a href="${escapeHtml(mailtoUrl)}" style="font-weight:700;text-decoration:underline;">Open Email App (${OFFICIAL_EMAIL})</a>
        </div>
      `;
      window.location.href = mailtoUrl;
    });
  }

  /* ----------------------------------------------------------------------
     Copy Email Helpers (Contact Page)
     ---------------------------------------------------------------------- */
  function initCopyButtons() {
    document.querySelectorAll("[data-copy-text]").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.copyText;
        const orig = btn.textContent;
        navigator.clipboard.writeText(val).then(() => {
          btn.textContent = "✓ " + t("copied");
          setTimeout(() => { btn.textContent = orig; }, 2000);
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     Global Escape for Modals
     ---------------------------------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-backdrop.open").forEach(m => m.classList.remove("open"));
    }
  });

  /* ----------------------------------------------------------------------
     Expose Utility API (also used by admin.js)
     ---------------------------------------------------------------------- */
  window.ITI_APP = {
    STORAGE_KEYS,
    OFFICIAL_EMAIL,
    loadSiteData,
    getSiteData: () => siteData,
    getLang: () => currentLang,
    t,
    escapeHtml
  };

  /* ----------------------------------------------------------------------
     Boot
     ---------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", async () => {
    applySavedAccessibility();
    renderHeader();
    applyTranslations();
    await loadSiteData();
    renderFooter();
    renderDynamicSections();
    initHeroSlider();
    initTickerControls();
    initTabs();
    initMahadbtChecklist();
    initCbtQuiz();
    initGalleryControls();
    initPlacementForms();
    initCopyButtons();
  });
})();
