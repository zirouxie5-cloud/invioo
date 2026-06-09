import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const fileCount = body.file_count || 0
    const scenario = body.scenario || "recognize"

    // Mock calculations based on scenario
    let estTime = 0
    let savedHours = 0
    
    if (fileCount > 0) {
      if (scenario === "recognize") {
        estTime = Math.ceil(fileCount * 1.5 / 60)
        savedHours = parseFloat((fileCount * 0.012).toFixed(1))
      } else if (scenario === "print") {
        estTime = Math.ceil(fileCount * 0.5 / 60)
        savedHours = parseFloat((fileCount * 0.005).toFixed(1))
      } else if (scenario === "duplicate") {
        estTime = Math.ceil(fileCount * 0.8 / 60)
        savedHours = parseFloat((fileCount * 0.008).toFixed(1))
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        file_count: fileCount,
        estimated_minutes: estTime,
        saved_hours: savedHours,
        token_cost: (fileCount * 0.036).toFixed(2)
      }
    })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
