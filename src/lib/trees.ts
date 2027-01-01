export type TreeStep = { text: string; skill?: string };
export type SymptomTree = { id: string; title: string; steps: TreeStep[] };

export const SYMPTOM_TREES: SymptomTree[] = [
  {
    id: "no-crank",
    title: "No crank",
    steps: [
      { text: "Separate no-crank from crank-but-no-start. Use the no-crank skill.", skill: "no-crank-no-start" },
      { text: "Follow the verified starting path: battery, starter relay on the LH fender apron, starter solenoid, and the clutch or park/neutral input named in the data." },
      { text: "CHARM: clutch pedal position switch C274 prevents starting with the clutch engaged. On automatics C274 is jumpered. Park/neutral C163 sends 32 (R/LB) to the starter relay in Park or Neutral." },
      { text: "If a rest-voltage spec is not in the verified data, say not verified in this app's data." },
      { text: "Starter motor draw specs are in the charging table. CHARM starter warning: the heavy lead on the starter solenoid is hot at all times." },
    ],
  },
  {
    id: "cranks-no-start",
    title: "Cranks, no start",
    steps: [
      { text: "After cranking is confirmed, triage spark, fuel, and EEC power.", skill: "no-crank-no-start" },
      { text: "Spark: use the EDIS ignition skill and the verified ignition connectors.", skill: "edis-ignition-no-spark" },
      { text: "Fuel: use the fuel-pump skill. Observe fuel-pressure safety.", skill: "fuel-pump-circuit" },
      { text: "EEC power: use the EEC-IV power skill. Circuit 361 VPWR is about 12 V only with key ON.", skill: "eec-iv-power-and-self-test" },
      { text: "Read codes only with the verified KOEO procedure. KOER is invalid if code 998 is present." },
    ],
  },
  {
    id: "dies-hot",
    title: "Dies hot",
    steps: [
      { text: "No factory CHARM procedure for 'dies hot' was collected. Do not invent a pinpoint test." },
      { text: "Anecdotal only: a forum post says the coil pack or EDIS module can fail when hot and recover when cool. That is not factory data.", skill: "edis-ignition-no-spark" },
      { text: "Use verified EDIS and fuel-pump checks from the skills. If a value is missing, say not verified in this app's data." },
    ],
  },
  {
    id: "fuel-pump-silent",
    title: "Fuel pump silent",
    steps: [
      { text: "Use the fuel-pump skill and the verified pump, relay C186, and inertia-switch data.", skill: "fuel-pump-circuit" },
      { text: "Under-hood fuse 22 FUEL PUMP is 20 A. Fuel pump ground G103 is on the top center of the LH fender apron." },
      { text: "Anecdotal only: forum suggestions mention the ignition switch connector, a fuel pump ground fastener, and a sending-unit plug. CHARM lists the bulletin title Ignition Switch - Harness Connector Non-Mating." },
    ],
  },
];
