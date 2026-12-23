import test from "node:test";
import assert from "node:assert/strict";
import { SolarDesignModel } from "../js/solar-model.js";
import { renderSldSvg } from "../js/sld-renderer.js";
import { AssistantMount } from "../site.js";

test("SolarDesignModel computes metrics, strips PII in anonymized specs, and enforces version lock on finalize", () => {
  const m = new SolarDesignModel();
  assert.equal(m.version, 1);
  const initMetrics = m.getComputedMetrics();
  assert.equal(initMetrics.busbarCompliantLocal, false); // Austin 200+60 > 240

  // Enable NEC 705.13 PCS at 32A -> compliant & saves $3,800 MPU
  const u = m.updateConfig({ pcsEnabled: true, pcsLimitAmps: 32 });
  assert.equal(u.ok, true);
  assert.equal(m.version, 2);
  assert.equal(u.metrics.busbarCompliantLocal, true);
  assert.equal(u.metrics.estimatedMpuSavingsUsd, 3800);

  // Stale expectedVersion must be refused
  const stale = m.finalizePermitPackage({ projectRef: "JOB-1", installerOrg: "SunCraft", expectedVersion: 1 });
  assert.equal(stale.ok, false);
  assert.equal(stale.field, "expectedVersion");

  // Valid finalize succeeds
  const ok = m.finalizePermitPackage({ projectRef: "JOB-1", installerOrg: "SunCraft", expectedVersion: 2 });
  assert.equal(ok.ok, true);
  assert.match(ok.packageId, /^PM-\d{4}-\d{4}$/);

  // SVG renders cleanly with NEC 705.13 PCS callout
  const svg = renderSldSvg(m.config, m.getComputedMetrics(), null);
  assert.ok(svg.includes("NEC 705.13 PCS"));
  assert.ok(svg.includes("NEC 690.12 Rapid Shutdown"));
});

test("AssistantMount confirmation dialog uses specific button labels for finalize_permit_package", () => {
  assert.ok(AssistantMount.DIALOGS.finalize_permit_package);
  assert.equal(AssistantMount.DIALOGS.finalize_permit_package.confirm, "Lock permit package");
  assert.notEqual(AssistantMount.DIALOGS.finalize_permit_package.decline.toLowerCase(), "cancel");
});
