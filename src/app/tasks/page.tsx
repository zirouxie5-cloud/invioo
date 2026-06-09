"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, Filter, ArrowUpDown, ChevronDown, Download, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"

const mockTasks = [
  { id: "T-1001", name: "研发部3月差旅报销", status: "执行中", skill: "发票报销", assignee: "Tony", date: "2026-06-08 09:30", progress: 65 },
  { id: "T-1002", name: "市场部Q1活动费用", status: "待复核", skill: "自动分类", assignee: "Sarah", date: "2026-06-08 10:15", progress: 90 },
  { id: "T-1003", name: "办公室设备采购入账", status: "已完成", skill: "凭证生成", assignee: "Tony", date: "2026-06-07 16:45", progress: 100 },
  { id: "T-1004", name: "年度供应商对账单", status: "失败", skill: "月底汇总", assignee: "Mike", date: "2026-06-07 14:20", progress: 30 },
  { id: "T-1005", name: "服务器租赁费用", status: "执行中", skill: "税局验真", assignee: "Sarah", date: "2026-06-08 11:00", progress: 45 },
  { id: "T-1006", name: "员工培训费报销", status: "已完成", skill: "发票报销", assignee: "Tony", date: "2026-06-06 15:30", progress: 100 },
]

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState(mockTasks)
  
  const handleTaskCreated = (newTask: any) => {
    setTasks([{
      id: `T-${1000 + tasks.length + 1}`,
      name: newTask.name,
      status: newTask.status,
      skill: newTask.skill,
      assignee: "Tony",
      date: "刚刚",
      progress: newTask.progress
    }, ...tasks])
  }
  
  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">任务中心</h1>
          <p className="text-sm text-gray-500 mt-1">管理所有AI处理的发票和报销任务</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="text-gray-600">
            <Download className="mr-2 h-4 w-4" /> 导出数据
          </Button>
          <Button className="bg-primary text-white hover:bg-primary/90" onClick={() => router.push('/tasks/create')}>
            <Plus className="mr-2 h-4 w-4" /> 创建任务
          </Button>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="relative w-[280px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="搜索任务名称 / ID" className="pl-9 bg-white" />
            </div>
            <div className="h-6 w-px bg-gray-200 mx-1"></div>
            <Select defaultValue="all">
              <SelectTrigger className="w-[120px] bg-white">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有状态</SelectItem>
                <SelectItem value="running">执行中</SelectItem>
                <SelectItem value="review">待复核</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="failed">失败</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all">
              <SelectTrigger className="w-[140px] bg-white">
                <SelectValue placeholder="技能" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">所有技能</SelectItem>
                <SelectItem value="reimburse">发票报销</SelectItem>
                <SelectItem value="verify">税局验真</SelectItem>
                <SelectItem value="classify">自动分类</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" className="bg-white">
              <Filter className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="text-gray-600">
              <ArrowUpDown className="mr-2 h-4 w-4" /> 按时间排序
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="bg-white sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-[280px]">任务名称</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>技能</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="w-[200px]">完成率</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow 
                  key={task.id} 
                  className="hover:bg-gray-50/80 cursor-pointer group"
                  onClick={() => router.push(`/tasks/${task.id}`)}
                >
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-medium text-gray-900 group-hover:text-primary transition-colors">{task.name}</span>
                      <span className="text-xs text-gray-400">{task.id}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={
                        task.status === "执行中" ? "default" : 
                        task.status === "待复核" ? "warning" : 
                        task.status === "失败" ? "destructive" : "secondary"
                      }
                      className={task.status === "待复核" ? "bg-amber-100 text-amber-700 hover:bg-amber-100" : ""}
                    >
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">{task.skill}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-medium">
                        {task.assignee.charAt(0)}
                      </div>
                      <span className="text-sm text-gray-700">{task.assignee}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-500 text-sm">{task.date}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Progress 
                        value={task.progress} 
                        className={`h-2 flex-1 ${task.status === "失败" ? "[&>div]:bg-red-500" : ""}`} 
                      />
                      <span className="text-xs text-gray-500 w-8">{task.progress}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination */}
        <div className="p-4 border-t flex items-center justify-between text-sm text-gray-500">
          <div>共 128 条记录</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>上一页</Button>
            <div className="flex items-center justify-center h-8 w-8 rounded-md bg-primary text-white font-medium">1</div>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">2</Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">3</Button>
            <span className="mx-1">...</span>
            <Button variant="outline" size="sm">下一页</Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
