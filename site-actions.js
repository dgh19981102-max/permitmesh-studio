// Registers PermitMesh SolarQuote Studio actions with the Open Agentic Web browser runtime.
import { App } from "./js/app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getStudioStateAction());
    actions.register(SiteActions.configureSystemAction());
    actions.register(SiteActions.recordAhjFindingsAction());
    actions.register(SiteActions.finalizePermitPackageAction());
  }

  static getStudioStateAction() {
    return {
      name: "get_studio_state",
      description: "Read the current solar PV + BESS design configuration, computed DC/AC/busbar metrics, current version number, anonymizedSpecsForAhj (safe to send to the AHJ Code Oracle), equipment catalog, partnerOracleUrl, recorded AHJ audit status, and latest locked package. Always call this before answering about the current system or calling the AHJ partner.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => App.page.getState()
    };
  }

  static configureSystemAction() {
    return {
      name: "configure_system",
      description: "Update the visible solar PV + BESS configuration and immediately redraw the live electrical Single-Line Diagram (SLD). Supports loading a preset scenario or changing jurisdiction, panel/inverter kit, busbar/main breaker, interconnectionType, supplyTapLengthFt, NEC 705.13 PCS limit, BESS location, clearance, or garage bollard. Reversible; increments version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          presetId: { type: "string", enum: ["austin_busbar_trap", "denver_2026_tap_trap", "sandiego_bess_fire_trap"] },
          jurisdictionId: { type: "string", enum: ["austin_tx", "denver_co", "san_diego_ca", "phoenix_az", "tampa_fl"] },
          panelId: { type: "string", enum: ["rec_430", "qcells_410", "cs_450"] },
          panelCount: { type: "integer", minimum: 4, maximum: 60 },
          kitId: { type: "string", enum: ["tesla_pw3", "enphase_5p", "franklin_ap2", "unlisted_mix"] },
          bessUnitCount: { type: "integer", minimum: 0, maximum: 6 },
          busbarAmps: { type: "number", minimum: 100, maximum: 400 },
          mainBreakerAmps: { type: "number", minimum: 100, maximum: 400 },
          interconnectionType: { type: "string", enum: ["load_side", "supply_side_tap"] },
          supplyTapLengthFt: { type: "number", minimum: 1, maximum: 50 },
          pcsEnabled: { type: "boolean" },
          pcsLimitAmps: { type: "number", minimum: 10, maximum: 100 },
          bessLocation: { type: "string", enum: ["garage", "exterior"] },
          clearanceFt: { type: "number", minimum: 0, maximum: 30 },
          bollardProtected: { type: "boolean" }
        }
      },
      execute: (args) => App.page.configureSystem(args)
    };
  }

  static recordAhjFindingsAction() {
    return {
      name: "record_ahj_findings",
      description: "Record the PASS or REDLINE findings, NEC edition, summary, redlines, and required field placards returned by the AHJ Code Oracle onto the page and update the live SLD compliance stamp.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["verdict", "summary"],
        properties: {
          verdict: { type: "string", enum: ["PASS", "REDLINE"] },
          necEdition: { type: "string" },
          summary: { type: "string", minLength: 1, maxLength: 300 },
          redlines: { type: "array", items: { type: "string" } },
          requiredPlacards: { type: "array", items: { type: "string" } }
        }
      },
      execute: (args) => App.page.recordAhjFindings(args)
    };
  }

  static finalizePermitPackageAction() {
    return {
      name: "finalize_permit_package",
      description: "Lock and issue an immutable permit planset archive receipt for the current solar PV + BESS design. First ask the visitor for projectRef and installerOrg. In the same turn before calling this, call website_get_studio_state to obtain the latest expectedVersion. The browser asks the visitor to confirm before locking.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["projectRef", "installerOrg", "expectedVersion"],
        properties: {
          projectRef: { type: "string", minLength: 1, maxLength: 60, description: "Internal installer job reference (e.g. JOB-2026-104)." },
          installerOrg: { type: "string", minLength: 1, maxLength: 80, description: "Solar installer or engineering company name." },
          expectedVersion: { type: "integer", minimum: 1, description: "Latest version number from website_get_studio_state in this turn." }
        }
      },
      execute: (args) => App.page.finalizePermitPackage(args)
    };
  }
}

export const registerActions = SiteActions.registerActions;
