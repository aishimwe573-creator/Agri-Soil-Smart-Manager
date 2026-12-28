import { db } from "../db";

type CropRequirements = {
  phMin: number;
  phMax: number;
  moistureMinPct: number;
  moistureMaxPct: number;
  ecMaxMsCm: number | null;
  tempMinC: number | null;
  tempMaxC: number | null;
};

type SoilReading = {
  moisturePct?: number | null;
  ph?: number | null;
  ecMsCm?: number | null;
  soilTempC?: number | null;
};

export async function evaluateAlerts(
  fieldId: string,
  reading: SoilReading,
  req: CropRequirements | undefined
) {
  const alerts: {
    type: string;
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    message: string;
    recommendedAction: string;
  }[] = [];

  // LOW SOIL MOISTURE
  if (reading.moisturePct != null && req) {
    if (reading.moisturePct < req.moistureMinPct) {
      alerts.push({
        type: "LOW_SOIL_MOISTURE",
        severity: "HIGH",
        message: `Soil moisture ${reading.moisturePct}% below crop threshold ${req.moistureMinPct}%.`,
        recommendedAction: "Schedule irrigation.",
      });
    }

    // EXCESS MOISTURE
    if (reading.moisturePct > req.moistureMaxPct) {
      alerts.push({
        type: "EXCESS_MOISTURE",
        severity: "MEDIUM",
        message: `Soil moisture ${reading.moisturePct}% above crop maximum ${req.moistureMaxPct}%.`,
        recommendedAction: "Pause irrigation; check drainage.",
      });
    }
  }

  // SOIL PH
  if (
    reading.ph != null &&
    req &&
    (reading.ph < req.phMin || reading.ph > req.phMax)
  ) {
    alerts.push({
      type: "UNSUITABLE_PH",
      severity: "MEDIUM",
      message: `Soil pH ${reading.ph} outside crop range ${req.phMin}–${req.phMax}.`,
      recommendedAction: "Request soil-test-based amendment plan.",
    });
  }

  // EXCESSIVE SALINITY
  if (
    reading.ecMsCm != null &&
    req?.ecMaxMsCm != null &&
    reading.ecMsCm > req.ecMaxMsCm
  ) {
    alerts.push({
      type: "EXCESSIVE_SALINITY",
      severity: "HIGH",
      message: `EC ${reading.ecMsCm} mS/cm exceeds crop tolerance ${req.ecMaxMsCm}.`,
      recommendedAction: "Test irrigation water quality; plan leaching.",
    });
  }

  // LOW SOIL TEMPERATURE
  if (
    reading.soilTempC != null &&
    req?.tempMinC != null &&
    reading.soilTempC < req.tempMinC
  ) {
    alerts.push({
      type: "UNUSUAL_SOIL_TEMP",
      severity: "LOW",
      message: `Soil temperature ${reading.soilTempC}°C below crop minimum.`,
      recommendedAction: "Review planting timing / mulch.",
    });
  }

  // SAVE ALERTS TO DATABASE
  for (const alert of alerts) {
    await db.alert.create({
      data: {
        ...alert,
        fieldId,
      },
    });
  }

  return alerts;
}