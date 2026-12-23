// Upgraded CAD-grade Engineering Blueprint SVG Electrical Single-Line Diagram (Sheet E-1)
// Features standard IEC/ANSI-style PV, DC/AC Inverter (=/~), BESS, Knife-Switch Disconnect, Busbar Copper Rail & Title Block.

export function renderSldSvg(config, metrics, ahjAudit) {
  const isPass = ahjAudit ? ahjAudit.verdict === "PASS" : metrics.busbarCompliantLocal;
  const statusLabel = ahjAudit
    ? (ahjAudit.verdict === "PASS" ? `AHJ VERIFIED · PASS (NEC ${ahjAudit.necEdition})` : `AHJ REDLINE · ${ahjAudit.redlines.length} VIOLATION(S)`)
    : (metrics.busbarCompliantLocal ? "LOCAL CHECK OK · AWAITING AHJ ORACLE" : "REDLINE ALERT · 120% BUSBAR OVERLOAD");
  const statusFill = ahjAudit
    ? (ahjAudit.verdict === "PASS" ? "#10b981" : "#ef4444")
    : (metrics.busbarCompliantLocal ? "#38bdf8" : "#f59e0b");

  const interconnLabel = config.interconnectionType === "supply_side_tap"
    ? `SUPPLY-SIDE TAP · ${config.supplyTapLengthFt} FT`
    : `LOAD-SIDE OCPD · ${metrics.backfeed125Amps}A`;

  const busbarFormula = config.interconnectionType === "supply_side_tap"
    ? `NEC 705.11(C)(1) Tap Run: ${config.supplyTapLengthFt} ft`
    : `${config.mainBreakerAmps}A Main + ${metrics.backfeed125Amps}A PV = ${metrics.loadSideSumAmps}A / ${metrics.maxBusbar120Amps}A`;

  const pcsBlock = config.pcsEnabled ? `
    <g>
      <rect x="424" y="54" width="166" height="50" rx="6" fill="#052e16" stroke="#34d399" stroke-width="1.5" stroke-dasharray="5 3"/>
      <circle cx="439" cy="70" r="4" fill="#34d399"/>
      <text x="513" y="73" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="800" font-family="ui-monospace, Consolas, monospace">NEC 705.13 PCS ACTIVE</text>
      <text x="507" y="91" text-anchor="middle" fill="#d1fae5" font-size="10" font-family="ui-monospace, Consolas, monospace">UL 3141 Setpoint: ${config.pcsLimitAmps}A Max</text>
      <line x1="507" y1="104" x2="507" y2="156" stroke="#34d399" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="507" cy="156" r="3.5" fill="#34d399"/>
    </g>
  ` : "";

  const bessBlock = config.bessUnitCount > 0 ? `
    <g>
      <line x1="330" y1="204" x2="330" y2="246" stroke="#38bdf8" stroke-width="2.4"/>
      <polygon points="330,246 325,237 335,237" fill="#38bdf8"/>
      <rect x="228" y="246" width="204" height="76" rx="8" fill="#0f1e36" stroke="${metrics.ul9540Listed ? "#38bdf8" : "#ef4444"}" stroke-width="2"/>
      <!-- Battery Cell Symbol -->
      <line x1="244" y1="266" x2="258" y2="266" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="247" y1="272" x2="255" y2="272" stroke="#94a3b8" stroke-width="2"/>
      <line x1="244" y1="278" x2="258" y2="278" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="340" y="268" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">BESS BANK · ${metrics.totalBessKwh} kWh</text>
      <text x="340" y="286" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="ui-monospace, Consolas, monospace">${config.bessUnitCount}x Unit · ${config.bessLocation.toUpperCase()} · ${config.clearanceFt}ft Clr</text>
      <text x="330" y="306" text-anchor="middle" fill="${metrics.ul9540Listed ? "#34d399" : "#fca5a5"}" font-size="9.5" font-weight="800" font-family="ui-monospace, Consolas, monospace">${metrics.ul9540Listed ? "UL 9540 / 9540A LISTED" : "UNLISTED MIX-MATCH"} · ${config.bollardProtected ? "BOLLARD ✓" : "NO BOLLARD"}</text>
    </g>
  ` : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 400" width="100%" role="img" aria-label="CAD Electrical Single-Line Diagram Sheet E-1">
    <defs>
      <pattern id="cad-minor" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#162238" stroke-width="0.7"/>
      </pattern>
      <pattern id="cad-major" width="100" height="100" patternUnits="userSpaceOnUse">
        <rect width="100" height="100" fill="url(#cad-minor)"/>
        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#1e3150" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="960" height="400" rx="12" fill="#09111f"/>
    <rect width="960" height="400" rx="12" fill="url(#cad-major)"/>
    <!-- Outer & Inner CAD Drawing Border -->
    <rect x="10" y="10" width="940" height="380" rx="6" fill="none" stroke="#334155" stroke-width="1.6"/>
    <rect x="15" y="15" width="930" height="370" rx="4" fill="none" stroke="#1e293b" stroke-width="0.9"/>

    <!-- Top Drawing Title & Live Compliance Stamp -->
    <text x="28" y="37" fill="#38bdf8" font-size="11.5" font-weight="800" letter-spacing="1.2" font-family="ui-monospace, Consolas, monospace">PERMITMESH · ELECTRICAL SINGLE-LINE DIAGRAM (SHEET E-1)</text>
    <rect x="612" y="21" width="322" height="26" rx="5" fill="${statusFill}" fill-opacity="0.16" stroke="${statusFill}" stroke-width="1.5"/>
    <circle cx="628" cy="34" r="4" fill="${statusFill}"/>
    <text x="778" y="38" text-anchor="middle" fill="${statusFill}" font-size="10.2" font-weight="800" font-family="ui-monospace, Consolas, monospace">${statusLabel}</text>

    <!-- 1. Roof PV Array with Solar Grid Symbol -->
    <rect x="30" y="114" width="164" height="90" rx="8" fill="#0f1e36" stroke="#38bdf8" stroke-width="2"/>
    <rect x="42" y="126" width="22" height="18" rx="2" fill="none" stroke="#38bdf8" stroke-width="1.5"/>
    <line x1="53" y1="126" x2="53" y2="144" stroke="#38bdf8" stroke-width="1"/>
    <line x1="42" y1="135" x2="64" y2="135" stroke="#38bdf8" stroke-width="1"/>
    <text x="122" y="139" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">ROOF PV ARRAY</text>
    <text x="112" y="164" text-anchor="middle" fill="#7dd3fc" font-size="12" font-weight="800" font-family="ui-monospace, Consolas, monospace">${metrics.dcKw} kWdc (${config.panelCount}x)</text>
    <text x="112" y="186" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="ui-monospace, Consolas, monospace">NEC 690.12 Rapid Shutdown</text>

    <!-- DC Conduit Line -->
    <line x1="194" y1="159" x2="236" y2="159" stroke="#38bdf8" stroke-width="2.4"/>
    <text x="215" y="150" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="ui-monospace, Consolas, monospace">DC</text>

    <!-- 2. Hybrid Inverter with Standard =/~ Symbol -->
    <rect x="236" y="114" width="188" height="90" rx="8" fill="#0f1e36" stroke="#38bdf8" stroke-width="2"/>
    <rect x="248" y="124" width="24" height="22" rx="3" fill="none" stroke="#7dd3fc" stroke-width="1.4"/>
    <line x1="248" y1="146" x2="272" y2="124" stroke="#7dd3fc" stroke-width="1.2"/>
    <text x="253" y="133" fill="#7dd3fc" font-size="8" font-weight="800">=</text>
    <text x="263" y="143" fill="#7dd3fc" font-size="9" font-weight="800">~</text>
    <text x="344" y="139" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">HYBRID INVERTER</text>
    <text x="330" y="164" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">${metrics.acKw} kWac · ${metrics.inverterAcAmps}A AC</text>
    <text x="330" y="186" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="ui-monospace, Consolas, monospace">DC/AC Ratio: ${metrics.dcAcRatio} · 240V 1Φ</text>

    ${bessBlock}

    <!-- AC Conduit Line + PCS Monitor -->
    <line x1="424" y1="159" x2="472" y2="159" stroke="#38bdf8" stroke-width="2.4"/>
    ${pcsBlock}

    <!-- 3. NEC 705.20 Lockable AC Disconnect with Knife-Switch Symbol -->
    <rect x="472" y="122" width="126" height="74" rx="8" fill="#0f1e36" stroke="#f59e0b" stroke-width="2"/>
    <circle cx="516" cy="140" r="3" fill="#fbbf24"/>
    <line x1="519" y1="139" x2="546" y2="129" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="554" cy="140" r="3" fill="#fbbf24"/>
    <text x="535" y="162" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="800">AC DISCONNECT</text>
    <text x="535" y="177" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-family="ui-monospace, Consolas, monospace">NEC 705.20 · ${metrics.effectiveAcAmps}A Eff</text>

    <!-- Line Disconnect -> Panel -->
    <line x1="598" y1="159" x2="640" y2="159" stroke="#38bdf8" stroke-width="2.4"/>

    <!-- 4. Main Service Panel with Internal Busbar Copper Rail Graphic -->
    <rect x="640" y="106" width="184" height="106" rx="8" fill="#0f1e36" stroke="${isPass ? "#10b981" : "#ef4444"}" stroke-width="2.2"/>
    <line x1="654" y1="122" x2="654" y2="196" stroke="${isPass ? "#34d399" : "#f87171"}" stroke-width="4" stroke-linecap="round"/>
    <text x="738" y="128" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">MAIN SERVICE PANEL</text>
    <text x="738" y="148" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-family="ui-monospace, Consolas, monospace">${config.busbarAmps}A Bus / ${config.mainBreakerAmps}A Main</text>
    <text x="738" y="168" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="800" font-family="ui-monospace, Consolas, monospace">${interconnLabel}</text>
    <text x="738" y="190" text-anchor="middle" fill="${isPass ? "#6ee7b7" : "#fca5a5"}" font-size="9.2" font-family="ui-monospace, Consolas, monospace">${busbarFormula}</text>

    <!-- Grounding Electrode Symbol under Panel -->
    <line x1="732" y1="212" x2="732" y2="232" stroke="#64748b" stroke-width="1.8"/>
    <line x1="720" y1="232" x2="744" y2="232" stroke="#64748b" stroke-width="2"/>
    <line x1="724" y1="237" x2="740" y2="237" stroke="#64748b" stroke-width="1.6"/>
    <line x1="728" y1="242" x2="736" y2="242" stroke="#64748b" stroke-width="1.4"/>
    <text x="732" y="256" text-anchor="middle" fill="#64748b" font-size="8.5" font-family="ui-monospace, Consolas, monospace">GEC (NEC 250)</text>

    <!-- Line Panel -> Utility Meter -->
    <line x1="824" y1="159" x2="860" y2="159" stroke="#38bdf8" stroke-width="2.4"/>
    <circle cx="892" cy="159" r="30" fill="#0f1e36" stroke="#38bdf8" stroke-width="2.2"/>
    <circle cx="892" cy="159" r="24" fill="none" stroke="#1e3a5f" stroke-width="1"/>
    <text x="892" y="156" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="800">M</text>
    <text x="892" y="170" text-anchor="middle" fill="#7dd3fc" font-size="8.2" font-weight="700" font-family="ui-monospace, Consolas, monospace">UTILITY</text>

    <!-- Professional ANSI Engineering Title Block -->
    <line x1="15" y1="340" x2="945" y2="340" stroke="#334155" stroke-width="1.2"/>
    <line x1="340" y1="340" x2="340" y2="385" stroke="#334155" stroke-width="1"/>
    <line x1="690" y1="340" x2="690" y2="385" stroke="#334155" stroke-width="1"/>
    <text x="28" y="357" fill="#64748b" font-size="8.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">PROJECT / JURISDICTION</text>
    <text x="28" y="374" fill="#e2e8f0" font-size="10.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">${config.jurisdictionId.toUpperCase()} · RESIDENTIAL PV + BESS</text>
    <text x="354" y="357" fill="#64748b" font-size="8.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">EQUIPMENT SUMMARY</text>
    <text x="354" y="374" fill="#e2e8f0" font-size="10" font-family="ui-monospace, Consolas, monospace">${config.panelCount}x ${metrics.panelName} + ${metrics.totalBessKwh} kWh</text>
    <text x="704" y="357" fill="#64748b" font-size="8.5" font-weight="700" font-family="ui-monospace, Consolas, monospace">STANDARD &amp; SHEET</text>
    <text x="704" y="374" fill="#38bdf8" font-size="10" font-weight="700" font-family="ui-monospace, Consolas, monospace">OPEN AGENTIC WEB · SHEET E-1</text>
  </svg>`;
}
