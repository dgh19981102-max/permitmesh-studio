// Main UI controller for PermitMesh · SolarQuote Studio (Site 1).
import { SolarDesignModel, PANELS, INVERTER_BESS_KITS, PRESET_SCENARIOS, PARTNER_ORACLE_PAGE_URL } from "./solar-model.js";
import { renderSldSvg } from "./sld-renderer.js";

export class App {
  static page = null;

  constructor() {
    this.model = new SolarDesignModel();
    this.activePresetId = "austin_busbar_trap";
  }

  getState() {
    return {
      siteName: "PermitMesh SolarQuote Studio",
      version: this.model.version,
      config: { ...this.model.config },
      metrics: this.model.getComputedMetrics(),
      anonymizedSpecsForAhj: this.model.getAnonymizedSpecs(),
      ahjAudit: this.model.ahjAudit,
      latestPackage: this.model.finalizedPackages[0] || null,
      catalog: this.model.getCatalog(),
      partnerOracleUrl: PARTNER_ORACLE_PAGE_URL
    };
  }

  configureSystem(patch) {
    if (patch.presetId) {
      this.activePresetId = patch.presetId;
    } else {
      this.activePresetId = null;
    }
    const res = this.model.updateConfig(patch);
    if (res.ok) this.renderAll();
    return res;
  }

  recordAhjFindings(findings) {
    const res = this.model.recordAhjFindings(findings);
    if (res.ok) this.renderAll();
    return res;
  }

  checkFinalizePackage(args) {
    return this.model.checkFinalizePackage(args);
  }

  finalizePermitPackage(args) {
    const res = this.model.finalizePermitPackage(args);
    if (res.ok) this.renderAll();
    return res;
  }

  mount() {
    if (typeof document === "undefined") return;
    this.populateSelects();
    this.bindControls();
    this.renderAll();
  }

  populateSelects() {
    const pSel = document.querySelector("#s-panel");
    const kSel = document.querySelector("#s-kit");
    if (pSel) {
      pSel.innerHTML = PANELS.map((p) => `<option value="${p.id}">${p.name} (${p.watts}W)</option>`).join("");
    }
    if (kSel) {
      kSel.innerHTML = INVERTER_BESS_KITS.map((k) => `<option value="${k.id}">${k.name}</option>`).join("");
    }
  }

  bindControls() {
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.configureSystem({ presetId: btn.dataset.preset });
      });
    });

    const syncFromForm = () => {
      this.configureSystem({
        jurisdictionId: document.querySelector("#s-jurisdiction").value,
        panelId: document.querySelector("#s-panel").value,
        panelCount: Number(document.querySelector("#s-panel-count").value),
        kitId: document.querySelector("#s-kit").value,
        bessUnitCount: Number(document.querySelector("#s-bess-units").value),
        busbarAmps: Number(document.querySelector("#s-busbar").value),
        mainBreakerAmps: Number(document.querySelector("#s-main-breaker").value),
        interconnectionType: document.querySelector("#s-interconn").value,
        supplyTapLengthFt: Number(document.querySelector("#s-tap-len").value),
        pcsEnabled: document.querySelector("#s-pcs").checked,
        pcsLimitAmps: Number(document.querySelector("#s-pcs-amps").value),
        bessLocation: document.querySelector("#s-bess-loc").value,
        clearanceFt: Number(document.querySelector("#s-clearance").value),
        bollardProtected: document.querySelector("#s-bollard").checked
      });
    };

    const form = document.querySelector("#studio-form");
    if (form) form.addEventListener("change", syncFromForm);

    const dlBtn = document.querySelector("#download-svg-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        const svg = renderSldSvg(this.model.config, this.model.getComputedMetrics(), this.model.ahjAudit);
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `PermitMesh-SLD-${this.model.config.jurisdictionId}.svg`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    const finForm = document.querySelector("#finalize-form");
    if (finForm) {
      finForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const msg = document.querySelector("#finalize-msg");
        const res = this.finalizePermitPackage({
          projectRef: document.querySelector("#f-proj-ref").value,
          installerOrg: document.querySelector("#f-installer-org").value,
          expectedVersion: this.model.version
        });
        if (msg) {
          msg.textContent = res.ok
            ? `Locked Permit Package ${res.packageId} (${res.systemSummary}) · Status: ${res.ahjVerdict}`
            : `Cannot finalize: ${res.reason}`;
          msg.className = res.ok ? "notice notice-ok" : "notice notice-err";
        }
      });
    }
  }

  renderAll() {
    if (typeof document === "undefined") return;
    const c = this.model.config;
    const m = this.model.getComputedMetrics();

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === this.activePresetId);
    });

    const setVal = (id, val) => { const el = document.querySelector(id); if (el) el.value = val; };
    const setChk = (id, val) => { const el = document.querySelector(id); if (el) el.checked = Boolean(val); };

    setVal("#s-jurisdiction", c.jurisdictionId);
    setVal("#s-panel", c.panelId);
    setVal("#s-panel-count", c.panelCount);
    setVal("#s-kit", c.kitId);
    setVal("#s-bess-units", c.bessUnitCount);
    setVal("#s-busbar", c.busbarAmps);
    setVal("#s-main-breaker", c.mainBreakerAmps);
    setVal("#s-interconn", c.interconnectionType);
    setVal("#s-tap-len", c.supplyTapLengthFt);
    setVal("#s-pcs-amps", c.pcsLimitAmps);
    setVal("#s-bess-loc", c.bessLocation);
    setVal("#s-clearance", c.clearanceFt);
    setChk("#s-pcs", c.pcsEnabled);
    setChk("#s-bollard", c.bollardProtected);

    const kpi = document.querySelector("#kpi-strip");
    if (kpi) {
      kpi.innerHTML = `
        <div class="kpi"><span>Array / Inverter</span><strong class="mono">${m.dcKw} kWdc / ${m.acKw} kWac</strong></div>
        <div class="kpi"><span>BESS Storage</span><strong class="mono">${m.totalBessKwh} kWh · ${c.bessLocation}</strong></div>
        <div class="kpi"><span>120% Busbar Check</span><strong class="mono ${m.busbarCompliantLocal ? "ok" : "err"}">${c.interconnectionType === "supply_side_tap" ? `Tap · ${c.supplyTapLengthFt} ft` : `${m.loadSideSumAmps}A / ${m.maxBusbar120Amps}A`}</strong></div>
        <div class="kpi"><span>Design Version</span><strong class="mono">v${this.model.version}${m.estimatedMpuSavingsUsd ? ` · Saved $${m.estimatedMpuSavingsUsd}` : ""}</strong></div>
      `;
    }

    const sldBox = document.querySelector("#sld-canvas");
    if (sldBox) {
      sldBox.innerHTML = renderSldSvg(c, m, this.model.ahjAudit);
    }

    const auditPanel = document.querySelector("#ahj-panel");
    if (auditPanel) {
      if (!this.model.ahjAudit) {
        auditPanel.innerHTML = `
          <div class="empty-audit">
            <p>Design <strong>v${this.model.version}</strong> has not been audited by the external municipal oracle yet.</p>
            <p class="muted">Ask the assistant below to verify this system against the independent <a id="partner-oracle-link" href="${PARTNER_ORACLE_PAGE_URL}" target="_blank" rel="noopener">PermitMesh AHJ Code Oracle ↗</a>. A consent card will display the exact anonymized technical payload before anything leaves your browser.</p>
          </div>`;
      } else {
        const a = this.model.ahjAudit;
        auditPanel.innerHTML = `
          <div class="audit-badge ${a.verdict === "PASS" ? "audit-pass" : "audit-redline"}">
            <strong>${a.verdict} (NEC ${a.necEdition})</strong> — ${a.summary}
          </div>
          ${a.redlines.length ? `<h4>Blocking Plan-Check Redlines</h4><ul class="redline-ul">${a.redlines.map((r) => `<li>${r}</li>`).join("")}</ul>` : ""}
          ${a.requiredPlacards.length ? `
            <h4>Mandatory Field Warning Placards (${a.requiredPlacards.length})</h4>
            <div class="placard-grid">
              ${a.requiredPlacards.map((p) => {
                const isWarn = p.includes("706.15") || p.includes("702.7") || p.includes("705.13");
                return `<div class="nec-placard ${isWarn ? "placard-amber" : "placard-red"}"><span>${isWarn ? "CAUTION" : "WARNING"}</span><p>${p}</p></div>`;
              }).join("")}
            </div>
          ` : ""}
          <p class="muted" style="margin-top:10px">Audited cross-origin via <a id="partner-oracle-link" href="${PARTNER_ORACLE_PAGE_URL}" target="_blank" rel="noopener">PermitMesh AHJ Code Oracle ↗</a></p>
        `;
      }
    }

    const pkgList = document.querySelector("#packages-list");
    if (pkgList) {
      if (!this.model.finalizedPackages.length) {
        pkgList.innerHTML = `<p class="muted">No permit packages locked yet.</p>`;
      } else {
        pkgList.innerHTML = this.model.finalizedPackages.map((p) => `
          <div class="pkg-item">
            <strong class="mono">${p.packageId}</strong> · ${p.projectRef} (${p.installerOrg}) — ${p.systemSummary} · <span class="status-chip">${p.ahjVerdict}</span>
          </div>
        `).join("");
      }
    }
  }
}

App.page = new App();
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.mount());
  } else {
    App.page.mount();
  }
}
