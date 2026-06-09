import { NextResponse } from "next/server"
import { addInvoiceToDB } from "@/lib/mock-data"

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    
    await new Promise(resolve => setTimeout(resolve, 1500))

    const taskId = `T-${Date.now()}`

    // Insert newly created invoices into mock DB
    if (body.invoicesData && Array.isArray(body.invoicesData)) {
      body.invoicesData.forEach((inv: any, index: number) => {
        addInvoiceToDB({
          id: `INV-${Date.now()}-${index}`,
          invoice_no: inv.invoice_no || `NEW-${Date.now()}`,
          seller_name: inv.seller_name || "新上传供应商",
          purchaser_name: inv.purchaser_name || "北京飞书科技有限公司",
          amount_without_tax: inv.amount_without_tax || "0.00",
          tax_amount: inv.tax_amount || "0.00",
          amount_with_tax: inv.amount_with_tax || "0.00",
          invoice_type: inv.invoice_type || "vat_electronic_special",
          status: "normal",
          date: inv.date || new Date().toISOString().split('T')[0],
          source_task_id: taskId,
          task_name: inv.items_summary || "新发票核销",
          remark: inv.items_summary || "",
          invoice_code: inv.invoice_code || `01100200${Math.floor(Math.random()*1000)}`,
          original_file_name: inv.original_file_name || `upload_${Date.now()}_${index}.pdf`,
          new_file_name: inv.new_file_name || `2026_${inv.purchaser_name || "北京飞书"}_${inv.amount_with_tax || "0"}.pdf`,
          project_name: inv.items_summary || "综合报销款项"
        })
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        task_id: taskId
      },
      message: "工作流已成功启动，数据已归档"
    })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
