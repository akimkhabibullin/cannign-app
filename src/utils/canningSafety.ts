export type ProcessingMethod =
  | "water_bath"
  | "pressure_canning"
  | "refrigerator"
  | "fermentation"
  | "freezer"
  | "not_shelf_stable";

export type AcidityLevel = "high_acid" | "acidified" | "low_acid" | "unknown";

export type GaugeType = "weighted" | "dial";

export type CanningSafety = {
  processingMethod: ProcessingMethod;
  acidityLevel: AcidityLevel;
  shelfStable: boolean;
  requiresRefrigeration: boolean;
  jarSize: string;
  headspace: string;
  baseProcessingTimeMinutes: number | null;
  altitudeAdjustmentNotes: string;
  pressureCanningNotes: string;
  safetyNotes: string;
  testedSourceNote: string;
  beginnerFriendly: boolean;
  storageGuidance: string;
  spoilageWarning: string;
  equipmentNeeded: string[];
  doNotModifyWarning: boolean;
};

export const WATER_BATH_ALTITUDE_ADJUSTMENTS = [
  { minFeet: 0, maxFeet: 1000, addMinutes: 0 },
  { minFeet: 1001, maxFeet: 3000, addMinutes: 5 },
  { minFeet: 3001, maxFeet: 6000, addMinutes: 10 },
  { minFeet: 6001, maxFeet: 8000, addMinutes: 15 },
  { minFeet: 8001, maxFeet: 10000, addMinutes: 20 }
];

export const PRESSURE_CANNING_ALTITUDE_GUIDANCE = {
  weighted: [
    { minFeet: 0, maxFeet: 1000, pressureLb: 10 },
    { minFeet: 1001, maxFeet: 10000, pressureLb: 15 }
  ],
  dial: [
    { minFeet: 0, maxFeet: 2000, pressureLb: 11 },
    { minFeet: 2001, maxFeet: 4000, pressureLb: 12 },
    { minFeet: 4001, maxFeet: 6000, pressureLb: 13 },
    { minFeet: 6001, maxFeet: 8000, pressureLb: 14 },
    { minFeet: 8001, maxFeet: 10000, pressureLb: 15 }
  ]
};

export const CANNING_SAFETY_DISCLAIMER =
  "This app is for organization and guidance only. Home canning safety depends on tested recipes, correct acidity, processing method, jar size, altitude, and equipment. Always verify recipes with trusted canning authorities or extension resources.";

function normalizeAltitude(altitudeFeet: number) {
  if (!Number.isFinite(altitudeFeet) || altitudeFeet < 0) {
    return 0;
  }

  return Math.min(Math.round(altitudeFeet), 10000);
}

export function getWaterBathAdjustedTime(baseMinutes: number | null, altitudeFeet: number) {
  if (baseMinutes === null) {
    return null;
  }

  const altitude = normalizeAltitude(altitudeFeet);
  const adjustment = WATER_BATH_ALTITUDE_ADJUSTMENTS.find(
    (row) => altitude >= row.minFeet && altitude <= row.maxFeet
  );

  return baseMinutes + (adjustment?.addMinutes ?? 20);
}

export function getPressureCanningGuidance(altitudeFeet: number, gaugeType: GaugeType) {
  const altitude = normalizeAltitude(altitudeFeet);
  const guidance = PRESSURE_CANNING_ALTITUDE_GUIDANCE[gaugeType].find(
    (row) => altitude >= row.minFeet && altitude <= row.maxFeet
  );

  return guidance?.pressureLb ?? PRESSURE_CANNING_ALTITUDE_GUIDANCE[gaugeType].at(-1)?.pressureLb ?? null;
}

export function formatProcessingMethod(method: ProcessingMethod) {
  return method
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
