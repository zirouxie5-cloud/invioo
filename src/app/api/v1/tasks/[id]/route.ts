import { NextResponse } from "next/server"
import { getInvoicesDB } from "@/lib/mock-data"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    const db = getInvoicesDB();
    
    // Find invoices matching this task
    let invoices = db.filter((inv: any) => inv.source_task_id === id);
    
    // If no invoices found (e.g. for hardcoded mock tasks in the UI), generate a fallback based on the ID
    if (invoices.length === 0) {
      let mockStatus = "normal";
      let mockType = "vat_electronic_special";
      
      if (id === "T-1004") {
        mockStatus = "error";
      } else if (id === "T-1002") {
        mockStatus = "review";
        mockType = "unknown";
      }

      invoices = [{
        id: `INV-MOCK-${id}`,
        invoice_no: `0310022001${Math.floor(Math.random() * 100)}`,
        invoice_code: `011002200311`,
        seller_name: "默认供应商",
        purchaser_name: "北京飞书科技有限公司",
        amount_without_tax: "1500.00",
        tax_amount: "195.00",
        amount_with_tax: "1695.00",
        invoice_type: mockType,
        status: mockStatus,
        date: "2026-06-08",
        task_name: id === 'T-1001' ? "研发部3月差旅报销" : id === 'T-1004' ? "年度供应商对账单" : "通用发票报销任务",
        project_name: id === 'T-1002' ? "未知活动" : "差旅费 - 交通"
      }];
    }
    
    const invoice = invoices[0];
    
    const mockTaskMeta: Record<string, any> = {
      "T-1001": { name: "研发部3月差旅报销", status: "running" },
      "T-1002": { name: "市场部Q1活动费用", status: "review" },
      "T-1003": { name: "办公室设备采购入账", status: "completed" },
      "T-1004": { name: "年度供应商对账单", status: "error" },
      "T-1005": { name: "服务器租赁费用", status: "running" },
      "T-1006": { name: "员工培训费报销", status: "completed" },
    };

    let finalStatus = mockTaskMeta[id]?.status || invoice.status;
    let finalName = mockTaskMeta[id]?.name || invoice.task_name || "智能报销任务";

    const taskData = {
      id: id,
      name: finalName,
      status: finalStatus,
      created_at: invoice.date,
      invoice_count: invoices.length,
      estimated_tokens: invoices.length * 12,
      saved_minutes: invoices.length * 15,
      invoice_data: {
        type: invoice.invoice_type === 'vat_electronic_special' ? '增值税专用发票' : '增值税普通发票',
        code: invoice.invoice_code || "011002200311",
        no: invoice.invoice_no || "88992211",
        date: invoice.date,
        purchaser: invoice.purchaser_name,
        amount: invoice.amount_without_tax,
        category: invoice.project_name || "办公用品"
      }
    };

    return NextResponse.json({ success: true, data: taskData })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch task details" }, { status: 500 })
  }
}
