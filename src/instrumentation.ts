export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { tickSimulatedDevices } = await import("./server/iot/simulator");
    setInterval(tickSimulatedDevices, 60_000); // 1-min simulated telemetry
  }
}