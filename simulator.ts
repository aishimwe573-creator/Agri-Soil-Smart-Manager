import { db } from "../db";

export async function tickSimulatedDevices() {
  const devices = await db.sensorDevice.findMany({ where: { mode: "SIMULATED" } });
  for (const d of devices) {
    const n = (base: number, spread: number) => +(base + (Math.random() - 0.5) * spread).toFixed(2);
    await db.sensorMeasurement.create({
      data: {
        deviceId: d.id, moisturePct: n(45, 30), ph: n(6.3, 1.0), soilTempC: n(23, 6),
        ecMsCm: n(1.0, 0.8), nMgKg: n(40, 30), pMgKg: n(18, 14), kMgKg: n(60, 40),
        qualityFlag: "OK",
      },
    });
    await db.sensorDevice.update({ where: { id: d.id }, data: { status: "ONLINE", lastSeenAt: new Date() } });
  }
}