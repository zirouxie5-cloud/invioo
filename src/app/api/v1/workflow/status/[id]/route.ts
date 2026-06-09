import { NextResponse } from "next/server"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Real app would fetch from DB based on params.id
  return NextResponse.json({
    success: true,
    data: {
      task_id: params.id,
      current_step: 1, // 1: 待整理, 2: 待打印, 3: 待审批, 4: 待打款, 5: 已完成
      steps: [
        { id: 1, name: "待整理", status: "processing" },
        { id: 2, name: "待打印", status: "pending" },
        { id: 3, name: "待审批", status: "pending" },
        { id: 4, name: "待打款", status: "pending" },
        { id: 5, name: "已完成", status: "pending" }
      ]
    }
  })
}
