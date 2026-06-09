import { NextResponse } from "next/server"
import { deleteInvoicesFromDB } from "@/lib/mock-data"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ids } = body || {};

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ success: false, error: "No ids provided" }, { status: 400 })
    }

    // Delete from in-memory DB
    deleteInvoicesFromDB(ids)

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    return NextResponse.json({
      success: true,
      message: "Deleted successfully"
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to delete invoices" }, { status: 500 })
  }
}
