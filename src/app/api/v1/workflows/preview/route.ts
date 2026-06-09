import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const sceneId = searchParams.get('scene_id') || 'recognize'

  const workflows: Record<string, any[]> = {
    "recognize": [
      { id: 1, name: "文件预处理与拆分", status: "completed" },
      { id: 2, name: "智能识别引擎 (OCR) 并行提取", status: "completed" },
      { id: 3, name: "异常拦截与规则比对", status: "processing" },
      { id: 4, name: "自动打标签并汇入发票箱", status: "pending" },
      { id: 5, name: "生成结构化台账记录", status: "pending" }
    ],
    "print": [
      { id: 1, name: "读取发票箱源文件", status: "completed" },
      { id: 2, name: "智能版面解析与聚合排版", status: "processing" },
      { id: 3, name: "生成符合财务审计标准的 PDF", status: "pending" },
      { id: 4, name: "发起自动打印队列", status: "pending" }
    ],
    "duplicate": [
      { id: 1, name: "全量加载发票箱元数据", status: "completed" },
      { id: 2, name: "哈希指纹防重碰撞分析", status: "processing" },
      { id: 3, name: "连号与跨期重复规则校验", status: "pending" },
      { id: 4, name: "输出拦截与防重体检报告", status: "pending" }
    ]
  }

  return NextResponse.json({
    success: true,
    data: {
      scene_id: sceneId,
      nodes: workflows[sceneId] || workflows["recognize"]
    }
  })
}
