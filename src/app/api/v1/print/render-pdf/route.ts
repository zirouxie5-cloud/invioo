import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    // 模拟真实的 PDF 渲染生成
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 返回一段简单的合法 PDF 文本流，让浏览器将其识别为可下载/打印的 PDF
    const dummyPdfContent = "%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Count 1\n/Kids [3 0 R]\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 55\n>>\nstream\nBT\n/F1 24 Tf\n100 700 Td\n(INVIO Mock PDF Document) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000213 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n318\n%%EOF";
    const buffer = Buffer.from(dummyPdfContent, "utf-8")

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Reimbursement_Form_${new Date().getTime()}.pdf"`,
      },
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "PDF rendering failed" }, { status: 500 })
  }
}
