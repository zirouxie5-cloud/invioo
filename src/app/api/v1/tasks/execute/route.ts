import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Simulate task execution delay
  await new Promise(resolve => setTimeout(resolve, 1500))

  return NextResponse.json({
    success: true,
    task_id: "T-" + Math.floor(10000 + Math.random() * 90000),
    message: "任务已进入队列"
  })
}
