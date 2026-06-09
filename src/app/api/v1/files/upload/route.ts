import { NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization")
  if (authHeader !== "Bearer sk-fe258e13a9774261a0afbd4caf83c502") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const files = formData.getAll("file") as File[]
    
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files uploaded" }, { status: 400 })
    }

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), "public", "uploads")
    try {
      await fs.access(uploadDir)
    } catch {
      await fs.mkdir(uploadDir, { recursive: true })
    }

    const savedFiles = []

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer())
      // Generate a unique file name to avoid collisions
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}-${file.name}`
      const filePath = path.join(uploadDir, uniqueName)
      
      await fs.writeFile(filePath, buffer)
      
      savedFiles.push({
        id: `f_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: file.name,
        size: file.size,
        url: `/uploads/${uniqueName}`
      })
    }

    return NextResponse.json({
      success: true,
      files: savedFiles,
      message: "Files uploaded successfully"
    })
  } catch (error) {
    console.error("Upload Error:", error)
    return NextResponse.json({ error: "Failed to upload files" }, { status: 500 })
  }
}
