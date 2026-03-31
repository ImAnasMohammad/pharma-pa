import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ReportRepository } from "@/repositories/report.repository";

export async function GET() {
  try {
    const session: any = await getServerSession(authOptions);
    if (!session || session.user.role !== 'Admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Fetching salesOverview...");
    const salesOverview = await ReportRepository.getSalesOverview();
    console.log("Fetching inventoryStats...");
    const inventoryStats = await ReportRepository.getInventoryStats();
    console.log("Fetching customerGrowth...");
    const customerGrowth = await ReportRepository.getCustomerGrowth();
    console.log("Fetching orderTrends...");
    const orderTrends = await ReportRepository.getRecentOrderTrends();
    console.log("Fetching topProducts...");
    const topProducts = await ReportRepository.getTopSellingProducts();

    return NextResponse.json({
      sales: salesOverview,
      inventory: inventoryStats,
      customers: customerGrowth,
      trends: orderTrends,
      topProducts
    });
  } catch (error: any) {
    console.error("Reports API Error:", error);
    return NextResponse.json({ error: "Failed to fetch report data" }, { status: 500 });
  }
}
