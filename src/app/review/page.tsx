"use client"

import { useState } from "react"
import { AlertTriangle, Search, Filter, CheckCircle2, ChevronRight, XCircle, Settings, FileWarning, HelpCircle, History, FileText, Download, RotateCcw, ZoomIn, Maximize, RotateCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

// Mock Data
const initialPendingTasks = [
  { id: "T-2041", type: "验真失败", title: "市场部餐饮发票", desc: "发票代码不存在于税局库", time: "停留 15 分钟", risk: "high", submitter: "Li Ming", status: "pending" },
  { id: "T-2045", type: "重复报销", title: "差旅高铁票", desc: "疑似与T-1902任务发票重复", time: "停留 42 分钟", risk: "high", submitter: "Sarah", status: "pending" },
  { id: "T-2050", type: "金额不符", title: "办公用品采购", desc: "识别金额与采购单相差 ¥500", time: "停留 2 小时", risk: "medium", submitter: "Tony", status: "pending" },
]

const initialHistoryTasks = [
  { id: "T-1902", type: "连号发票", title: "市场部打车票", desc: "连号发票疑似拆分报销", time: "2026-06-07 14:30", risk: "medium", submitter: "Alex", status: "approved", approvedBy: "Tony", action: "强行通过", reason: "已与相关人员确认，因同行程开具" },
  { id: "T-1855", type: "抬头错误", title: "采购部设备款", desc: "公司名称少了一个字", time: "2026-06-06 10:15", risk: "low", submitter: "Li Ming", status: "rejected", approvedBy: "Tony", action: "驳回重填", reason: "抬头错误必须重开" },
]

export default function ReviewPage() {
  const [activeTab, setActiveTab] = useState("pending")
  const [pendingTasks, setPendingTasks] = useState(initialPendingTasks)
  const [historyTasks, setHistoryTasks] = useState(initialHistoryTasks)
  const [selectedTaskId, setSelectedTaskId] = useState(initialPendingTasks[0]?.id)
  
  // Dialog state
  const [isForceApproveOpen, setIsForceApproveOpen] = useState(false)
  const [forceReason, setForceReason] = useState("")
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const handleTabChange = (val: string) => {
    setActiveTab(val)
    if (val === "pending" && pendingTasks.length > 0) {
      setSelectedTaskId(pendingTasks[0].id)
    } else if (val === "history" && historyTasks.length > 0) {
      setSelectedTaskId(historyTasks[0].id)
    } else {
      setSelectedTaskId("")
    }
  }

  const selectedTask = activeTab === "pending" 
    ? pendingTasks.find(t => t.id === selectedTaskId) 
    : historyTasks.find(t => t.id === selectedTaskId)

  const handleForceApprove = () => {
    if (!selectedTask) return

    // Move to history
    const approvedTask = {
      ...selectedTask,
      time: new Date().toLocaleString(),
      status: "approved",
      approvedBy: "Tony (当前登录)",
      action: "忽略警告，强行通过",
      reason: forceReason || "特批报销"
    }
    
    setHistoryTasks([approvedTask, ...historyTasks])
    const newPending = pendingTasks.filter(t => t.id !== selectedTaskId)
    setPendingTasks(newPending)
    
    setIsForceApproveOpen(false)
    toast.success(`任务 ${selectedTask.id} 已强行通过`, { position: "top-center" })

    // Auto load next
    if (newPending.length > 0) {
      setSelectedTaskId(newPending[0].id)
    } else {
      setSelectedTaskId("")
    }
  }

  const handleReject = () => {
    if (!selectedTask) return
    const rejectedTask = {
      ...selectedTask,
      time: new Date().toLocaleString(),
      status: "rejected",
      approvedBy: "Tony (当前登录)",
      action: "驳回重填",
      reason: "人工驳回"
    }
    setHistoryTasks([rejectedTask, ...historyTasks])
    const newPending = pendingTasks.filter(t => t.id !== selectedTaskId)
    setPendingTasks(newPending)
    toast("任务已驳回", { position: "top-center" })
    if (newPending.length > 0) setSelectedTaskId(newPending[0].id)
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-xl border overflow-hidden shadow-sm">
      {/* Left List Panel */}
      <div className="w-[340px] border-r flex flex-col bg-gray-50/50 shrink-0">
        <div className="p-4 border-b bg-white space-y-4">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2 p-1 bg-gray-100">
              <TabsTrigger value="pending" className="relative data-[state=active]:bg-white data-[state=active]:shadow-sm">
                待处理异常
                {pendingTasks.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {pendingTasks.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                复核历史记录
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
              <Input placeholder="搜索异常类型/编号" className="pl-9 h-9 text-sm bg-gray-50" />
            </div>
            <Button variant="outline" size="icon" className="h-9 w-9 bg-gray-50">
              <Filter className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-3 space-y-2">
          {(activeTab === "pending" ? pendingTasks : historyTasks).map((task) => (
            <div 
              key={task.id}
              onClick={() => setSelectedTaskId(task.id)}
              className={`p-3.5 rounded-xl cursor-pointer transition-all border shadow-sm ${
                selectedTaskId === task.id 
                  ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20' 
                  : 'bg-white border-gray-100 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <Badge variant="outline" className={`text-xs px-2 py-0 h-5 border-none ${
                  task.status === "approved" ? "bg-green-100 text-green-700" :
                  task.status === "rejected" ? "bg-gray-100 text-gray-600" :
                  task.risk === 'high' ? 'text-red-700 bg-red-50' :
                  task.risk === 'medium' ? 'text-amber-700 bg-amber-50' :
                  'text-blue-700 bg-blue-50'
                }`}>
                  {task.status === "approved" ? "🟢 已强通" : task.status === "rejected" ? "⚪ 已驳回" : task.risk === 'high' ? '🔴 高危' : '🟠 中危'} - {task.type}
                </Badge>
                <span className="text-[11px] text-gray-400">{task.time}</span>
              </div>
              <h4 className="font-bold text-sm text-gray-900 mb-1">{task.title} <span className="text-gray-400 font-normal ml-1">({task.id})</span></h4>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-500 truncate pr-2">{task.desc}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <Avatar className="h-4 w-4">
                    <AvatarFallback className="bg-primary/10 text-primary text-[8px]">{task.submitter.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-gray-500">{task.submitter}</span>
                </div>
              </div>
            </div>
          ))}
          {(activeTab === "pending" ? pendingTasks : historyTasks).length === 0 && (
            <div className="text-center py-10 text-gray-400 text-sm">暂无数据</div>
          )}
        </div>
      </div>

      {/* Right Detail Panel */}
      <div className="flex-1 flex flex-col bg-[#F7F9FA] relative">
        {selectedTask ? (
          <div className="flex-1 overflow-y-auto pb-24">
            {/* Header & Banner */}
            <div className="bg-white px-8 py-6 border-b">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                {activeTab === "pending" ? "异常发票人工判定" : "复核留痕档案"}
              </h1>
              
              {activeTab === "pending" ? (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex gap-3 items-start shadow-sm">
                  <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-bold text-orange-800 text-sm">⚠️ AI 提示：该发票识别金额与系统中原采购订单金额相差 ¥500.00</h3>
                    <p className="text-orange-700/80 text-xs mt-1">系统采购单金额为 ¥1,000.00，发票票面金额为 ¥1,500.00，存在超额报销风险，请人工核实差异。</p>
                  </div>
                </div>
              ) : (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3 items-start shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-bold text-green-800 text-sm">✅ 审核已完成</h3>
                    <p className="text-green-700/80 text-xs mt-1">该异常已于 {selectedTask.time} 被 {selectedTask.approvedBy} [{selectedTask.action}]。原因：{selectedTask.reason}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Split Content Area */}
            <div className="p-8 grid grid-cols-2 gap-8 items-start">
              
              {/* Left Half: Invoice Image */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-gray-700 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> 证据原件
                </h3>
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-2 group relative h-[500px] flex items-center justify-center overflow-hidden">
                  <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="secondary" size="icon" className="h-8 w-8 shadow-sm"><ZoomIn className="h-4 w-4 text-gray-600" /></Button>
                    <Button variant="secondary" size="icon" className="h-8 w-8 shadow-sm"><RotateCw className="h-4 w-4 text-gray-600" /></Button>
                    <Button variant="secondary" size="icon" className="h-8 w-8 shadow-sm"><Maximize className="h-4 w-4 text-gray-600" /></Button>
                  </div>
                  {/* Mock Invoice Image */}
                  <div className="w-[85%] h-[90%] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 overflow-hidden">
                    {selectedTask?.id === 'T-2041' ? (
                      <img 
                        src="/T-2041.png" 
                        alt="证据原件" 
                        className="w-full h-full object-contain bg-white cursor-pointer hover:scale-[1.02] transition-transform duration-200" 
                        onClick={() => setIsPreviewOpen(true)}
                      />
                    ) : (
                      <>
                        <FileText className="h-16 w-16 mb-4 text-gray-300" />
                        <span>发票原图展示区</span>
                        <span className="text-xs mt-2">支持鼠标悬浮放大、拖拽平移</span>
                      </>
                    )}
                  </div>
                  
                  {/* Image Preview Dialog */}
                  <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogContent className="max-w-[90vw] bg-transparent border-none shadow-none p-0 flex justify-center items-center">
                      <img 
                        src="/T-2041.png" 
                        alt="证据原件放大图" 
                        className="max-w-full max-h-[95vh] object-contain rounded-lg bg-white p-2 shadow-2xl" 
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Right Half: Data Diff & Audit */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-gray-700 flex items-center gap-2">
                    <Search className="h-4 w-4" /> 数据对比与判定区
                  </h3>
                  <Card className="shadow-sm border-gray-200">
                    <CardContent className="p-0">
                      <div className="divide-y text-sm">
                        <div className="flex items-center p-4">
                          <span className="text-gray-500 w-24 shrink-0">订单金额</span>
                          <span className="font-medium px-2 py-1 bg-gray-100 rounded text-gray-700">¥ 1,000.00 (系统预设值)</span>
                        </div>
                        <div className={`flex items-center p-4 ${activeTab === 'pending' ? 'bg-red-50/50' : ''}`}>
                          <span className="text-gray-500 w-24 shrink-0">发票金额</span>
                          <div className="flex-1 flex items-center gap-2">
                            {activeTab === "pending" ? (
                              <>
                                <Input defaultValue="¥ 1,500.00" className="w-32 h-8 font-bold text-red-600 border-red-200 bg-white" />
                                <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200 text-[10px]">AI识别异常</Badge>
                              </>
                            ) : (
                              <span className="font-bold px-2 py-1 bg-white border rounded text-gray-900">¥ 1,500.00</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center p-4">
                          <span className="text-gray-500 w-24 shrink-0">供应商</span>
                          <span className="font-medium text-gray-900">北京某某科技有限公司</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {activeTab === "pending" ? (
                  <div className="space-y-3">
                    <h3 className="font-bold text-sm text-gray-700">AI 证据链参考</h3>
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm text-sm text-gray-600 leading-relaxed">
                      AI 调取了系统采购单 (PO-2026-03-01)，单据显示约定金额为 ¥1000.00。但当前发票 (88992211) 票面识别金额为 ¥1500.00。未发现任何补充协议或运费说明附件。
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h3 className="font-bold text-sm text-gray-700 flex items-center gap-2">
                      <History className="h-4 w-4" /> 审计追踪 (Audit Trail)
                    </h3>
                    <div className="relative border-l-2 border-gray-200 ml-3 pl-4 space-y-6 py-2">
                      <div className="relative">
                        <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-red-400 ring-4 ring-white"></div>
                        <p className="text-xs text-gray-400 mb-1">10:00</p>
                        <p className="text-sm text-gray-700 font-medium">AI 检测到金额异常，阻断自动化流程。</p>
                      </div>
                      <div className="relative">
                        <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-blue-400 ring-4 ring-white"></div>
                        <p className="text-xs text-gray-400 mb-1">14:30</p>
                        <p className="text-sm text-gray-700 font-medium">{selectedTask.approvedBy} 发起人工干预。</p>
                      </div>
                      <div className="relative">
                        <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-green-500 ring-4 ring-white"></div>
                        <p className="text-xs text-gray-400 mb-1">14:31</p>
                        <div className="bg-white p-3 rounded-lg border shadow-sm mt-2">
                          <p className="text-sm font-bold text-gray-900 mb-1">执行动作：{selectedTask.action}</p>
                          <p className="text-sm text-gray-600">复核留言："{selectedTask.reason}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            请在左侧选择要查看的任务
          </div>
        )}

        {/* Bottom Action Bar */}
        {selectedTask && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-white/90 backdrop-blur-md shadow-[0_-10px_30px_rgba(0,0,0,0.05)] flex items-center justify-between">
            {activeTab === "pending" ? (
              <>
                <div className="text-sm font-medium text-gray-700 ml-4 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-orange-500" /> 请核实差异，并作出最终判定。
                </div>
                <div className="flex gap-3">
                  <Button variant="ghost" className="text-gray-600 hover:bg-gray-100" onClick={handleReject}>
                    驳回重填
                  </Button>
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary/5">
                    修改并通过
                  </Button>
                  <Dialog open={isForceApproveOpen} onOpenChange={setIsForceApproveOpen}>
                    <Button 
                      variant="ghost" 
                      className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 font-bold"
                      onClick={() => setIsForceApproveOpen(true)}
                    >
                      忽略警告，强行通过
                    </Button>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                          <AlertTriangle className="h-5 w-5" /> 确认强行通过该异常？
                        </DialogTitle>
                        <DialogDescription className="pt-2">
                          强行通过高危异常将会被记录在审计日志中，请务必确认操作并填写原因。
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">强行通过原因 (必填)</label>
                          <Select onValueChange={setForceReason} defaultValue="线下已核实差异">
                            <SelectTrigger>
                              <SelectValue placeholder="选择预设原因" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="线下已核实差异">线下已核实差异</SelectItem>
                              <SelectItem value="特批报销">特批报销</SelectItem>
                              <SelectItem value="系统误判">系统误判 (忽略AI警告)</SelectItem>
                              <SelectItem value="其他">其他原因</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {forceReason === "其他" && (
                          <Input placeholder="请输入详细说明..." className="mt-2" onChange={(e) => setForceReason(e.target.value)} />
                        )}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsForceApproveOpen(false)}>取消</Button>
                        <Button className="bg-orange-500 hover:bg-orange-600 text-white" onClick={handleForceApprove}>确认执行</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </>
            ) : (
              <>
                <div className="text-sm text-gray-500 ml-4">
                  该任务已于 {selectedTask.time} 处理完毕，当前为只读状态。
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" className="text-gray-600">
                    <Download className="mr-2 h-4 w-4" /> 导出当前报告
                  </Button>
                  <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    <RotateCcw className="mr-2 h-4 w-4" /> 撤销复核
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
