import { NextResponse } from "next/server"
import { getInvoicesDB } from "@/lib/mock-data"

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const taskId = searchParams.get('taskId')
  
  let data = getInvoicesDB()
  
  if (taskId) {
    data = data.filter(inv => inv.source_task_id === taskId)
  }
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500))
  
  return NextResponse.json({
    success: true,
    data,
    total: data.length
  })
}
