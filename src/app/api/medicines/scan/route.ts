import { NextResponse } from "next/server";
import { BarcodeService } from "@/services/barcode.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const barcode = searchParams.get("barcode");

  if (!barcode) {
    return NextResponse.json({ error: "Barcode is required" }, { status: 400 });
  }

  const result = await BarcodeService.scanBarcode(barcode);

  if (result.exists) {
    return NextResponse.json({ exists: true, medicine: result.data });
  }

  return NextResponse.json({ exists: false }, { status: 404 });
}
