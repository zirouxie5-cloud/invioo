import { NextResponse } from "next/server"

export async function PATCH(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    
    // In a real app, update the database here.
    return NextResponse.json({
      success: true,
      data: {
        updated_tags: body.tags
      },
      message: "Tags updated successfully"
    })
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
