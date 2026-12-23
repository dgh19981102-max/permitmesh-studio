// Pure domain model for PermitMesh SolarQuote Studio (Site 1).
// Zero DOM dependencies so page UI, site-actions.js, and bridge/bridge-actions.js share one source of truth.

export const PANELS = [
  { id: "rec_430", name: "REC Alpha Pure-R 430W", watts: 430, voc: 59.4, isc: 8.89 },
  { id: "qcells_410", name: "Qcells Q.PEAK DUO 410W", watts: 410, voc: 37.1, isc: 13.78 },
  { id: "cs_450", name: "Canadian Solar TOPHiKu6 450W", watts: 450, voc: 39.8, isc: 14.21 }
];

export const INVERTER_BESS_KITS = [
  {
    id: "tesla_pw3",
    name: "Tesla Powerwall 3 (11.5 kW Hybrid + 13.5 kWh)",
    inverterAcAmps: 48,
    acKw: 11.5,
    unitKwh: 13.5,
    ul9540Listed: true,
    ul9540aReport: true,
    pcsUl3141Listed: true
  },
  {
    id: "enphase_5p",
    name: "Enphase IQ8M + IQ Battery 5P (7.68 kW + 5.0 kWh/unit)",
    inverterAcAmps: 32,
    acKw: 7.68,
    unitKwh: 5.0,
    ul9540Listed: true,
    ul9540aReport: true,
    pcsUl3141Listed: true
  },
  {
    id: "franklin_ap2",
    name: "FranklinWH aPower 2 + Hybrid (10.0 kW + 15.0 kWh/unit)",
    inverterAcAmps: 42,
    acKw: 10.0,
    unitKwh: 15.0,
    ul9540Listed: true,
    ul9540aReport: true,
    pcsUl3141Listed: true
  },
  {
    id: "unlisted_mix",
    name: "Mix-Match Inverter + Generic LFP Rack (12.0 kW · Unlisted)",
    inverterAcAmps: 50,
    acKw: 12.0,
    unitKwh: 14.3,
    ul9540Listed: false,
    ul9540aReport: false,
    pcsUl3141Listed: false
  }
];

export const PRESET_SCENARIOS = {
  austin_busbar_trap: {
    id: "austin_busbar_trap",
    label: "Austin TX · 120% Busbar Overload (Save $3,800 MPU with PCS)",
    jurisdictionId: "austin_tx",
    panelId: "rec_430",
    panelCount: 24,
    kitId: "tesla_pw3",
    bessUnitCount: 1,
    busbarAmps: 200,
    mainBreakerAmps: 200,
    interconnectionType: "load_side",
    supplyTapLengthFt: 6,
    pcsEnabled: false,
    pcsLimitAmps: 32,
    bessLocation: "garage",
    clearanceFt: 3.5,
    bollardProtected: true
  },
  denver_2026_tap_trap: {
    id: "denver_2026_tap_trap",
    label: "Denver CO · NEC 2026 705.11(C)(1) 15-ft Tap Length Redline",
    jurisdictionId: "denver_co",
    panelId: "cs_450",
    panelCount: 22,
    kitId: "tesla_pw3",
    bessUnitCount: 1,
    busbarAmps: 200,
    mainBreakerAmps: 200,
    interconnectionType: "supply_side_tap",
    supplyTapLengthFt: 15,
    pcsEnabled: false,
    pcsLimitAmps: 32,
    bessLocation: "garage",
    clearanceFt: 3.5,
    bollardProtected: true
  },
  sandiego_bess_fire_trap: {
    id: "sandiego_bess_fire_trap",
    label: "San Diego CA · NFPA 855 Garage 45 kWh + 1.5 ft Clearance Trap",
    jurisdictionId: "san_diego_ca",
    panelId: "qcells_410",
    panelCount: 26,
    kitId: "franklin_ap2",
    bessUnitCount: 3,
    busbarAmps: 200,
    mainBreakerAmps: 175,
    interconnectionType: "load_side",
    supplyTapLengthFt: 6,
    pcsEnabled: true,
    pcsLimitAmps: 42,
    bessLocation: "garage",
    clearanceFt: 1.5,
    bollardProtected: false
  }
};

export const PARTNER_ORACLE_PAGE_URL = "https://dgh19981102-max.github.io/permitmesh-ahj-oracle/";

export class SolarDesignModel {
  constructor() {
    this.version = 1;
    this.config = { ...PRESET_SCENARIOS.austin_busbar_trap };
    this.ahjAudit = null; // Recorded from cross-site AHJ Code Oracle audit
    this.finalizedPackages = [];
  }

  getCatalog() {
    return {
      panels: PANELS,
      inverterBessKits: INVERTER_BESS_KITS,
      presets: Object.values(PRESET_SCENARIOS).map((p) => ({ id: p.id, label: p.label, jurisdictionId: p.jurisdictionId })),
      partnerOracleUrl: PARTNER_ORACLE_PAGE_URL
    };
  }

  getComputedMetrics() {
    const panel = PANELS.find((p) => p.id === this.config.panelId) || PANELS[0];
    const kit = INVERTER_BESS_KITS.find((k) => k.id === this.config.kitId) || INVERTER_BESS_KITS[0];
    const dcKw = Number(((panel.watts * this.config.panelCount) / 1000).toFixed(2));
    const acKw = kit.acKw;
    const dcAcRatio = Number((dcKw / acKw).toFixed(2));
    const totalBessKwh = Number((kit.unitKwh * this.config.bessUnitCount).toFixed(1));
    const effectiveAmps = this.config.pcsEnabled
      ? Math.min(kit.inverterAcAmps, this.config.pcsLimitAmps)
      : kit.inverterAcAmps;
    const backfeed125 = Math.ceil(effectiveAmps * 1.25);
    const maxBusbar120 = Math.floor(this.config.busbarAmps * 1.2);
    const loadSideSum = this.config.mainBreakerAmps + backfeed125;
    const busbarCompliantLocal = this.config.interconnectionType === "supply_side_tap" || loadSideSum <= maxBusbar120;
    const estimatedMpuSavingsUsd = (this.config.interconnectionType === "load_side" && this.config.pcsEnabled && busbarCompliantLocal) ? 3800 : 0;

    return {
      panelName: panel.name,
      kitName: kit.name,
      dcKw,
      acKw,
      dcAcRatio,
      inverterAcAmps: kit.inverterAcAmps,
      effectiveAcAmps: effectiveAmps,
      backfeed125Amps: backfeed125,
      maxBusbar120Amps: maxBusbar120,
      loadSideSumAmps: loadSideSum,
      busbarCompliantLocal,
      totalBessKwh,
      ul9540Listed: kit.ul9540Listed,
      ul9540aReport: kit.ul9540aReport,
      pcsUl3141Listed: kit.pcsUl3141Listed,
      estimatedMpuSavingsUsd
    };
  }

  /**
   * Returns anonymized technical specs safe to transmit to an external AHJ Code Oracle peer.
   * Contains strictly electrical/structural parameters — never homeowner PII.
   */
  getAnonymizedSpecs() {
    const m = this.getComputedMetrics();
    return {
      jurisdictionId: this.config.jurisdictionId,
      inverterAcAmps: m.inverterAcAmps,
      busbarAmps: this.config.busbarAmps,
      mainBreakerAmps: this.config.mainBreakerAmps,
      interconnectionType: this.config.interconnectionType,
      supplyTapLengthFt: this.config.supplyTapLengthFt,
      pcsEnabled: this.config.pcsEnabled,
      pcsLimitAmps: this.config.pcsLimitAmps,
      pcsUl3141Listed: m.pcsUl3141Listed,
      bessKwh: m.totalBessKwh,
      bessUnitCount: this.config.bessUnitCount,
      bessLocation: this.config.bessLocation,
      clearanceFt: this.config.clearanceFt,
      ul9540Listed: m.ul9540Listed,
      ul9540aReport: m.ul9540aReport,
      bollardProtected: this.config.bollardProtected
    };
  }

  applyPreset(presetId) {
    const preset = PRESET_SCENARIOS[presetId];
    if (!preset) {
      return { ok: false, field: "presetId", reason: `Unknown presetId "${presetId}".` };
    }
    this.config = { ...preset };
    this.ahjAudit = null;
    this.version += 1;
    return { ok: true, version: this.version, config: { ...this.config }, metrics: this.getComputedMetrics() };
  }

  updateConfig(patch) {
    const next = { ...this.config };
    if (patch.presetId) {
      const preset = PRESET_SCENARIOS[patch.presetId];
      if (!preset) return { ok: false, field: "presetId", reason: `Unknown presetId "${patch.presetId}".` };
      Object.assign(next, preset);
    }
    if (patch.jurisdictionId !== undefined) {
      const allowed = ["austin_tx", "denver_co", "san_diego_ca", "phoenix_az", "tampa_fl"];
      if (!allowed.includes(patch.jurisdictionId)) {
        return { ok: false, field: "jurisdictionId", reason: `Unsupported jurisdictionId "${patch.jurisdictionId}".` };
      }
      next.jurisdictionId = patch.jurisdictionId;
    }
    if (patch.panelId !== undefined) {
      if (!PANELS.some((p) => p.id === patch.panelId)) return { ok: false, field: "panelId", reason: "Invalid panelId." };
      next.panelId = patch.panelId;
    }
    if (patch.panelCount !== undefined) {
      const n = Number(patch.panelCount);
      if (!Number.isInteger(n) || n < 4 || n > 60) return { ok: false, field: "panelCount", reason: "panelCount must be an integer between 4 and 60." };
      next.panelCount = n;
    }
    if (patch.kitId !== undefined) {
      if (!INVERTER_BESS_KITS.some((k) => k.id === patch.kitId)) return { ok: false, field: "kitId", reason: "Invalid kitId." };
      next.kitId = patch.kitId;
    }
    if (patch.bessUnitCount !== undefined) {
      const n = Number(patch.bessUnitCount);
      if (!Number.isInteger(n) || n < 0 || n > 6) return { ok: false, field: "bessUnitCount", reason: "bessUnitCount must be an integer between 0 and 6." };
      next.bessUnitCount = n;
    }
    if (patch.busbarAmps !== undefined) {
      const n = Number(patch.busbarAmps);
      if (!Number.isFinite(n) || n < 100 || n > 400) return { ok: false, field: "busbarAmps", reason: "busbarAmps must be between 100 and 400 A." };
      next.busbarAmps = n;
    }
    if (patch.mainBreakerAmps !== undefined) {
      const n = Number(patch.mainBreakerAmps);
      if (!Number.isFinite(n) || n < 100 || n > next.busbarAmps) return { ok: false, field: "mainBreakerAmps", reason: "mainBreakerAmps must be between 100 A and busbarAmps." };
      next.mainBreakerAmps = n;
    }
    if (patch.interconnectionType !== undefined) {
      if (!["load_side", "supply_side_tap"].includes(patch.interconnectionType)) {
        return { ok: false, field: "interconnectionType", reason: "interconnectionType must be load_side or supply_side_tap." };
      }
      next.interconnectionType = patch.interconnectionType;
    }
    if (patch.supplyTapLengthFt !== undefined) {
      const n = Number(patch.supplyTapLengthFt);
      if (!Number.isFinite(n) || n < 1 || n > 50) return { ok: false, field: "supplyTapLengthFt", reason: "supplyTapLengthFt must be between 1 and 50 ft." };
      next.supplyTapLengthFt = n;
    }
    if (patch.pcsEnabled !== undefined) next.pcsEnabled = Boolean(patch.pcsEnabled);
    if (patch.pcsLimitAmps !== undefined) {
      const n = Number(patch.pcsLimitAmps);
      if (!Number.isFinite(n) || n < 10 || n > 100) return { ok: false, field: "pcsLimitAmps", reason: "pcsLimitAmps must be between 10 and 100 A." };
      next.pcsLimitAmps = n;
    }
    if (patch.bessLocation !== undefined) {
      if (!["garage", "exterior"].includes(patch.bessLocation)) return { ok: false, field: "bessLocation", reason: "bessLocation must be garage or exterior." };
      next.bessLocation = patch.bessLocation;
    }
    if (patch.clearanceFt !== undefined) {
      const n = Number(patch.clearanceFt);
      if (!Number.isFinite(n) || n < 0 || n > 30) return { ok: false, field: "clearanceFt", reason: "clearanceFt must be between 0 and 30 ft." };
      next.clearanceFt = n;
    }
    if (patch.bollardProtected !== undefined) next.bollardProtected = Boolean(patch.bollardProtected);

    this.config = next;
    this.ahjAudit = null; // Config changed -> invalidate stale audit
    this.version += 1;
    return {
      ok: true,
      version: this.version,
      config: { ...this.config },
      metrics: this.getComputedMetrics(),
      anonymizedSpecsForAhj: this.getAnonymizedSpecs()
    };
  }

  recordAhjFindings({ verdict, necEdition, summary, redlines = [], requiredPlacards = [] }) {
    if (!["PASS", "REDLINE"].includes(verdict)) {
      return { ok: false, field: "verdict", reason: 'verdict must be "PASS" or "REDLINE".' };
    }
    this.ahjAudit = {
      verdict,
      necEdition: necEdition || "2023",
      summary: String(summary || "").slice(0, 300),
      redlines: Array.isArray(redlines) ? redlines.slice(0, 10) : [],
      requiredPlacards: Array.isArray(requiredPlacards) ? requiredPlacards.slice(0, 12) : [],
      auditedAtVersion: this.version,
      timestamp: new Date().toISOString()
    };
    this.version += 1;
    return { ok: true, version: this.version, ahjAudit: this.ahjAudit };
  }

  checkFinalizePackage({ projectRef, installerOrg, expectedVersion }) {
    if (!projectRef || !String(projectRef).trim()) {
      return { ok: false, field: "projectRef", reason: "Please provide a short internal project reference (e.g., JOB-2026-104)." };
    }
    if (!installerOrg || !String(installerOrg).trim()) {
      return { ok: false, field: "installerOrg", reason: "Please provide the installer or engineering company name." };
    }
    if (Number(expectedVersion) !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Design changed since last read (expected version ${expectedVersion}, current version is ${this.version}). Read website_get_studio_state again before finalizing.`
      };
    }
    const m = this.getComputedMetrics();
    return {
      ok: true,
      projectRef: String(projectRef).trim(),
      installerOrg: String(installerOrg).trim(),
      jurisdictionId: this.config.jurisdictionId,
      systemSummary: `${m.dcKw} kWdc (${this.config.panelCount}x ${m.panelName}) + ${m.kitName} (${m.totalBessKwh} kWh)`,
      ahjStatus: this.ahjAudit ? `${this.ahjAudit.verdict} (NEC ${this.ahjAudit.necEdition})` : "Unaudited — recommend running AHJ Code Oracle first",
      version: this.version
    };
  }

  finalizePermitPackage(args) {
    const check = this.checkFinalizePackage(args);
    if (!check.ok) return check;
    const id = `PM-${new Date().getFullYear()}-${String(1000 + this.finalizedPackages.length * 37 + this.version).slice(-4)}`;
    const receipt = {
      ok: true,
      packageId: id,
      projectRef: check.projectRef,
      installerOrg: check.installerOrg,
      jurisdictionId: this.config.jurisdictionId,
      systemSummary: check.systemSummary,
      ahjVerdict: this.ahjAudit ? this.ahjAudit.verdict : "UNAUDITED",
      placardCount: this.ahjAudit ? this.ahjAudit.requiredPlacards.length : 2,
      finalizedAt: new Date().toISOString(),
      snapshot: {
        config: { ...this.config },
        metrics: this.getComputedMetrics(),
        ahjAudit: this.ahjAudit
      }
    };
    this.finalizedPackages.unshift(receipt);
    this.version += 1;
    return receipt;
  }
}
