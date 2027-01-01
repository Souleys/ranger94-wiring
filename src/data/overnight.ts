/* Overnight findings. Values come only from the Jan 1, 2027 research log and the ideas page. */

export type SourceKind = "CHARM" | "secondary" | "anecdotal" | "conflict" | "gap";

export const OVERNIGHT_SOURCES = {
  wiper: "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Wiper%20and%20Washer%20Systems/",
  mirrors: "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Mirrors/",
  transmission: "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Transmission%20Control%20Systems/",
  fuseLink:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Diagrams/Electrical%20Diagrams/Power%20and%20Ground%20Distribution/System%20Diagram/Power%20Distribution/Fuse%20Link%20Circuits/",
  connectors: "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Diagrams/Connector%20Views/",
  dtc: "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Powertrain%20Management/Computers%20and%20Control%20Systems/Testing%20and%20Inspection/Reading%20and%20Clearing%20Diagnostic%20Trouble%20Codes/",
  shiftModule: "https://therangerstation.com/tech/checking-transfer-case-shift-module-circuits-1994-older",
  trailer: "https://therangerstation.com/tech/wiring-for-trailer-lights",
  radio: "https://www.therangerstation.com/tech/ford-ranger-radio-wiring-diagrams/",
  bulbsStation: "https://www.therangerstation.com/tech/1983-2011-ford-ranger-light-bulb-guide/",
  bulbsCec: "https://bulbcross.com/fits/ford-ranger/1994-1996",
  starterTorque:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Starting%20System/Starter%20Motor/Service%20and%20Repair/Removal%20and%20Installation/",
  alternatorTorque:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Charging%20System/Alternator/Service%20and%20Repair/",
  engineTorque:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Engine%2C%20Cooling%20and%20Exhaust/Engine/Specifications/Torque%20Specifications/",
  alternatorSpec:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Specifications/Electrical%20Specifications/Alternator/",
  starterSpec:
    "https://charm.li/Ford/1994/Ranger%202WD%20V6-245%204.0L/Repair%20and%20Diagnosis/Starting%20and%20Charging/Starting%20System/Starter%20Motor/Specifications/Electrical%20Specifications/",
} as const;

export const C105_PINS: [string, string][] = [
  ["1", "39 (R/W)"],
  ["2", "29 (Y/W)"],
  ["3", "2 (W/LB)"],
  ["4", "not listed"],
  ["5", "3 (LG/W)"],
  ["6", "63 (R)"],
  ["7", "298 (P/O)"],
  ["8", "511 (LG)"],
  ["9", "704 (DG/LG) electric shift feed"],
  ["10", "658 (PK/LG)"],
  ["11", "5 (O/LB)"],
  ["12", "11 (T/Y)"],
  ["13", "512 (T/LG)"],
  ["14", "359 (GY/R)"],
  ["15", "398 (BK/Y), 3.0L & 4.0L only"],
  ["16", "34 (LB/O)"],
  ["17", "977 (P/W)"],
  ["18", "34 (LB/O)"],
  ["19", "9 (LG/O)"],
  ["20", "28 (BK/PK)"],
  ["21", "56 (DB/O)"],
  ["22", "58 (W)"],
  ["23", "not listed"],
  ["24", "275 (Y)"],
  ["25", "523 (R/PK)"],
  ["26", "519 (LG/BK)"],
  ["27", "679 (GY/BK)"],
  ["28", "676 (PK/O)"],
  ["29", "329 (PK)"],
  ["30", "31 (W/R)"],
  ["31", "258 (W/PK)"],
  ["32", "535 (LB/R)"],
  ["33", "463 (R/W)"],
  ["34", "12 (LG/BK)"],
  ["35", "932 (GY/W)"],
  ["36", "13 (R/BK)"],
  ["37", "22 (LB/BK)"],
  ["38", "904 (LG/R)"],
  ["39", "199 (LB/Y)"],
  ["40", "1 (DB)"],
  ["41", "not listed"],
  ["42", "664 (Y/LG)"],
  ["43", "599 (PK/LG)"],
  ["44", "14 (BR)"],
  ["45", "460 (Y/LB)"],
  ["46", "171 (BK/W)"],
  ["47", "not listed"],
  ["48", "37 (Y)"],
  ["49", "276 (BR)"],
  ["50", "37 (Y)"],
  ["51", "16 (R/LG)"],
  ["52", "not listed"],
  ["53", "16 (R/LG)"],
];

export const CAB_PINOUTS: { id: string; title: string; source: string; kind: SourceKind; rows: string[][] }[] = [
  {
    id: "c284",
    title: "Ignition switch C284",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["ST", "32 (R/LB)", "Start output"],
      ["I1", "16 (R/LG)", "Run output"],
      ["I2", "16 (R/LG)", "Start output"],
      ["A1", "297 (BK/LG)", "Acc/Run output (one A1 cavity not used)"],
      ["B+", "37 (Y)", "Battery input (two cavities)"],
      ["A2", "687 (GY/Y)", "Run output (two cavities)"],
      ["P2", "208 (GY)", "Indicator prove out"],
      ["P1", "512 (T/LG)", "Indicator prove out"],
    ],
  },
  {
    id: "c250-standard",
    title: "Standard cluster C250",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "2 (W/LB)", "Right turn"],
      ["2", "570 (BK/W)", "Ground"],
      ["3", "19 (LB/R)", "Illumination"],
      ["4", "932 (GY/W)", "Hi beam"],
      ["5", "450 (DG/LG)", "Fasten belts"],
      ["6", "—", "Not used"],
      ["7", "—", "Not used"],
      ["8", "11 (T/Y)", "Not used on standard cluster"],
      ["9", "398 (BK/Y)", "Not used on standard cluster"],
      ["10", "977 (P/W)", "Brake"],
      ["11", "210 (LB)", "4x4 HI"],
      ["12", "782 (BR/W)", "4x4 LO"],
      ["13", "603 (DG)", "Anti-lock"],
      ["14", "640 (R/Y)", "Power"],
    ],
  },
  {
    id: "c251-standard",
    title: "Standard cluster C251",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "57 (BK)", "Ground"],
      ["2", "31 (W/R)", "Oil pressure"],
      ["3", "640 (R/Y)", "Power"],
      ["4", "570 (BK/W)", "Not used"],
      ["5", "29 (Y/W)", "Fuel level"],
      ["6", "3 (LG/W)", "Left turn"],
      ["7", "—", "Not used"],
      ["8", "658 (PK/LG)", "MIL"],
      ["9", "208 (GY)", "Low oil level"],
      ["10", "570 (BK/W)", "Ground"],
      ["11", "39 (R/W)", "Coolant temp"],
      ["12", "640 (R/Y)", "Power"],
      ["13", "904 (LG/R)", "Charge (−)"],
      ["14", "687 (GY/Y)", "Charge (+)"],
    ],
  },
  {
    id: "c250-sport",
    title: "Sport cluster C250",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "2 (W/LB)", "Right turn"],
      ["2", "570 (BK/W)", "Tach ground"],
      ["3", "19", "Illumination. Table prints 19 (LB/W); drawing prints 19 (LB/R)."],
      ["4", "932 (GY/W)", "Hi beam"],
      ["5", "450 or 150", "Fasten belts. Table prints 150 (DG/LG); drawing prints 450 (DG/LG). Standard cluster says 450."],
      ["6", "—", "Not used"],
      ["7", "—", "Not used"],
      ["8", "11 (T/Y)", "Tach signal input"],
      ["9", "398 (BK/Y)", "Tach ground (6-cyl only)"],
      ["10", "977 (P/W)", "Brake"],
      ["11", "210 (LB)", "4x4 HI"],
      ["12", "782 (BR/W)", "4x4 LO"],
      ["13", "603 (DG)", "Anti-lock"],
      ["14", "640 (R/Y)", "Power"],
    ],
  },
  {
    id: "c251-sport",
    title: "Sport cluster C251",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "57 (BK)", "Ground"],
      ["2", "31 (W/R)", "Oil pressure"],
      ["3", "640 (R/Y)", "Power (volt gauge, oil pressure gauge, slosh module)"],
      ["4", "570 (BK/W)", "Ground (oil pressure gauge, slosh module)"],
      ["5", "29 (Y/W)", "Fuel level"],
      ["6", "3 (LG/W)", "Left turn"],
      ["7", "—", "Not used"],
      ["8", "658 (PK/LG)", "MIL"],
      ["9", "208 (GY)", "Low oil level"],
      ["10", "570 (BK/W)", "Ground (temperature gauge, fuel gauge)"],
      ["11", "39 (R/W)", "Coolant temp"],
      ["12", "640 (R/Y)", "Power (fuel gauge, low oil lamp, MIL, temperature gauge)"],
      ["13", "904 (LG/R)", "Charge (−)"],
      ["14", "687 (GY/Y)", "Charge (+)"],
    ],
  },
  {
    id: "c286",
    title: "Main light switch C286",
    source: "CHARM headlamp switch connector view",
    kind: "CHARM",
    rows: [
      ["DN", "484 (O/BK)", "Except Electronic Premium Cassette"],
      ["IGN", "137 (Y/BK)", "Except Electronic Premium Cassette"],
      ["B1", "276 (BR)", ""],
      ["D1", "54 (LG/Y)", ""],
      ["B", "195 (T/W), 463 (R)", "463 printed (R) here; elsewhere 463 is R/W. Function unconfirmed."],
      ["B2", "14 (BR)", ""],
      ["H", "15 (R/Y)", ""],
      ["I", "19 (LB/R)", ""],
      ["DP", "55 (BK/PK)", ""],
    ],
  },
  {
    id: "c268",
    title: "Dimmer C268",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "15 (R/Y)", "From light switch"],
      ["2", "13 (R/BK)", "Low beams"],
      ["3", "12 (LG/BK)", "High beams"],
      ["4", "196 (DB/O), 40 (LB/W)", "Flash-to-pass and cigar lighter"],
    ],
  },
  {
    id: "c269",
    title: "Turn signal C269",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "9 (LG/O)", "Left rear"],
      ["2", "—", "Not used"],
      ["3", "—", "Not used"],
      ["4", "5 (O/LB)", "Table repeats left rear; other diagrams use 5 (O/LB) for right rear."],
      ["5", "—", "Not used"],
      ["6", "—", "Not used"],
      ["7", "2 (W/LB)", "Right front"],
      ["8", "3 (LG/W)", "Left front"],
      ["9", "385 (W/R)", "Hazard"],
      ["10", "44 (LB)", "Turn flasher input"],
    ],
  },
  {
    id: "c270",
    title: "Wiper/washer C270",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "65 (DG)", ""],
      ["2", "993 (BR/W)", ""],
      ["3", "941 (BK/W)", ""],
      ["4", "589 (O)", ""],
      ["5", "61 (Y/R)", ""],
      ["6", "—", "Not used"],
      ["7", "56 (DB/O)", "High speed"],
      ["8", "—", "Not used"],
      ["9", "63 (R)", "Power, hot in ACC or RUN"],
    ],
  },
  {
    id: "c294",
    title: "Wiper interval governor C294",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "28 (BK/PK)", ""],
      ["2", "—", "Not used"],
      ["3", "63 (R)", "Power"],
      ["4", "57 (BK)", "Ground"],
      ["5", "589 (O)", ""],
      ["6", "941 (BK/W)", ""],
      ["7", "61 (Y/R)", ""],
      ["8", "58 (W)", "Low speed"],
      ["9", "993 (BR/W)", ""],
      ["10", "65 (DG)", ""],
    ],
  },
  {
    id: "c198",
    title: "Data link connector C198 / STI C199",
    source: "CHARM connector views",
    kind: "CHARM",
    rows: [
      ["1", "926 (LB/O)", ""],
      ["3", "658 (PK/LG)", ""],
      ["4", "914 (T/O)", ""],
      ["5", "359 (GY/R)", ""],
      ["6", "915 (PK/LB)", ""],
      ["C199", "209 (W/P)", "STI"],
    ],
  },
];

export const BODY_PINOUTS: { title: string; detail: string; source: string; kind: SourceKind }[] = [
  { title: "Master window switch C502", detail: "1 = 314 (T/LB); 2 = 57 (BK); 3 = 334 (R/Y); 4 = 313 (W/Y); 5 = 400 (LB/BK); 6 = 333 (Y/R).", source: "CHARM", kind: "CHARM" },
  { title: "Right front window switch C602", detail: "1 = 334 (R/Y); 2 = 313 (W/Y); 3 = 400 (LB/BK); 4 = 314 (T/LB); 5 = 333 (Y/R).", source: "CHARM", kind: "CHARM" },
  { title: "Left door lock switch C507", detail: "1 = 120 (PK/LG); 2 = 57 (BK); 3 = 171 (BK/W); 4 = 57 (BK); 5 = 119 (PK/Y).", source: "CHARM", kind: "CHARM" },
  { title: "Right door lock switch C607", detail: "1 = 117 (PK/BK); 2 = 120 (PK/LG); 3 = 171 (BK/W); 4 = 119 (PK/Y); 5 = 118 (PK/O).", source: "CHARM", kind: "CHARM" },
  { title: "Power mirror switch C506", detail: "1 = 540 (R); 2 = 543 (DG); 3 = 541 (DB); 4 = 544 (P); 6 = 542 (Y); 7 = 54 (LG/Y); 8 = 57 (BK). Pin 5 unused.", source: "CHARM", kind: "CHARM" },
  { title: "Defrost switch C215", detail: "1 = 19 (LB/R) illumination; 2 = 57 (BK) ground; 3 = 348 (P) output; 4 = 294 (W/LB) power.", source: "CHARM", kind: "CHARM" },
  { title: "Speed control amplifier C248", detail: "1 = 57 (BK); 2 = 676 (PK/O) VSS ground; 3 = 679 (GY/BK) VSS signal; 4 = 964 (DB/LG) RUN/ACC; 5 = 151 (LB/BK) switch signal; 6 = 511 (LG) brake/clutch shut off.", source: "CHARM", kind: "CHARM" },
  { title: "Speed control servo C1003", detail: "1 = 147 (P/LB); 2 = 144 (O/Y); 3 = 148 (Y/R); 4 = 145 (GY/BK); 5 = 149 (BR/LG); 6 = 146 (W/PK).", source: "CHARM", kind: "CHARM" },
  { title: "Rear lamps C401", detail: "57 (BK), 5 (O/LB), 14 (BR), 511 (LG), 9 (LG/O), 140 (BK/PK). Backup lamps: cab fuse 5 (15A), 298 (P/O) hot in RUN, 140 (BK/PK) to the lamps, ground to G103.", source: "CHARM", kind: "CHARM" },
];

export const DRIVELINE_ROWS: { title: string; detail: string; source: string; kind: SourceKind }[] = [
  { title: "A4LD connector C158", detail: "Pin 1 = 237 (O/Y) 3-4 shift solenoid; pin 2 = 361 (R) vehicle power; pin 3 = 480 (P/Y) torque converter clutch solenoid. TCC goes to PCM pin 53; shift solenoid to PCM pin 52 except California, or pin 51 California.", source: "CHARM", kind: "CHARM" },
  { title: "Park/neutral switch C163", detail: "463 (R/W), 298 (P/O) run, 329 (PK) start, 32 (R/LB) to starter relay in Park or Neutral, 140 (BK/PK) backup lamps in Reverse.", source: "CHARM", kind: "CHARM" },
  { title: "Manual transmission", detail: "Backup lamp switch C162 (298 P/O in, 140 BK/PK out) and clutch pedal position switch C274 (prevents starting with the clutch engaged). On automatics C274 is jumpered.", source: "CHARM", kind: "CHARM" },
  { title: "Electric shift module, 5-wire connector", detail: "1 = 465 W/LB switch feed; 2 = 780 DB 4x4 switch; 3 = 781 O/LB low range switch; 4 = 782 BR/W low range light; 5 = 783 GY 4x4 light. Matches C202.", source: "Ranger Station, secondary", kind: "secondary" },
  { title: "Electric shift module power", detail: "Engine compartment fuse ELEC. SHIFT 20A, circuit 704 (DG/LG), through C105 pin 9 and C202 to module C204.", source: "CHARM", kind: "CHARM" },
  { title: "Electric shift module checks", detail: "8-wire pigtail: terminal 8 battery voltage always; terminal 7 battery voltage in RUN; terminal 6 to ground under 10 ohms. 8-wire harness: terminals 2-3 read 225-275 ohms (transfer case speed sensor). Wire colors not printed.", source: "Ranger Station, secondary", kind: "secondary" },
  { title: "Trailer lights", detail: "Plug at the left rear of the frame. Left stop/turn LT GRN/ORG, right stop/turn ORG/LT BLU, tail BRN, ground BLK, backup BLK/PNK. Factory trailer connector pinout not found.", source: "Ranger Station, secondary", kind: "secondary" },
  { title: "C202 4x4 shift circuits", detail: "1 = 57 (BK); 3 = 210 (LB) / 783 (GY); 4 = 32 (R/LB); 5 = 465 (W/LB); 6 = 296 (W/P); 7 = 463 (R/W); 8 = 781 (O/LB); 9 = 782 (BR/W); 10 = 780 (DB); 11 = 704 (DG/LG). Footnotes: mechanical shift, electronic shift automatic, electronic shift manual.", source: "CHARM", kind: "CHARM" },
];

export const TORQUE_ROWS: string[][] = [
  ["Starter mounting bolts", "22-28 Nm (16-21 lb-ft)", "CHARM", "CHARM"],
  ["Starter cable nut", "11-13 Nm (91-122 lb-in)", "CHARM", "CHARM"],
  ["Alternator mounting bolts", "30-40 lb-ft", "CHARM", "CHARM"],
  ["Coolant temperature sensor", "12-18 Nm", "CHARM", "CHARM"],
  ["Coolant temperature sender", "4.5-7 Nm", "CHARM", "CHARM"],
  ["Oil pressure switch", "18-22 Nm", "CHARM", "CHARM"],
  ["EDIS coil bracket to engine", "26-32 Nm", "CHARM", "CHARM"],
  ["Battery cable bolt", "62-89 lb-in", "TightTorque, secondary, not confirmed on CHARM", "secondary"],
  ["Starter relay terminal nuts", "62-80 lb-in", "TightTorque, secondary, not confirmed on CHARM", "secondary"],
  ["PCM connector bolt", "44-62 lb-in", "TightTorque, secondary, not confirmed on CHARM", "secondary"],
  ["Battery terminal bolts", "4 lb-ft", "FreeTorqueSpecs, unverified secondary", "secondary"],
  ["Ground cable bolt", "12 lb-ft", "FreeTorqueSpecs, unverified secondary", "secondary"],
  ["Ground strap bolts", "9 lb-ft", "FreeTorqueSpecs, unverified secondary", "secondary"],
];

export const CHARGING_ROWS: string[][] = [
  ["Alternator output", "40-95 A units 15.0 V; 110 A unit 14.1-14.7 V", "CHARM"],
  ["Starter load", "Normal load 150-180 A (4.5 in); 150-200 A or 130-220 A (4 in)", "CHARM"],
  ["Starter relay", "LH fender apron, near the battery", "CHARM"],
  ["Engine compartment fuse/relay box", "Fuel pump relay C186, PCM power relay C171, PCM power diode, WOT cut-out relay C1013", "CHARM"],
  ["Fuse link C", "Protects the integral alternator/regulator (2 of 2 power feeds)", "CHARM"],
  ["Starter warning", "The heavy lead on the starter solenoid is hot at all times", "CHARM"],
];

export const BULB_ROWS: string[][] = [
  ["Headlight", "9007", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["Fog", "H3 or 893", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["Front turn, rear turn, tail, park, front side marker", "3157", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["Backup", "3156", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["License", "194", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["Dome", "912", "Ranger Station", "secondary"],
  ["Map", "906 / 212-2", "Ranger Station and CEC guide via BulbCross", "secondary"],
  ["Third brake light", "Ranger Station 912; CEC 922 or 906", "Conflict, check the bulb in the socket", "conflict"],
];

export const RELAY_ROWS: string[][] = [
  ["Starter relay", "LH fender apron near the battery", "CHARM"],
  ["Fuel pump relay C186", "Engine compartment fuse/relay box", "CHARM"],
  ["PCM power relay C171", "Engine compartment fuse/relay box", "CHARM"],
  ["WOT cut-out relay C1013", "Engine compartment fuse/relay box", "CHARM"],
  ["Relay part numbers", "Not found. Forum advice is to read the Ford ID printed on the relay.", "gap / anecdotal"],
];

export const KOER_PROCEDURE =
  "EEC-IV KOER Self-Test (CHARM): Warm the engine at 2,000 rpm for two minutes. Turn the engine OFF and wait 10 seconds. Ground STI. Start the engine. After the engine ID code, press and release the brake, then turn the steering wheel half a turn and release. Cycle OCS only if E4OD. At the single goose pulse, briefly go to wide-open throttle. Record codes, then switch off. Engine ID code is half the cylinder count, so 3 pulses for the 4.0L V6. KOER shows on-demand codes only. Continuous memory codes appear only in KOEO, after the separator pulse. The separator is a single half-second pulse 6-9 seconds after the last on-demand code. Code 998 means the PCM is in failure-mode management; KOER is invalid until KOEO faults are fixed. If KOER shows 213, diagnose 213 first. Fast codes are sent at 100 times normal speed before the regular codes; ignore them when reading with a voltmeter. If the engine stalls during KOER, temporarily increase base idle and reset afterward.";

export const CODE_CLEARING =
  "Clearing codes (CHARM): Do not disconnect the battery to clear codes; that erases keep-alive memory. Run KOEO and unground STI once codes start. On-demand codes clear themselves after each self-test. Continuous codes otherwise drop out after 80 warm-up cycles (40 on some models). Keep-alive memory reset: disconnect battery negative for 5 minutes or more (15 preferred), then drive at least 10 miles to relearn.";

export const WIGGLE_AND_OUTPUT =
  "Wiggle test (CHARM): KOEO, key OFF at least 10 seconds, key ON, then ground, unground and reground STI. Wiggle suspect wiring; a fault flashes the MIL. Engine-running version: start, then do the same STI sequence. Output state mode: after all KOEO codes, leave self-test active and press the throttle; each press toggles the EEC outputs on or off. Base timing: disconnect the inline SPOUT connector, run, and check timing is within ±2 degrees of the underhood decal (10 degrees BTDC if not listed).";

export const CONFLICT_ROWS: { title: string; detail: string; status: string }[] = [
  { title: "463 at the main light switch", detail: "Connector view prints 463 (R) next to 195 (T/W) on terminal B. Elsewhere 463 is printed R/W. Function not confirmed; cab location either way.", status: "Unconfirmed" },
  { title: "Cluster tach wire pin", detail: "Earlier notes put circuit 11 (T/Y) on C250 pin 11. Both cluster connector views put it on pin 8; pin 11 is 210 (LB) 4x4 HI. Prefer pin 8.", status: "Conflict" },
  { title: "Sport cluster C250 pins 3 and 5", detail: "Pin 3: table says 19 (LB/W), drawing says 19 (LB/R). Pin 5: table says 150 (DG/LG), drawing says 450 (DG/LG); standard cluster says 450.", status: "Conflict" },
  { title: "Turn switch C269 pin 4", detail: "Table calls both pin 1 and pin 4 left rear. Pin 4 is 5 (O/LB), which other diagrams use for the right rear.", status: "Check" },
  { title: "Radio rear speaker colors", detail: "Earlier notes: LR (+) GY/LB, RR (−) BR/PK. Ranger Station year table for 1990-1994: LR (+) PK/LG, RR (−) BK/W. CHARM radio pages return 404, so not settled.", status: "Conflict" },
  { title: "Third brake light bulb", detail: "Ranger Station says 912; CEC guide says 922 or 906. Check the bulb in the socket.", status: "Conflict" },
  { title: "Starter mounting torque", detail: "FreeTorqueSpecs says 37 lb-ft; CHARM says 16-21 lb-ft. Prefer CHARM.", status: "Conflict" },
];

export const GAP_ROWS: string[] = [
  "Fog lamp circuit colors (CHARM 404). Headlamp diagram labels 13 (R/BK) toward FOG LAMPS; fog feed color otherwise not verified.",
  "Radio connector pin numbers (CHARM 404). Colors only from a secondary source, with a conflict.",
  "Factory trailer connector pinout.",
  "4x4 eight-wire connector wire colors. Only terminal tests were found.",
  "Relay part numbers.",
  "CHARM battery cable and ground stud torques.",
  "463 (R) at the main light switch: function unconfirmed.",
];

export const ANECDOTAL_ROWS: { title: string; detail: string; source: string }[] = [
  {
    title: "PCM capacitors",
    detail: "A 1994 4.0 owner had intermittent starting and stalling after start. A veteran member said failed PCM capacitors caused fuel-pump prime problems on his own 1994 4.0 and replacing the three capacitors fixed it.",
    source: "Anecdotal forum post, not factory",
  },
  {
    title: "Shuts down hot, restarts after cooling",
    detail: "Advice: spray fuel or starting fluid after a shutdown to split no-fuel from no-spark. The coil pack or EDIS module can fail when hot. The EDIS-6 module is described as on the front of the radiator support, driver's side, seen from under the bumper. Check the single red wire at the coil pack plug for heat discoloration.",
    source: "Anecdotal forum post, not factory",
  },
  {
    title: "Intermittent fuel pump",
    detail: "Suggestions: ignition switch on top of the steering column coming apart with age; fuel pump ground on the driver's inner fender near the end of the power distribution box (small green fastener); voltage-drop tests; a sending-unit plug that overheated.",
    source: "Anecdotal forum post, not factory",
  },
  {
    title: "Ignition switch connector",
    detail: "CHARM lists a factory bulletin titled Ignition Switch - Harness Connector Non-Mating, which supports checking that connector.",
    source: "Factory bulletin title",
  },
];

export const RADIO_SECONDARY: string[][] = [
  ["Battery constant", "Lt Green/Yellow", "1990-1994", "Ranger Station, secondary"],
  ["Fused ignition", "Yellow/Black", "1990-2003", "Ranger Station, secondary"],
  ["Illumination", "Lt Blue/Red; also Orange/Black 1990-1994", "1990-2006", "Ranger Station, secondary"],
  ["Ground", "Black; Black/Lt Green 1994-2006", "1990-2006", "Ranger Station, secondary"],
  ["LF speaker", "Orange/Lt Green (+), Lt Blue/White (−)", "", "Ranger Station, secondary"],
  ["RF speaker", "White/Lt Green (+), Dk Green/Orange (−)", "", "Ranger Station, secondary"],
  ["LR speaker", "Pink/Lt Green (+) 1990-1994; Tan/Yellow (−)", "", "Ranger Station, secondary"],
  ["RR speaker", "Orange/Red (+); Black/White (−) 1990-1994", "", "Ranger Station, secondary"],
];

export type WireCandidate = {
  circuit: string;
  color: string;
  where: string;
  confirm: string;
  source: string;
  kind: SourceKind;
};

export const WIRE_CANDIDATES: WireCandidate[] = [
  {
    circuit: "63",
    color: "R",
    where: "Wiper/washer power, hot in ACC or RUN. Cab fuse 2 (5A), C270 pin 9, C294 pin 3, C105 pin 6, wiper motor C143.",
    confirm: "Meter to C105 pin 6 or C270 pin 9. Should be hot in ACC or RUN, not with the key off.",
    source: "CHARM wiper diagram and connector views",
    kind: "CHARM",
  },
  {
    circuit: "361",
    color: "R",
    where: "VPWR. A4LD C158 pin 2; C113 pin 2 (4.0L, LH side behind battery); C123 pin 13; C120 pin 7 automatic only; WOT relay C1013 terminal 85. Not on any C105 pin.",
    confirm: "Existing solid-red audit: about 0 ohms to EDIS C176 pin 8 or PCM pins 37/57. With battery in, about 12 V only with key ON.",
    source: "CHARM transmission control and existing app audit",
    kind: "CHARM",
  },
  {
    circuit: "540",
    color: "R",
    where: "Power mirror switch C506 pin 1, to the left power mirror. Door/cab circuit, not engine-bay.",
    confirm: "If the wire is in the cab or door, meter to C506 pin 1. Mirror switch feed is 54 (LG/Y) from cab fuse 1.",
    source: "CHARM mirrors",
    kind: "CHARM",
  },
  {
    circuit: "battery / starter relay",
    color: "R heavy cable",
    where: "Solid red from the battery to the starter relay and on to the engine compartment fuse/relay box.",
    confirm: "Existing audit: about 0 ohms to the starter relay battery-positive stud, always hot with the battery connected.",
    source: "CHARM fuse link diagram and existing app audit",
    kind: "CHARM",
  },
];
