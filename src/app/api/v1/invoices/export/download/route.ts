import { NextResponse } from "next/server"
import { getInvoicesDB } from "@/lib/mock-data"
import ExcelJS from "exceljs"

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

    const workbook = new ExcelJS.Workbook()
    workbook.creator = 'INVIO System'
    workbook.created = new Date()

    const sheet = workbook.addWorksheet('发票台账明细')

    sheet.columns = [
      { header: '序号', key: 'index', width: 10 },
      { header: '原文件名 (Original)', key: 'original_file_name', width: 30 },
      { header: '新文件名 (AI智能重命名)', key: 'new_file_name', width: 40 },
      { header: '发票代码', key: 'invoice_code', width: 20 },
      { header: '发票号码', key: 'invoice_no', width: 20 },
      { header: '项目名称', key: 'project_name', width: 25 },
      { header: '价税合计金额 (元)', key: 'amount', width: 20 },
      { header: '发票状态', key: 'status', width: 15 },
    ]

    // Style headers
    sheet.getRow(1).font = { bold: true }
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } }

    db.forEach((inv, i) => {
      sheet.addRow({
        index: i + 1,
        original_file_name: inv.original_file_name,
        new_file_name: inv.new_file_name,
        invoice_code: inv.invoice_code,
        invoice_no: inv.invoice_no,
        project_name: inv.project_name,
        amount: inv.amount_with_tax,
        status: inv.status === 'normal' ? '正常' : '异常/拦截'
      })
    })

    const buffer = await workbook.xlsx.writeBuffer()

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="invio_export_${new Date().getTime()}.xlsx"`,
      },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Download generation failed" }, { status: 500 })
  }
}
