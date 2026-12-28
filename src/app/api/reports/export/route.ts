import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth/auth";
import { db } from "@/server/db";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const type =
    req.nextUrl.searchParams.get("type") ??
    "sensor-measurements";

  const format =
    req.nextUrl.searchParams.get("format") ??
    "xlsx";

  if (format !== "xlsx" && format !== "pdf") {
    return NextResponse.json(
      { error: "Unsupported export format" },
      { status: 400 }
    );
  }

  const fields = await db.field.findMany({
    include: {
      devices: {
        include: {
          measurements: {
            orderBy: { measuredAt: "desc" },
            take: 100,
          },
        },
      },
    },
  });

  const rows = fields.flatMap((f) =>
    f.devices.flatMap((d) =>
      d.measurements.map((m) => ({
        field: f.name,
        device: d.deviceKey,
        time: m.measuredAt.toISOString(),
        moisture: m.moisturePct,
        ph: m.ph,
        temp: m.soilTempC,
        ec: m.ecMsCm,
        n: m.nMgKg,
        p: m.pMgKg,
        k: m.kMgKg,
      }))
    )
  );

  // EXCEL EXPORT
  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Sensor Measurements");

    ws.columns = [
      { header: "Field", key: "field" },
      { header: "Device", key: "device" },
      { header: "Time", key: "time" },
      { header: "Moisture (%)", key: "moisture" },
      { header: "pH", key: "ph" },
      { header: "Temperature (C)", key: "temp" },
      { header: "EC (mS/cm)", key: "ec" },
      { header: "Nitrogen (mg/kg)", key: "n" },
      { header: "Phosphorus (mg/kg)", key: "p" },
      { header: "Potassium (mg/kg)", key: "k" },
    ];

    ws.addRows(rows);

    const workbookBuffer = await wb.xlsx.writeBuffer();

    const excelBytes = Uint8Array.from(
      new Uint8Array(workbookBuffer)
    );

    return new NextResponse(excelBytes, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="sensor-measurements.xlsx"',
      },
    });
  }

  // PDF EXPORT
  const doc = new PDFDocument({ margin: 30 });

  const pdfPromise = new Promise<Uint8Array>(
    (resolve, reject) => {
      const chunks: Uint8Array[] = [];

      doc.on("data", (chunk: Buffer) => {
        chunks.push(Uint8Array.from(chunk));
      });

      doc.on("end", () => {
        const totalLength = chunks.reduce(
          (sum, chunk) => sum + chunk.byteLength,
          0
        );

        const result = new Uint8Array(totalLength);

        let offset = 0;

        for (const chunk of chunks) {
          result.set(chunk, offset);
          offset += chunk.byteLength;
        }

        resolve(result);
      });

      doc.on("error", reject);
    }
  );

  doc
    .fontSize(16)
    .text("Agri Soil Smart Manager", {
      underline: true,
    })
    .moveDown();

  doc.fontSize(11).text("Sensor Measurements Report");

  doc.moveDown();
  doc.fontSize(9);

  for (const row of rows.slice(0, 400)) {
    doc.text(JSON.stringify(row));
  }

  doc.end();

  const pdfBytes = await pdfPromise;

// Convert PDF bytes into a compatible ArrayBuffer.
const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);

new Uint8Array(pdfBuffer).set(pdfBytes);

return new NextResponse(pdfBuffer, {
  headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition":
      'attachment; filename="sensor-measurements.pdf"',
    },
  });
}