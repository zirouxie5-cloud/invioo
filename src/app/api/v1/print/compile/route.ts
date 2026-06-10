import { NextResponse } from "next/server"
import { getInvoicesDB } from "@/lib/mock-data"

// 数字转中文大写工具函数
function numberToChineseUppercase(n: number): string {
  const fraction = ['角', '分'];
  const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
  const unit = [
    ['元', '万', '亿'],
    ['', '拾', '佰', '仟']
  ];
  const head = n < 0 ? '欠' : '';
  n = Math.abs(n);
  let s = '';
  for (let i = 0; i < fraction.length; i++) {
    s += (digit[Math.floor(n * 10 * Math.pow(10, i)) % 10] + fraction[i]).replace(/零./, '');
  }
  s = s || '整';
  n = Math.floor(n);
  for (let i = 0; i < unit[0].length && n > 0; i++) {
    let p = '';
    for (let j = 0; j < unit[1].length && n > 0; j++) {
      p = digit[n % 10] + unit[1][j] + p;
      n = Math.floor(n / 10);
    }
    s = p.replace(/(零.)*零$/, '').replace(/^$/, '零') + unit[0][i] + s;
  }
  return head + s.replace(/(零.)*零元/, '元').replace(/(零.)+/g, '零').replace(/^整$/, '零元整');
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { invoice_ids, company_name, selectedInvoices } = body || {};

    let db = getInvoicesDB()

    if (selectedInvoices && selectedInvoices.length > 0) {
      db = selectedInvoices;
    } else if (invoice_ids && invoice_ids.length > 0) {
      db = db.filter(inv => invoice_ids.includes(inv.id))
    }

    // 模拟后端聚合查询时间
    await new Promise(resolve => setTimeout(resolve, 600))

    let total_amount = 0;
    
    // Group by category (Mock random categories based on invoice project_name or ID)
    const categoryMap: Record<string, { amount: number, count: number, remarks: string[] }> = {};

    db.forEach(inv => {
      const amount = Number(inv.amount_with_tax || 0);
      total_amount += amount;
      
      // Make category identification accurate based on text semantics
      const text = `${inv.task_name || ""} ${inv.project_name || ""} ${inv.remark || ""}`.toLowerCase();
      let category = "办公综合报销"; // Default
      
      if (text.includes("差旅") || text.includes("交通") || text.includes("打车") || text.includes("机票") || text.includes("高铁") || text.includes("住宿") || text.includes("酒店") || text.includes("客运")) {
        category = "交通及差旅费";
      } else if (text.includes("招待") || text.includes("餐饮") || text.includes("聚餐") || text.includes("星巴克") || text.includes("业务")) {
        category = "业务招待费";
      } else if (text.includes("系统") || text.includes("软件") || text.includes("实施") || text.includes("云服务") || text.includes("服务器")) {
        category = "IT及软件服务费";
      } else if (text.includes("设备") || text.includes("硬件") || text.includes("采购") || text.includes("电脑") || text.includes("键盘")) {
        category = "固定资产/设备采购";
      } else if (text.includes("会议") || text.includes("培训") || text.includes("活动") || text.includes("团建")) {
        category = "会议及活动费";
      } else if (text.includes("咨询") || text.includes("顾问") || text.includes("外包") || text.includes("服务")) {
        category = "专业咨询及服务费";
      } else if (text.includes("办公") || text.includes("用品") || text.includes("耗材")) {
        category = "办公耗材费";
      }

      if (!categoryMap[category]) {
        categoryMap[category] = { amount: 0, count: 0, remarks: [] };
      }
      categoryMap[category].amount += amount;
      categoryMap[category].count += 1;
      categoryMap[category].remarks.push(inv.project_name || "常规报销");
    });

    const items = Object.entries(categoryMap).map(([cat, data]) => ({
      category: cat,
      amount: data.amount.toFixed(2),
      remark: Array.from(new Set(data.remarks)).join(' / ') + ` (共${data.count}张发票)`
    }))

    const result = {
      company_name: company_name || "谢子柔廖辰雨集团有限公司",
      department: "财务部",
      invoice_count: db.length,
      total_amount_lower: total_amount.toFixed(2),
      total_amount_upper: numberToChineseUppercase(total_amount),
      items: items,
      date: new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' })
    }

    return NextResponse.json({
      success: true,
      data: result
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Compile generation failed" }, { status: 500 })
  }
}
