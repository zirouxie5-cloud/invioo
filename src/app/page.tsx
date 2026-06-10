"use client"

import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Suspense, useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet"
import { PlayCircle, Clock, AlertTriangle, CheckCircle2, ChevronRight, FileText, Receipt, Layers, CreditCard, Calendar } from "lucide-react"

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const [recentTasks, setRecentTasks] = useState([
    { name: "研发部3月差旅报销", status: "执行中", skill: "发票报销", progress: 65, time: "10分钟前", isNew: false },
    { name: "市场部Q1活动费用", status: "待复核", skill: "自动分类", progress: 90, time: "1小时前", isNew: false },
    { name: "办公室设备采购入账", status: "已完成", skill: "凭证生成", progress: 100, time: "2小时前", isNew: false },
    { name: "年度供应商对账单", status: "执行中", skill: "月底汇总", progress: 30, time: "3小时前", isNew: false },
  ])

  useEffect(() => {
    if (searchParams.get('new_task') === 'true') {
      const taskName = searchParams.get('task_name') || "[新任务]-智能发票核销任务"
      const newTask = {
        name: taskName,
        status: "执行中",
        skill: "发票综合报销流水线",
        progress: 0,
        time: "刚刚",
        isNew: true
      }
      setRecentTasks(prev => {
        // filter out to prevent duplicates if re-rendered
        if (prev.some(t => t.name === taskName)) return prev
        return [newTask, ...prev]
      })
      setTimeout(() => {
        setRecentTasks(prev => prev.map(t => t.name === taskName ? { ...t, isNew: false } : t))
      }, 5000)
    }
  }, [searchParams])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Welcome Area */}
        <Card className="flex-1 bg-gradient-to-r from-primary/10 to-transparent border-primary/20">
          <CardContent className="flex items-center justify-between p-8">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">早上好，Tony</h1>
              <p className="text-gray-600">AI正在帮助你自动完成发票报销流程</p>
              <div className="flex items-center gap-2 pt-2">
                <span className="text-sm text-gray-500">今日预计节省：</span>
                <span className="text-lg font-bold text-primary">4.2小时</span>
              </div>
              <div className="flex gap-3 pt-4">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white" onClick={() => router.push('/tasks/create')}>
                  <PlayCircle className="mr-2 h-5 w-5" />
                  快速发票处理
                </Button>
                <Button variant="outline" size="lg">查看任务</Button>
              </div>
            </div>
            <div className="hidden md:flex flex-col items-center justify-center w-32 h-32 rounded-full border-8 border-primary/20 relative">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="60" cy="60" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-primary/20" />
                <circle cx="60" cy="60" r="56" fill="transparent" stroke="currentColor" strokeWidth="8" strokeDasharray="351" strokeDashoffset="98" className="text-primary" />
              </svg>
              <span className="text-2xl font-bold text-gray-900">72%</span>
              <span className="text-xs text-gray-500">剩余3分钟</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">今日发票</h3>
              <FileText className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-4 text-3xl font-bold text-gray-900">328</div>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors cursor-pointer border-l-4 border-l-red-500">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">异常任务</h3>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <div className="text-3xl font-bold text-gray-900">8</div>
              <Badge variant="destructive">需处理</Badge>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">AI准确率</h3>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </div>
            <div className="mt-4 text-3xl font-bold text-gray-900">96%</div>
          </CardContent>
        </Card>
        <Card className="hover:border-primary/50 transition-colors cursor-pointer">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-500">节省时间</h3>
              <Clock className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-4 text-3xl font-bold text-gray-900">4.2h</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-medium">智能发票处理</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { 
                    name: "发票报销", icon: Receipt, color: "text-blue-500", bg: "bg-blue-50",
                    taskName: "智能发票报销流水线",
                    recommendedSkill: "OCR票据提取 + 字段结构化",
                    accuracy: "98.5%",
                    accuracyColor: "text-green-600",
                    time: "约 2 分钟/百张",
                    risk: "低",
                    riskDesc: "（仅模糊票据需人工介入）",
                    riskBadge: "bg-green-50 text-green-700 border-green-200",
                    kpiLabel: "KPI贡献度",
                    kpiValue: "大幅提升员工报销流转时效"
                  },
                  { 
                    name: "税局验真", icon: CheckCircle2, color: "text-green-500", bg: "bg-green-50",
                    taskName: "国税底账API实时核验",
                    recommendedSkill: "直连税局API + 假票识别模型",
                    accuracy: "100%",
                    accuracyColor: "text-green-600",
                    time: "< 500ms/张",
                    risk: "中",
                    riskDesc: "（依赖外部API网络稳定性）",
                    riskBadge: "bg-amber-50 text-amber-700 border-amber-200",
                    kpiLabel: "KPI贡献度",
                    kpiValue: "100% 拦截合规税务风险"
                  },
                  { 
                    name: "重复检测", icon: Layers, color: "text-purple-500", bg: "bg-purple-50",
                    taskName: "跨周期连环撞单防御池",
                    recommendedSkill: "发票查重哈希算法 + 历史台账碰撞",
                    accuracy: "99.9%",
                    accuracyColor: "text-green-600",
                    time: "约 10 秒/全局扫描",
                    risk: "高",
                    riskDesc: "（涉及财务红线，检出强制拦截）",
                    riskBadge: "bg-red-50 text-red-700 border-red-200",
                    kpiLabel: "战略对齐",
                    kpiValue: "严格执行企业内控审计标准"
                  },
                  { 
                    name: "自动分类", icon: FileText, color: "text-orange-500", bg: "bg-orange-50",
                    taskName: "AI 语义费用归属推断",
                    recommendedSkill: "NLP明细解析 + 部门预算树匹配",
                    accuracy: "92%",
                    accuracyColor: "text-primary",
                    time: "约 1 分钟/批次",
                    risk: "低",
                    riskDesc: "（AI 提供置信度，支持人工微调）",
                    riskBadge: "bg-green-50 text-green-700 border-green-200",
                    kpiLabel: "战略对齐",
                    kpiValue: "部门成本结构精细化梳理"
                  },
                  { 
                    name: "凭证生成", icon: CreditCard, color: "text-indigo-500", bg: "bg-indigo-50",
                    taskName: "ERP 业财一体化凭证直写",
                    recommendedSkill: "会计科目自动映射 + 借贷平衡校验",
                    accuracy: "95%",
                    accuracyColor: "text-primary",
                    time: "约 3 分钟/百条",
                    risk: "中",
                    riskDesc: "（借贷不平齐需人工复核）",
                    riskBadge: "bg-amber-50 text-amber-700 border-amber-200",
                    kpiLabel: "KPI贡献度",
                    kpiValue: "释放财务人员机械制单人力"
                  },
                  { 
                    name: "月底汇总", icon: Calendar, color: "text-pink-500", bg: "bg-pink-50",
                    taskName: "全盘账务月结智能透视",
                    recommendedSkill: "多维度报表聚合 + 审计日志封存",
                    accuracy: "100%",
                    accuracyColor: "text-green-600",
                    time: "约 5 分钟/全局计算",
                    risk: "高",
                    riskDesc: "（涉及月结关账不可逆操作）",
                    riskBadge: "bg-red-50 text-red-700 border-red-200",
                    kpiLabel: "战略对齐",
                    kpiValue: "为企业经营决策提供底层数据支撑"
                  },
                ].map((action) => (
                  <Sheet key={action.name}>
                    <SheetTrigger render={<div />}>
                      <div className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 bg-white hover:bg-gray-50 hover:border-gray-200 cursor-pointer transition-all gap-3 shadow-sm">
                        <div className={`p-3 rounded-lg ${action.bg}`}>
                          <action.icon className={`h-6 w-6 ${action.color}`} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{action.name}</span>
                      </div>
                    </SheetTrigger>
                    <SheetContent className="w-[520px] sm:max-w-none border-l shadow-2xl">
                      <SheetHeader>
                        <SheetTitle className="text-xl">任务名称：{action.taskName}</SheetTitle>
                        <SheetDescription className="text-gray-500 mt-1">
                          AI将自动配置最合适的技能流程来处理您的任务。
                        </SheetDescription>
                      </SheetHeader>
                      <div className="mt-8 space-y-8">
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-gray-900 border-b pb-2">任务配置解析</h4>
                          <div className="rounded-xl border bg-gray-50/50 p-5 space-y-4 shadow-sm">
                            <div className="flex justify-between items-start text-sm">
                              <span className="text-gray-500 shrink-0 w-24">推荐技能</span>
                              <span className="font-medium text-right text-gray-900 bg-white px-2 py-1 rounded border shadow-sm">{action.recommendedSkill}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-500">预计准确率</span>
                              <span className={`font-bold ${action.accuracyColor}`}>{action.accuracy}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-500">预计耗时</span>
                              <span className="font-medium text-gray-900">{action.time}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200/60">
                              <span className="text-gray-500">风险等级</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">{action.riskDesc}</span>
                                <Badge variant="outline" className={action.riskBadge}>{action.risk}</Badge>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-sm pt-2 border-t border-gray-200/60">
                              <span className="text-gray-500 font-medium">{action.kpiLabel}</span>
                              <span className="font-medium text-primary bg-primary/10 px-2 py-1 rounded">{action.kpiValue}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="pt-4 flex flex-col gap-3">
                          <Link href="/tasks/T-1001" className="w-full">
                            <Button className="w-full bg-primary hover:bg-primary/90 text-white shadow-md" size="lg">
                              开始处理并进入详情
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Tasks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-medium">最近任务</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">查看全部 <ChevronRight className="ml-1 h-4 w-4" /></Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>任务名称</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>技能</TableHead>
                    <TableHead>进度</TableHead>
                    <TableHead className="text-right">更新时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTasks.map((task) => (
                    <TableRow key={task.name} className={`cursor-pointer transition-all duration-1000 ${task.isNew ? 'bg-green-50/50 hover:bg-green-50 border-l-4 border-l-[#45C9A8] animate-pulse' : 'hover:bg-gray-50'}`}>
                      <TableCell className="font-medium flex items-center gap-2">
                        {task.isNew && <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#45C9A8] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#45C9A8]"></span>
                        </span>}
                        {task.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant={task.status === "执行中" ? "default" : task.status === "待复核" ? "destructive" : "secondary"}>
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-500">{task.skill}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={task.progress} className="h-2 w-[60px]" />
                          <span className="text-xs text-gray-500">{task.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">{task.time}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Alerts */}
        <div className="space-y-6">
          <Card className="border-red-100">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-medium flex items-center text-red-600">
                <AlertTriangle className="mr-2 h-5 w-5" />
                异常提醒
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: "验真失败", desc: "发票代码: 011002200311 不存在", time: "15分钟前" },
                { title: "疑似重复报销", desc: "与「2月差旅」中的打车票金额日期一致", time: "42分钟前" },
                { title: "金额超限", desc: "市场部活动费超出预算 15,000 元", time: "2小时前" },
              ].map((alert, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-red-50 border border-red-100 cursor-pointer hover:bg-red-100 transition-colors">
                  <div className="mt-0.5 rounded-full bg-red-500 p-1 w-2 h-2"></div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                    <p className="text-xs text-gray-600">{alert.desc}</p>
                    <p className="text-xs text-gray-400">{alert.time}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 self-center" />
                </div>
              ))}
              <Button variant="outline" className="w-full mt-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                处理全部异常 (8)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  )
}
