/* ==========================================================================
   Static Admin Panel Logic (GitHub Pages Compatible)
   Swami Ramanand Teerth Government ITI, Lohara
   --------------------------------------------------------------------------
   HOW TO CHANGE THE ADMIN PIN:
   Update ADMIN_PIN below. Note: This is a client-side convenience gate for
   static hosting (GitHub Pages). Do NOT store sensitive credentials inside
   public repository files.
   ========================================================================== */

(function () {
  "use strict";

  const ADMIN_PIN = "iti2026";
  const SESSION_KEY = "iti_lohara_admin_unlocked";

  let workingData = null;

  function esc(str) {
    return window.ITI_APP.escapeHtml(str);
  }

  function showToast(msg, type = "success") {
    const el = document.getElementById("admin-toast");
    if (!el) return;
    el.innerHTML = `<div class="alert alert-${type}" role="status">${esc(msg)}</div>`;
    setTimeout(() => { el.innerHTML = ""; }, 4000);
  }

  function persistLocal() {
    workingData.meta = workingData.meta || {};
    workingData.meta.lastUpdated = new Date().toISOString().slice(0, 10);
    try {
      localStorage.setItem(window.ITI_APP.STORAGE_KEYS.siteDataOverride, JSON.stringify(workingData));
      showToast("Saved to browser preview (localStorage). Click 'Download Updated site-data.json' to publish on GitHub.");
    } catch (err) {
      showToast("Storage quota exceeded! Remove large uploaded files or use external URLs instead.", "danger");
    }
    renderAllLists();
  }

  function readFileAsDataUrl(file, maxBytes = 1024 * 1024) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve("");
      if (file.size > maxBytes) {
        return reject(new Error("File exceeds 1 MB. Please use a Google Drive/GitHub URL for larger files."));
      }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });
  }

  function resizeImageToDataUrl(file, maxWidth = 1000, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => reject(new Error("Invalid image file."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.readAsDataURL(file);
    });
  }

  function renderAllLists() {
    if (!workingData) return;

    // Notices
    const nList = document.getElementById("admin-notices-list");
    nList.innerHTML = (workingData.notices || []).map((n, i) => `
      <div class="admin-item">
        <div style="flex:1;min-width:220px;">
          <strong>${esc(n.titleMr)}</strong><br>
          <small style="color:var(--text-muted);">${esc(n.titleEn)} | ${esc(n.date)} | ${esc(n.category)} ${n.isNew ? "• NEW" : ""}</small>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-del="notices" data-idx="${i}">Delete</button>
      </div>
    `).join("") || `<p style="color:var(--text-muted);">No notices yet.</p>`;

    // Timetables
    const ttList = document.getElementById("admin-timetables-list");
    ttList.innerHTML = (workingData.timetables || []).map((tt, i) => `
      <div class="admin-item">
        <div style="flex:1;min-width:220px;">
          <span class="badge badge-saffron">${esc(tt.trade)}</span> <strong>${esc(tt.titleMr)}</strong><br>
          <small style="color:var(--text-muted);">${esc(tt.timing || "")} ${tt.url ? "• Link/PDF attached" : ""}</small>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-del="timetables" data-idx="${i}">Delete</button>
      </div>
    `).join("") || `<p style="color:var(--text-muted);">No timetables yet.</p>`;

    // Study materials
    const smList = document.getElementById("admin-study-list");
    smList.innerHTML = (workingData.studyMaterials || []).map((s, i) => `
      <div class="admin-item">
        <div style="flex:1;min-width:220px;">
          <span class="badge badge-saffron">${esc(s.trade)}</span> <span class="badge">${esc(s.type)}</span> <strong>${esc(s.titleMr)}</strong><br>
          <small style="color:var(--text-muted);">${esc(s.titleEn)}</small>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-del="studyMaterials" data-idx="${i}">Delete</button>
      </div>
    `).join("") || `<p style="color:var(--text-muted);">No study materials yet.</p>`;

    // Gallery
    const gList = document.getElementById("admin-gallery-list");
    gList.innerHTML = (workingData.gallery || []).map((g, i) => `
      <div class="admin-item">
        <div style="display:flex;align-items:center;gap:0.85rem;flex:1;min-width:220px;">
          <img class="admin-thumb" src="${esc(g.src)}" alt="${esc(g.captionEn)}">
          <div>
            <span class="badge">${esc(g.category)}</span><br>
            <strong>${esc(g.captionMr)}</strong><br>
            <small style="color:var(--text-muted);">${esc(g.captionEn)}</small>
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-del="gallery" data-idx="${i}">Remove</button>
      </div>
    `).join("") || `<p style="color:var(--text-muted);">No gallery photos.</p>`;

    // Principal form populate
    const pf = document.getElementById("form-principal");
    if (pf && workingData.principal) {
      pf.nameMr.value = workingData.principal.nameMr || "";
      pf.nameEn.value = workingData.principal.nameEn || "";
      pf.designationMr.value = workingData.principal.designationMr || "";
      pf.phone.value = workingData.principal.phone || "";
      pf.messageMr.value = workingData.principal.messageMr || "";
      pf.messageEn.value = workingData.principal.messageEn || "";
    }

    // IMC
    const imcList = document.getElementById("admin-imc-list");
    imcList.innerHTML = (workingData.imc || []).map((m, i) => `
      <div class="admin-item">
        <div style="flex:1;min-width:220px;">
          <strong>${i + 1}. ${esc(m.nameMr)} (${esc(m.nameEn)})</strong><br>
          <small style="color:var(--text-muted);">${esc(m.roleMr)} | ${esc(m.contact || "-")}</small>
        </div>
        <button type="button" class="btn btn-danger btn-sm" data-del="imc" data-idx="${i}">Delete</button>
      </div>
    `).join("");

    // Statutory
    const stList = document.getElementById("admin-statutory-list");
    const st = workingData.statutory || {};
    stList.innerHTML = ["rti", "antiRagging", "icc"].map(key => {
      const label = key === "rti" ? "RTI" : key === "antiRagging" ? "Anti-Ragging" : "ICC";
      return (st[key] || []).map((r, i) => `
        <div class="admin-item">
          <div style="flex:1;min-width:220px;">
            <span class="badge badge-saffron">${label}</span> <strong>${esc(r.nameMr)}</strong><br>
            <small style="color:var(--text-muted);">${esc(r.roleMr)} | ${esc(r.contact || "-")}</small>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-del-stat="${key}" data-idx="${i}">Delete</button>
        </div>
      `).join("");
    }).join("");

    // Delete handlers
    document.querySelectorAll("[data-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.del;
        const idx = parseInt(btn.dataset.idx, 10);
        if (confirm("Delete this item?")) {
          workingData[key].splice(idx, 1);
          persistLocal();
        }
      });
    });

    document.querySelectorAll("[data-del-stat]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.delStat;
        const idx = parseInt(btn.dataset.idx, 10);
        if (confirm("Delete this committee member?")) {
          workingData.statutory[key].splice(idx, 1);
          persistLocal();
        }
      });
    });
  }

  function bindDashboardForms() {
    // Default date inputs
    const today = new Date().toISOString().slice(0, 10);
    const noticeDate = document.querySelector("#form-add-notice [name='date']");
    if (noticeDate) noticeDate.value = today;

    // Add Notice
    document.getElementById("form-add-notice").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        let url = f.url.value.trim();
        if (f.pdfFile.files[0]) url = await readFileAsDataUrl(f.pdfFile.files[0]);
        workingData.notices = workingData.notices || [];
        workingData.notices.unshift({
          id: "n-" + Date.now(),
          date: f.date.value || today,
          category: f.category.value,
          titleMr: f.titleMr.value.trim(),
          titleEn: f.titleEn.value.trim(),
          url,
          isNew: f.isNew.checked
        });
        f.reset();
        f.date.value = today;
        f.isNew.checked = true;
        persistLocal();
      } catch (err) {
        showToast(err.message, "danger");
      }
    });

    // Add Timetable
    document.getElementById("form-add-timetable").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        let url = f.url.value.trim();
        if (f.pdfFile.files[0]) url = await readFileAsDataUrl(f.pdfFile.files[0]);
        workingData.timetables = workingData.timetables || [];
        workingData.timetables.push({
          id: "tt-" + Date.now(),
          trade: f.trade.value,
          titleMr: f.titleMr.value.trim(),
          titleEn: f.titleEn.value.trim(),
          date: today,
          timing: f.timing.value.trim() || "As per notice",
          notesMr: f.notesMr.value.trim(),
          notesEn: f.notesEn.value.trim(),
          url
        });
        f.reset();
        persistLocal();
      } catch (err) {
        showToast(err.message, "danger");
      }
    });

    // Add Study Material
    document.getElementById("form-add-study").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        let url = f.url.value.trim();
        if (f.pdfFile.files[0]) url = await readFileAsDataUrl(f.pdfFile.files[0]);
        workingData.studyMaterials = workingData.studyMaterials || [];
        workingData.studyMaterials.push({
          id: "sm-" + Date.now(),
          trade: f.trade.value,
          titleMr: f.titleMr.value.trim(),
          titleEn: f.titleEn.value.trim(),
          type: f.type.value,
          url
        });
        f.reset();
        persistLocal();
      } catch (err) {
        showToast(err.message, "danger");
      }
    });

    // Photo preview
    let pendingPhotoDataUrl = "";
    const photoInput = document.getElementById("photo-file-input");
    const previewWrap = document.getElementById("photo-preview-wrap");
    const previewImg = document.getElementById("photo-preview-img");
    photoInput.addEventListener("change", async () => {
      const file = photoInput.files[0];
      if (!file) { previewWrap.style.display = "none"; pendingPhotoDataUrl = ""; return; }
      try {
        pendingPhotoDataUrl = await resizeImageToDataUrl(file, 1000, 0.78);
        previewImg.src = pendingPhotoDataUrl;
        previewWrap.style.display = "block";
      } catch (err) {
        showToast(err.message, "danger");
      }
    });

    // Add Gallery Photo
    document.getElementById("form-add-photo").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const src = pendingPhotoDataUrl || f.srcUrl.value.trim();
      if (!src) {
        showToast("Please upload a photo file or enter an image URL/path.", "warning");
        return;
      }
      workingData.gallery = workingData.gallery || [];
      workingData.gallery.push({
        id: "g-" + Date.now(),
        src,
        category: f.category.value,
        captionMr: f.captionMr.value.trim(),
        captionEn: f.captionEn.value.trim()
      });
      f.reset();
      pendingPhotoDataUrl = "";
      previewWrap.style.display = "none";
      persistLocal();
    });

    // Principal save
    document.getElementById("form-principal").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      workingData.principal = {
        ...workingData.principal,
        nameMr: f.nameMr.value.trim(),
        nameEn: f.nameEn.value.trim(),
        designationMr: f.designationMr.value.trim(),
        phone: f.phone.value.trim(),
        messageMr: f.messageMr.value.trim(),
        messageEn: f.messageEn.value.trim()
      };
      persistLocal();
    });

    // Add IMC member
    document.getElementById("form-add-imc").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      workingData.imc = workingData.imc || [];
      workingData.imc.push({
        id: "imc-" + Date.now(),
        nameMr: f.nameMr.value.trim(),
        nameEn: f.nameEn.value.trim(),
        roleMr: f.roleMr.value.trim(),
        roleEn: f.roleEn.value.trim(),
        contact: f.contact.value.trim()
      });
      f.reset();
      persistLocal();
    });

    // Add Statutory member
    document.getElementById("form-add-statutory").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const key = f.committee.value;
      workingData.statutory = workingData.statutory || { rti: [], antiRagging: [], icc: [] };
      workingData.statutory[key] = workingData.statutory[key] || [];
      workingData.statutory[key].push({
        nameMr: f.nameMr.value.trim(),
        nameEn: f.nameEn.value.trim(),
        roleMr: f.roleMr.value.trim(),
        roleEn: f.roleEn.value.trim(),
        contact: f.contact.value.trim()
      });
      f.reset();
      persistLocal();
    });

    // Download JSON
    document.getElementById("btn-download-json").addEventListener("click", () => {
      const jsonStr = JSON.stringify(workingData, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "site-data.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Downloaded site-data.json! Upload it to data/site-data.json in your GitHub repo to publish.");
    });

    // Import JSON
    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          workingData = parsed;
          persistLocal();
        } catch (err) {
          showToast("Invalid JSON file.", "danger");
        }
      };
      reader.readAsText(file);
    });

    // Reset to published data
    document.getElementById("btn-reset-data").addEventListener("click", async () => {
      if (!confirm("Discard all local preview edits and reload default site-data.json?")) return;
      localStorage.removeItem(window.ITI_APP.STORAGE_KEYS.siteDataOverride);
      workingData = JSON.parse(JSON.stringify(await window.ITI_APP.loadSiteData()));
      renderAllLists();
      showToast("Reset to published site-data.json.", "info");
    });

    // Logout
    document.getElementById("btn-admin-logout").addEventListener("click", () => {
      sessionStorage.removeItem(SESSION_KEY);
      document.getElementById("admin-dashboard-view").style.display = "none";
      document.getElementById("admin-login-view").style.display = "block";
    });
  }

  async function unlockDashboard() {
    workingData = JSON.parse(JSON.stringify(await window.ITI_APP.loadSiteData()));
    document.getElementById("admin-login-view").style.display = "none";
    document.getElementById("admin-dashboard-view").style.display = "block";
    renderAllLists();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("admin-login-form");
    const loginErr = document.getElementById("admin-login-err");
    if (!loginForm) return;

    bindDashboardForms();

    if (sessionStorage.getItem(SESSION_KEY) === "1") {
      unlockDashboard();
    }

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = document.getElementById("admin-pin-input").value.trim();
      if (pin === ADMIN_PIN) {
        loginErr.classList.remove("show");
        sessionStorage.setItem(SESSION_KEY, "1");
        document.getElementById("admin-pin-input").value = "";
        unlockDashboard();
      } else {
        loginErr.classList.add("show");
      }
    });
  });
})();
