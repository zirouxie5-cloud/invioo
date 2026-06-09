import { NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const DEEPSEEK_API_KEY = "sk-fe258e13a9774261a0afbd4caf83c502"
const DEEPSEEK_BASE_URL = "https://api.deepseek.com/chat/completions"
const OCR_SPACE_API_KEY = "helloworld" // Free OCR API key for testing

// Helper function to extract raw text from image using a free OCR API
async function extractRawTextFromImage(base64Image: string, mimeType: string) {
  const formData = new URLSearchParams()
  formData.append("apikey", OCR_SPACE_API_KEY)
  formData.append("language", "chs")
  formData.append("isOverlayRequired", "false")
  formData.append("OCREngine", "2")
  formData.append("scale", "true")
  formData.append("base64Image", `data:${mimeType};base64,${base64Image}`)

  const response = await fetch("https://api.ocr.space/parse/image", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: formData.toString()
  })

  if (!response.ok) {
    throw new Error(`OCR API failed with status ${response.status}`)
  }

  const data = await response.json()
  if (data.IsErroredOnProcessing) {
    throw new Error(data.ErrorMessage ? data.ErrorMessage.join(", ") : "OCR processing failed")
  }

  if (data.ParsedResults && data.ParsedResults.length > 0) {
    return data.ParsedResults.map((res: any) => res.ParsedText).join("\n")
  }
  
  return ""
}

// Helper function to call DeepSeek API with extracted text
async function extractInvoiceData(extractedText: string) {
  const prompt = `你是一个专业的财务发票提取助手。请从以下由 OCR 技术初步提取出来的杂乱发票文本中，精准提取出核心字段。由于 OCR 可能存在个别错字，请根据常识进行智能纠正，并严格按照 JSON 格式返回。

需要提取的字段如下：
- invoice_no: 发票号码 (字符串)
- invoice_code: 发票代码 (字符串，如 011002000511)
- invoice_type: 发票类型 (字符串，如果是增值税电子专用发票填 'vat_electronic_special'，增值税普通发票填 'vat_ordinary'，全电发票填 'fully_digital'，其他照实填写)
- amount_with_tax: 含税金额或价税合计 (数字，不包含货币符号，例如 112.17)
- amount_without_tax: 不含税金额 (数字，不包含货币符号，例如 105.82)
- date: 开票日期 (格式 YYYY-MM-DD)
- tax_rate: 税率 (数字，如 6% 填 6，如果没有请推测或留空)
- tax_amount: 税额 (数字)
- purchaser_name: 购买方名称 (字符串，请仔细辨认“购买方”、“名称”、“受票方”、“购货单位”等字样后的企业全称，务必去除多余的标点和空格。如果识别出类似“公 词”、“有 限”、“贡司”等错字，请根据常识自动纠正为“公司”、“有限”等标准企业后缀，确保名称精准)
- items_summary: 费用项目摘要 (字符串，如果有多项请合并概括)
- project_name: 项目名称 (字符串，根据费用摘要精简出短名称，例如 '服务器采购'、'差旅费')
- auto_tags: 自动标签 (字符串数组，根据费用摘要推断出 2-3 个标签，如 ["交通差旅", "IT采购", "2023-Q4"])

以下是提取出的发票文本内容：
---
${extractedText}
---

请严格返回纯 JSON 对象，不要包含 Markdown 标记或任何其他文字。`

  const response = await fetch(DEEPSEEK_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: "deepseek-chat", 
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.1,
      response_format: { type: "json_object" }
    })
  })

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("DeepSeek API Error:", response.status, errorBody);
    throw new Error(`API returned ${response.status}`);
  }

  const data = await response.json()
  const content = data.choices[0].message.content
  
  const cleanedContent = content.replace(/```json/g, "").replace(/```/g, "").trim()
  return JSON.parse(cleanedContent)
}

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${DEEPSEEK_API_KEY}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const files = formData.getAll("file") as File[]
    
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 })
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads")
    try {
      await fs.access(uploadDir)
    } catch {
      await fs.mkdir(uploadDir, { recursive: true })
    }

    const processPromises = files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer())
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}-${file.name}`
      const filePath = path.join(uploadDir, uniqueName)
      
      await fs.writeFile(filePath, buffer)
      
      const fileInfo = {
        id: `file_${Math.random().toString(36).substr(2, 9)}`,
        name: file.name,
        size: file.size,
        url: `/uploads/${uniqueName}`
      }

      let extractedData = null

      if (file.type.startsWith("image/")) {
        try {
          console.log(`Starting External OCR API on ${file.name}...`)
          const base64Image = buffer.toString("base64")
          const rawText = await extractRawTextFromImage(base64Image, file.type)

          console.log(`Extracted raw text length for ${file.name}: ${rawText.length}`)
          
          if (rawText && rawText.trim().length > 10) {
             extractedData = await extractInvoiceData(rawText)
             console.log(`Received data from DeepSeek API for ${file.name}`, extractedData)
          } else {
             console.warn(`OCR extracted too little text for ${file.name}`)
          }
        } catch (apiError) {
          console.error(`Failed to extract data for ${file.name}.`, apiError)
        }
      }

      if (!extractedData) {
        extractedData = {
          invoice_no: `MOCK-${Math.floor(Math.random()*10000)}`,
          invoice_code: `01100200${Math.floor(Math.random()*1000)}`,
          invoice_type: "vat_electronic_special",
          amount_with_tax: 112.17,
          amount_without_tax: 105.82,
          date: "2025-11-28",
          tax_rate: 6,
          tax_amount: 6.35,
          purchaser_name: "浙江摆烂科技有限公司",
          items_summary: "*其他软件服务*软件服务费",
          project_name: "软件服务费",
          auto_tags: ["降级假数据", "识别失败", "备用展示"],
          original_file_name: file.name
        }
      } else {
        extractedData.original_file_name = file.name;
      }

      return { fileInfo, extractedData }
    })

    const results = await Promise.all(processPromises)

    return NextResponse.json({
      success: true,
      files: results.map(r => r.fileInfo),
      ocr_results: results.map(r => r.extractedData),
      message: "Files processed successfully"
    })
  } catch (error) {
    console.error("Upload Error:", error)
    return NextResponse.json({ error: "Failed to process files" }, { status: 500 })
  }
}
