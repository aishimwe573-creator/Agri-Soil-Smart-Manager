import crypto from "node:crypto";

export function deviceHmac(
  deviceKey: string,
  secret: string,
  body: string,
  timestamp: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${deviceKey}|${timestamp}|${body}`)
    .digest("hex");
}

export function verifyDevice(
  deviceKey: string,
  secret: string,
  body: string,
  timestamp: string,
  signature: string
): boolean {
  // Validate the timestamp.
  const time = Number(timestamp);

  if (!Number.isFinite(time)) {
    return false;
  }

  const age = Date.now() - time;

  // Reject messages outside the five-minute window.
  if (Math.abs(age) > 5 * 60_000) {
    return false;
  }

  // SHA-256 HMAC represented as 64 hexadecimal characters.
  if (!/^[0-9a-fA-F]{64}$/.test(signature)) {
    return false;
  }

  const expected = deviceHmac(
    deviceKey,
    secret,
    body,
    timestamp
  );

  // Convert hexadecimal signatures into byte arrays.
  const expectedBytes = Uint8Array.from(
    Buffer.from(expected, "hex")
  );

  const receivedBytes = Uint8Array.from(
    Buffer.from(signature, "hex")
  );

  if (expectedBytes.byteLength !== receivedBytes.byteLength) {
    return false;
  }

  return crypto.timingSafeEqual(
    expectedBytes,
    receivedBytes
  );
}