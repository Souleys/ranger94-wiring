/* Reference tables copied verbatim from the canvas page. Do not edit values. */

export const PAGE_SOURCES: string[] = [
  "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/",
  "https://charm.li/Ford/1994/Ranger%204WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Locations/Ground%20Locations/",
  "https://lemon-manuals.la/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/",
  "https://easyautodiagnostics.com/ford/4000/pcm-connector-pinout",
  "https://easyautodiagnostics.com/ford/4000/ignition-module-wiring-diagram",
  "https://easyautodiagnostics.com/ford/4000/testing-the-ckp-sensor",
  "https://easyautodiagnostics.com/ford/4000/testing-the-fuel-injectors",
  "https://easyautodiagnostics.com/ford/3000-3800/how-to-test-the-coil-pack?start=1",
  "https://www.therangerstation.com/tech/ford-ranger-4-0l-v6/",
  "https://www.therangerstation.com/tech/ford-eec-iv-and-tfi-diagnostics-manual/"
];

export const FUSE_ROWS: string[][] = [
            ["Under hood", "Fuse 1 IGN", "60 A", "Ignition switch feed (also feeds Cab Fuse 18)"],
            ["Under hood", "Fuse 2 PNL", "40 A", "Cab fuses 1 & 10, main light switch"],
            ["Under hood", "Fuse 3 PNL", "60 A", "Cab fuses 4, 8, 16, CB 12"],
            ["Under hood", "Fuse 4 EEC PWR", "30 A", "PCM pin 1 KAPWR + PCM power relay C171"],
            ["Under hood", "Fuse 5 PWR LCKS", "30 A", "Power door locks"],
            ["Under hood", "Fuse 7 ELEC.SHIFT", "20 A", "4x4 electric shift module"],
            ["Under hood", "Fuse 19 FOG", "20 A", "Fog lamp relay C184"],
            ["Under hood", "Fuse 20 ALT", "15 A", "Alternator A terminal (YEL/WHT)"],
            ["Under hood", "Fuse 21 HOOD/DRL", "15 A", "Hood lamp C159, daytime running lamps C170"],
            ["Under hood", "Fuse 22 FUEL PUMP", "20 A", "Fuel pump relay C186"],
            ["Under hood", "Fuse Link C", "Fusible link", "Integral Alternator/Regulator (2 of 2 power feeds, BLK/ORG)"],
            ["Under hood", "Relays", "\u2014", "PCM power C171, Fuel pump C186, A/C WOT cutout, Fog C184, Starter relay (LH fender)"],
            ["Cab IP", "Fuse 1", "See lid", "Courtesy/dome/cargo lamps, radio memory (LT GRN/YEL), power mirror, light switch dome"],
            ["Cab IP", "Fuse 4", "See lid", "Hazard flasher"],
            ["Cab IP", "Fuse 5", "See lid", "Backup lamps, brake fluid switch, DRL (1 of 2 feeds), turn signal flasher"],
            ["Cab IP", "Fuse 6", "See lid", "Speed control amplifier"],
            ["Cab IP", "Fuse 7", "10 A", "Instrument cluster, 4x4 electric shift module, low oil level relay, warning chime (2 of 2)"],
            ["Cab IP", "Fuse 8", "See lid", "Horn (relay C189)"],
            ["Cab IP", "Fuse 9", "See lid", "Heater blower motor (ORG/BLK)"],
            ["Cab IP", "Fuse 10", "See lid", "High-mount stop lamp, RABS keep-alive, speed control, turn/stop/hazard, chime"],
            ["Cab IP", "Fuse 11", "See lid", "Radio switched 12 V (YEL/BLK), daytime radio illumination"],
            ["Cab IP", "Fuse 13", "See lid", "Instrument illumination"],
            ["Cab IP", "Fuse 15", "See lid", "Rear Anti-Lock Brake (RABS) module"],
            ["Cab IP", "Fuse 16", "See lid", "Amplifier (Electronic Premium Cassette)"],
            ["Cab IP", "Fuse 17", "See lid", "A/C compressor control"],
            ["Cab IP", "Fuse 18", "10-15 A*", "Heated oxygen sensors (LT BLU/ORG) — CHARM lists 10 A; Haynes 12-25 prints 15 A"],
          ];

export const FUSE_CONFLICT_NOTE = "FuseCheck's generic 1993-1997 Ranger fuse chart puts RABS on Fuse 9/14, Front Wiper on Fuse 16, Cluster on Fuse 11, and PCM/Stoplamps on Fuse 13 — that is a 1995+ GEM-era layout and does NOT match 1994. Always use the 1994 Operation CHARM cross-reference above and confirm amperage on your truck's fuse-panel cover.";

export const HEADLAMP_SOLID_RED_NOTE = "Headlamp feeds on a 1994 Ranger are RED/BLK (low beam) and LT GRN/BLK (high beam), with BLK ground and BRN park/marker lamps. Do not splice loose solid-red donor wires into headlamp plugs without metering them first.";

export const SOLID_RED_ROWS: string[][] = [
            ["Circuit 361 — VPWR (most likely)", "From PCM power relay C171 across engine bay behind radiator: EDIS C176 pin 8 (LH upper radiator support), MAF C195, all 6 injectors, IAC C190, CANP purge C166 (lower LH front), A/C WOT relay, A4LD solenoids C158, PCM pins 37 & 57", "Ohms (~0 \u03a9) to EDIS C176 pin 8 or PCM pins 37/57. With battery in, reads ~12 V ONLY with key ON."],
            ["Circuit 63 (R) — washer/wiper power, hot in ACC or RUN", "Cab fuse 2 (5A) to multifunction switch C270 pin 9, interval governor C294 pin 3, and through bulkhead C105 pin 6 to wiper motor C143. CHARM wiper diagram.", "Meter to C105 pin 6 or C270 pin 9. Hot in ACC or RUN."],
            ["Battery (+) / Starter relay B+", "Heavy RED from battery positive to starter relay and engine fuse box (p. 12-25)", "Ohms (~0 \u03a9) to starter relay battery-positive stud (always hot with battery connected)."],
            ["No continuity to any of the above", "Unused donor option circuit (e.g., fog lamps, accessory, or Canadian DRL branch)", "Cap and insulate each wire individually; leave disconnected."],
          ];

export const GROUND_ROWS: string[][] = [
            ["G101", "LH side of upper radiator support", "Battery (-) ckt 57 BLK + Power Ground ckt 570 BLK/WHT via S108 (EDIS C176 pin 9, PCM relay C171, PCM pins 40 & 60); DRL C170 nearby"],
            ["G103", "Top center of LH fender apron", "Fuel pump ground (ckt 57 BLK), engine control sensor harness grounds (S105, S155)"],
            ["G105", "Front of LH fender apron, near battery", "Front LH fender apron ground"],
            ["G107", "Lower LH front of engine compartment, on frame rail", "Frame rail ground"],
            ["G108", "Lower LH side of engine", "Engine block ground"],
            ["G200", "LH rear corner of engine compartment, near PCM", "PCM area ground (S127)"],
            ["G201", "Behind LH cowl panel", "LH cab kick/cowl ground (courtesy lamp jumper S202)"],
            ["G202", "Behind RH cowl panel", "RH cab kick/cowl ground"],
            ["G203", "On floor pan, below LH front seat", "Under-seat floor pan ground"],
          ];

export const SPLICE_ROWS: string[][] = [
            ["S101", "Near take-out (T/O) for battery negative post"],
            ["S103 / S108", "Engine control sensor harness, near T/O to Ignition Control Module (EDIS) — S108 distributes ckt 570 BLK/WHT power ground"],
            ["S110 / S121 / S134 / S164", "Engine control sensor harness, near T/O to LH front side marker, fog lamp, and LH front exterior lamps"],
            ["S114", "Engine control sensor harness, near T/O to engine compartment fuse/relay box"],
            ["S124 / S130", "Fuel charge harness, near T/O to Ignition Control Module (ICM)"],
            ["S162", "With DRL: near T/O to starter motor relay (with/without Power Convenience Group: near C114 or C145)"],
            ["S200", "Engine control sensor harness, 100 mm from T/O for left headlamp"],
            ["S211", "Main harness, near T/O to rear anti-lock brake (RABS) module"],
            ["S400 / S410 / S411", "Rear lamp harness: S400 near fuel pump/sender; S410 & S411 near rear axle RABS sensor"],
          ];

export const SPEC_ROWS: string[][] = [
            ["Ignition timing (base)", "10 deg BTDC — NOT adjustable (SPOUT shorting bar C127 disconnected)", "CHARM Ignition Timing"],
            ["Firing order / spark plugs", "1-4-2-5-3-6 (DIS); Motorcraft SP486 (AWSF42P), gap 0.054 in", "The Ranger Station 4.0L OHV"],
            ["CKP sensor (VRS) output", "0.3-1.2 V AC cranking | 2.0-6.0 V AC idling", "CHARM Electrical Specs"],
            ["IAC solenoid", "6.0-13.0 \u03a9 coil | > 10,000 \u03a9 to case | 3.0-11.5 V PCM signal @ 3000 rpm", "CHARM Electrical Specs"],
            ["HO2S (O2 sensor)", "Heater: 2.0-5.0 \u03a9 (room temp), 5.0-30.0 \u03a9 (warm/hot) | Switching: 0.3-0.9 V within 3 s", "CHARM Electrical Specs"],
            ["Fuel injectors (4.0L)", "11-18 \u03a9 (typical 1990-96 Ranger 4.0L: 13-16 \u03a9)", "EasyAutoDiagnostics / Ford PCED"],
            ["Fuel rail pressure", "39-40 PSI KOEO / WOT (~30 PSI at idle with vacuum)", "The Ranger Station 4.0L OHV"],
            ["TPS / VREF voltage", "VREF = 5.0 V nominal (+/-16% per CHARM); TPS closed throttle 0.9-1.0 V DC", "CHARM / Ranger Station EEC-IV"],
            ["ECT & IAT self-test temp", "ECT > 50 F (10 C) for KOEO, > 180 F (82 C) for KOER; IAT > 50 F (10 C)", "CHARM Electrical Specs"],
            ["Alternator output", "110 A unit: 14.1-14.7 V | 40-95 A units: 15.0 V", "CHARM Electrical Specs"],
            ["Starter motor draw", "4.5 in: 150-180 A load (80 A no-load) | 4 in: 130-220 A load (60-85 A no-load)", "CHARM Electrical Specs"],
          ];

export const KOEO_PROCEDURE = "EEC-IV KOEO Self-Test (CHARM): Warm engine to operating temp, turn ignition OFF for at least 10 full seconds (required to reset EEC-IV), ground STI connector C199 (WHT/PPL) to SIG RTN on DLC C198, then turn key ON (engine off). Count Check Engine lamp flashes (or analog voltmeter sweeps): On-Demand (Hard) codes flash first, then a separator pulse, then Continuous Memory codes. Fix On-Demand codes before Continuous Memory codes.";

export const RABS_PROCEDURE = "RABS II Flash Codes (CHARM): Key in RUN (engine off), disconnect the black 2-half RABS diagnostic connector (C140 on rear of under-hood fuse box or C212/C213 behind LH I/P), and momentarily ground ONLY the BLK/ORG wire for 1-2 sec (grounding the mating half blows a fuse). Count short flashes + final long flash (Code 16 = normal system operation).";

export { KOER_PROCEDURE, CODE_CLEARING, WIGGLE_AND_OUTPUT } from "./overnight";

export const DTC_ROWS: string[][] = [
            ["111", "System Pass (no faults detected)"],
            ["112 / 113 / 114", "IAT sensor below min V (254 F) / above max V (-40 F) / out of range"],
            ["116 / 117 / 118", "ECT sensor out of range / below min V / above max V"],
            ["121 / 122 / 123", "TPS voltage out of range / below min V / above max V"],
            ["157 / 158 / 159", "MAF sensor circuit below min V / above max V / out of range"],
            ["172 / 173", "HO2S Bank 1 indicates lean / rich (lack of switches)"],
            ["176 / 177", "HO2S Bank 2 indicates lean / rich (lack of switches)"],
            ["184 / 185 / 186 / 187", "MAF higher/lower than expected or injector pulsewidth out of range"],
            ["211 / 212 / 213", "PIP circuit failure / loss of IDM or SPOUT grounded / SPOUT open"],
            ["214", "Cylinder Identification (CID / cam sensor) circuit failure (California SFI)"],
            ["215 / 216 / 217", "Ignition coil 1 / 2 / 3 primary circuit failure"],
            ["219", "Spark timing defaulted to 10 deg — SPOUT circuit open"],
            ["327 / 328 / 332 / 334 / 335", "EGR / DPFE / EVP sensor voltage or insufficient EGR flow"],
            ["511 / 512 / 513", "PCM ROM failure / Keep-Alive Memory (KAPWR) failure / internal voltage failure"],
            ["519 / 521", "Power Steering Pressure (PSP) switch open (KOEO) / no state change (KOER)"],
            ["522", "Vehicle not in Park/Neutral during KOEO (or P/N switch circuit open)"],
            ["536", "Brake On/Off (BOO) switch circuit failure or not pressed during KOER"],
            ["556", "Fuel pump relay primary circuit failure (check VPWR & C186)"],
            ["558", "EGR Vacuum Regulator (EVR) solenoid circuit failure"],
            ["998", "Failure Mode Effects Management. KOER is invalid until KOEO faults are fixed. CHARM KOER notes."],
          ];

export const DTC_LOOKUP_NOTES =
  "KOER code 213: diagnose 213 first. Code 998: KOER is invalid until KOEO faults are fixed. Continuous code 15 is named on the CHARM pinpoint list for no-codes / continuous-code testing; the meaning of code 15 is not in the overnight research, so it is a gap. Other CHARM codes not listed here are also gaps.";

export const TSB_ROWS: string[][] = [
            ["Recall 94V111000", "Front Fuel Line Cracking — inspect/replace front fuel lines"],
            ["Recall 95V231000", "Throttle Body Icing"],
            ["Recall 96V024000", "Brake Master Cylinder Stud Cracking"],
            ["Recall 94V169000", "Parking Brake Defect (Lock-In Wedge installation)"],
            ["Recall 98E010000", "Brake Rotor Cracking"],
            ["TSB (Electrical)", "Engine — No Start / No Crank / Battery Discharged"],
            ["TSB (Electrical)", "Ignition Switch — Harness Connector Non-Mating"],
            ["TSB (Electrical)", "Fuel Pump — Whine / Buzz Heard Through Radio Speakers"],
            ["TSB (Gauges)", "Temperature Gauge — Fluctuation / Inaccurate"],
            ["TSB (Drivability)", "Engine — Stalling At Idle And Initial Start Up / Fluctuating Idle After Cold Start"],
            ["TSB (A4LD)", "A/T — A4LD Harsh 1st to 2nd Gear Upshift (4.0L)"],
            ["TSB (HVAC)", "A/C Clutch — Loud Engagement / Loud Cycling Noise"],
          ];

export const VACUUM_FIGURE_SOURCES: string[][] = [
            ["Federal VECI vacuum routing (6 calibrations on CHARM; 4-57H-R10 KKP shown)", "charm.li .../Vacuum Schematics/Federal (49 States)/"],
            ["California VECI vacuum routing (11 calibrations on CHARM; 4-57B-R10 shown)", "charm.li .../Vacuum Schematics/California/"],
            ["Vacuum hose routing system diagram", "charm.li .../Diagrams/Vacuum and Vapor Hose Diagrams/Powertrain Management/System Diagram/"],
            ["Vacuum distribution", "charm.li .../Diagrams/Vacuum and Vapor Hose Diagrams/Vacuum Distribution/"],
            ["Brake booster hose", "charm.li .../Diagrams/Vacuum and Vapor Hose Diagrams/Vacuum Brake Booster/"],
          ];

export const VACUUM_CAPTIONS = {
  "federal": "Federal (49 States) VECI label, calibration 4-57H-R10, code KKP. The label lists 4.0L, RFM104SAYF0A, RFM4.077GAEA, TWC/HO2S/MFI. Its vacuum routing shows A/C control, ACL bi-met, FPRC, PCV, two manifold vacuum ports, throttle body MV, CANP, canister, and the brake booster. It does not draw EGR or EVR. Source: CHARM Vacuum Schematics, Federal (49 States).",
  "california": "California VECI label, calibration 4-57B-R10. The label lists 4.0L, RFM104SAYF0A, RFM4.028GEEA, TWC/HO2S/EGR/SFI. Its vacuum routing adds EGR and the EVR solenoid to the federal set of components. Source: CHARM Vacuum Schematics, California.",
  "system": "CHARM Powertrain Management vacuum hose routing system diagram. It shows EGR and EVR, so it matches the California label layout rather than the federal labels. Treat it as the California routing unless your underhood label matches it.",
  "distribution": "CHARM Vacuum Distribution: manifold fitting to the vacuum distribution block, check valve and vacuum reservoir, power brake booster, optional automatic transmission, speed control, and the HVAC vacuum control valve and outside/recirculation air door vacuum motor.",
  "booster": "CHARM Vacuum Brake Booster: hose 381298 from vacuum fitting 9A474 on the intake, clamps 382984."
} as const;

export const VACUUM_GAPS = "CHARM notes that calibrations not listed have no vacuum diagram from the manufacturer, so match the calibration code on your underhood label. Hose colors are not identified on these figures. The vacuum reservoir, distribution block and HVAC vacuum motor positions in the engine bay are not stated in the location lists used here. No 4x4 hub-vacuum routing was found in the 1994 CHARM vacuum diagram section; 1994 4x4 hub type is not verified here. MAP/BARO: no MAP or BARO sensor appears on these vacuum figures, and none is added.";

export const KNOWN_GAPS: { title: string; detail: string; status: string; tone: string }[] = [
  {
    "title": "Individual cab fuse amperage ratings",
    "detail": "CHARM's Circuit-to-Fuse Cross Reference verifies every circuit on Fuses 1-18, but most individual amperages live in diagram images — verify on your cab fuse-panel cover (Fuse 18 also conflicts: 10 A CHARM vs 15 A Haynes).",
    "status": "partial",
    "tone": "warning"
  },
  {
    "title": "Exact factory connector cavity layouts (non-PCM/EDIS)",
    "detail": "PCM (C279) and EDIS (C176) pin orders are factory; smaller connector faces are schematic locators unless noted.",
    "status": "partial",
    "tone": "warning"
  },
  {
    "title": "Full 4WD electric-shift & trailer-tow pinouts",
    "detail": "4WD grounds (G101-G203) are verified identical to 2WD, and shift module fuses/locations (Under-Hood Fuse 7, Cab Fuse 7, C204-C206) are mapped; full 4x4 module & optional factory trailer harness pinouts are not yet mapped.",
    "status": "gap",
    "tone": "warning"
  },
  {
    "title": "Physical harness routing (clips, grommets, lengths)",
    "detail": "Electrical connections, grounds, splices, and connector locations are verified from CHARM; physical clip-by-clip routing is not.",
    "status": "gap",
    "tone": "warning"
  }
];

export const PAGE_FOOTER = "Built Dec 31, 2026 for US 1994 Ranger 4.0L, EEC-IV. Prefer wire colors on the truck over any chart, and disconnect the battery negative before unplugging the PCM.";

export const PAGE_TITLE = "1994 Ford Ranger 4.0L wiring";

export const PAGE_SUMMARY =
  "Interactive top-down harness map for a US 1994 Ranger 4.0L (EEC-IV). Tap any harness line or connector dot on the truck to highlight where it runs and inspect verified pins, circuits, fuses and test specs.";
