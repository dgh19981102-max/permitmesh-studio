// Cross-site shared read action for PermitMesh SolarQuote Studio.
// Shares only the public 2026 equipment catalog & preset list — zero visitor workspace state or PII.
import { PANELS, INVERTER_BESS_KITS, PRESET_SCENARIOS, PARTNER_ORACLE_PAGE_URL } from "../js/solar-model.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({
      name: "get_studio_state",
      description: "Read the public solar PV + BESS hardware catalog (UL 9540 / UL 9540A / UL 3141 PCS specs) and example permitting scenarios available on PermitMesh SolarQuote Studio.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => ({
        siteName: "PermitMesh SolarQuote Studio",
        catalog: {
          panels: PANELS,
          inverterBessKits: INVERTER_BESS_KITS,
          presets: Object.values(PRESET_SCENARIOS).map((p) => ({ id: p.id, label: p.label, jurisdictionId: p.jurisdictionId }))
        },
        partnerOracleUrl: PARTNER_ORACLE_PAGE_URL
      })
    });
  }
}

export const registerActions = BridgeActions.registerActions;
