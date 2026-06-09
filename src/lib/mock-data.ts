export const BASE_COMPANY = "北京飞书科技有限公司"

export const getMockInvoices = () => {
  return Array.from({ length: 12 }, (_, i) => {
    const id = `INV-20260609-${(i + 1).toString().padStart(3, '0')}`
    const isWrongPurchaser = i % 5 === 0
    
    // We want some deterministic values for preview consistency, so use i instead of random
    const amount_without_tax = ((i * 1500) % 10000 + 100).toFixed(2)
    const tax_amount = (Number(amount_without_tax) * 0.13).toFixed(2)
    const amount_with_tax = (Number(amount_without_tax) + Number(tax_amount)).toFixed(2)
    
    const types = ["vat_electronic_special", "vat_ordinary", "fully_digital", "vat_electronic_ordinary"]
    
    // Associate some with specific tasks
    let source_task_id = "T-20260609-01"
    let task_name = "报销批处理_0609"
    if (i > 3 && i <= 7) {
      source_task_id = "T-1001"
      task_name = "3月差旅报销"
    } else if (i > 7) {
      source_task_id = "T-1002"
      task_name = "Q1活动费用"
    }

    return {
      id,
      invoice_no: `0310022001${(i + 11).toString().padStart(2, '0')}`,
      invoice_code: `01100200${(i + 400).toString()}`,
      seller_name: `示例科技供应商${(i % 5) + 1}有限公司`,
      purchaser_name: isWrongPurchaser ? "北京其他科技有限公司" : BASE_COMPANY,
      amount_without_tax,
      tax_amount,
      amount_with_tax,
      invoice_type: types[i % 4],
      status: "normal",
      date: `2026-06-0${(i % 9) + 1}`,
      source_task_id,
      task_name,
      original_file_name: `scan_${(i * 10).toString().padStart(3, '0')}_img.jpg`,
      new_file_name: `20260511_北京飞书_${amount_with_tax}.jpg`,
      project_name: "系统实施服务费"
    }
  })
}

// In-memory state so newly created invoices persist during dev server runtime
// Use globalThis to persist across API route compilations in Next.js
declare global {
  var _invoicesDBCache: any[] | undefined;
}

export const getInvoicesDB = () => {
  if (!globalThis._invoicesDBCache) {
    globalThis._invoicesDBCache = getMockInvoices();
  }
  return globalThis._invoicesDBCache;
}

export const addInvoiceToDB = (invoice: any) => {
  if (!globalThis._invoicesDBCache) {
    globalThis._invoicesDBCache = getMockInvoices();
  }
  globalThis._invoicesDBCache.unshift(invoice);
}

export const deleteInvoicesFromDB = (ids: string[]) => {
  if (!globalThis._invoicesDBCache) return;
  globalThis._invoicesDBCache = globalThis._invoicesDBCache.filter(
    (inv: any) => !ids.includes(inv.id)
  );
}
