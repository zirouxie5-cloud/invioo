import { NextResponse } from "next/server"
import { getInvoicesDB } from "@/lib/mock-data"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { taskId, selectedIds, selectedInvoices } = body || {};

    let db = getInvoicesDB()

    if (selectedInvoices && selectedInvoices.length > 0) {
      db = selectedInvoices;
    } else if (selectedIds && selectedIds.length > 0) {
      db = db.filter(inv => selectedIds.includes(inv.id))
    } else if (taskId) {
      db = db.filter(inv => inv.source_task_id === taskId)
    }

    // 模拟后端聚合查询时间
    await new Promise(resolve => setTimeout(resolve, 800))

    let success_count = 0;
    let failed_count = 0;
    let total_amount = 0;

    db.forEach(inv => {
      if (inv.status === 'normal') success_count++;
      else failed_count++;
      total_amount += Number(inv.amount_with_tax || 0);
    });

    // 取前 10 条作为预览展示
    const mockDetails = db.slice(0, 10).map((inv, i) => ({
      id: inv.id,
      index: i + 1,
      original_file_name: inv.original_file_name,
      new_file_name: inv.new_file_name,
      invoice_code: inv.invoice_code,
      invoice_no: inv.invoice_no,
      project_name: inv.project_name,
      amount: inv.amount_with_tax,
      status: inv.status
    }))

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          total_count: db.length,
          success_count,
          failed_count,
          total_amount: total_amount.toFixed(2)
        },
        preview_list: mockDetails
      }
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Preview generation failed" }, { status: 500 })
  }
}
