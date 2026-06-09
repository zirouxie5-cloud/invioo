"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, PauseCircle, PlayCircle, Download, MoreHorizontal, CheckCircle2, AlertTriangle, Clock, Activity, FileText, ChevronRight, XCircle, Search, ShieldCheck, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

export default function TaskDetailPage() {
  const params = useParams()
  const taskId = params.id as string
  const [activeTab, setActiveTab] = useState("workflow")
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const [taskData, setTaskData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/v1/tasks/${taskId}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setTaskData(json.data)
        }
      })
      .finally(() => setLoading(false))
  }, [taskId])

  const steps = taskData?.status === 'error' ? [
    { id: "collect", name: "收票", status: "completed", time: "09:30:12", duration: "1.2s" },
    { id: "ocr", name: "OCR识别", status: "completed", time: "09:30:15", duration: "3.5s" },
    { id: "verify", name: "税局验真", status: "error", time: "09:30:20", duration: "5.1s", error: "网络超时或查无此票" },
    { id: "duplicate", name: "重复检测", status: "pending", time: "-", duration: "-" },
  ] : taskData?.status === 'review' ? [
    { id: "collect", name: "收票", status: "completed", time: "09:30:12", duration: "1.2s" },
    { id: "ocr", name: "OCR识别", status: "completed", time: "09:30:15", duration: "3.5s" },
    { id: "verify", name: "税局验真", status: "completed", time: "09:30:20", duration: "1.1s" },
    { id: "classify", name: "智能分类", status: "error", time: "09:30:22", duration: "4.2s", error: "置信度过低，需人工确认" },
  ] : taskData?.status === 'running' ? [
    { id: "collect", name: "收票", status: "completed", time: "09:30:12", duration: "1.2s" },
    { id: "ocr", name: "OCR识别", status: "completed", time: "09:30:15", duration: "3.5s" },
    { id: "verify", name: "税局验真", status: "completed", time: "09:30:20", duration: "1.1s" },
    { id: "classify", name: "智能分类", status: "pending", time: "-", duration: "-" },
    { id: "voucher", name: "生成凭证", status: "pending", time: "-", duration: "-" },
  ] : [
    { id: "collect", name: "收票", status: "completed", time: "09:30:12", duration: "1.2s" },
    { id: "ocr", name: "OCR识别", status: "completed", time: "09:30:15", duration: "3.5s" },
    { id: "verify", name: "税局验真", status: "completed", time: "09:30:20", duration: "1.1s" },
    { id: "classify", name: "智能分类", status: "completed", time: "09:30:22", duration: "2.1s" },
    { id: "voucher", name: "生成凭证", status: "completed", time: "09:30:24", duration: "0.8s" },
  ]

  return (
    <div className="flex flex-col h-full gap-6 pb-12">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-2">
          <Link href="/tasks" className="text-sm text-gray-500 hover:text-gray-900 flex items-center mb-2">
            <ArrowLeft className="mr-1 h-4 w-4" /> 返回任务列表
          </Link>
          <div className="flex items-center gap-3">
            {loading ? (
              <div className="h-8 w-48 bg-gray-200 animate-pulse rounded"></div>
            ) : (
              <>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">{taskData?.name || taskId}</h1>
                {taskData?.status === 'error' ? (
                  <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-100">失败</Badge>
                ) : taskData?.status === 'review' ? (
                  <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-200">待人工复核</Badge>
                ) : taskData?.status === 'running' ? (
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">执行中</Badge>
                ) : (
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">执行成功</Badge>
                )}
              </>
            )}
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500 mt-1">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-gray-700">任务 ID:</span> {taskId}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-gray-700">使用技能:</span> 发票报销标准版 v2.0
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-gray-700">负责人:</span> Tony Wang
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-gray-700">创建时间:</span> 2026-06-08 09:30
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="text-gray-600">
            <PauseCircle className="mr-2 h-4 w-4" /> 暂停
          </Button>
          <Button variant="outline" className="text-gray-600">
            <PlayCircle className="mr-2 h-4 w-4" /> 重新执行
          </Button>
          <Button variant="outline" className="text-gray-600">
            <Download className="mr-2 h-4 w-4" /> 导出结果
          </Button>
          <Button variant="outline" size="icon" className="text-gray-600">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 space-x-6">
          <TabsTrigger 
            value="estimate" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary"
          >
            任务预估
          </TabsTrigger>
          <TabsTrigger 
            value="workflow" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary flex gap-2 items-center"
          >
            执行流程
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-600">1</span>
          </TabsTrigger>
          <TabsTrigger 
            value="explain" 
            className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary"
          >
            决策解释
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Task Estimator */}
        <TabsContent value="estimate" className="mt-6 space-y-6 animate-in fade-in-50">
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between"><h3 className="text-sm font-medium text-gray-500">预计成功率</h3><Activity className="h-4 w-4 text-primary" /></div>
                <div className="mt-4 text-3xl font-bold text-gray-900">99.9%</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between"><h3 className="text-sm font-medium text-gray-500">预计耗时</h3><Clock className="h-4 w-4 text-blue-500" /></div>
                <div className="mt-4 text-3xl font-bold text-gray-900">1.2<span className="text-lg font-normal text-gray-500 ml-1">秒</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between"><h3 className="text-sm font-medium text-gray-500">预计成本</h3><Zap className="h-4 w-4 text-orange-500" /></div>
                <div className="mt-4 text-3xl font-bold text-gray-900">{taskData?.estimated_tokens || 12}<span className="text-lg font-normal text-gray-500 ml-1">Tokens</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between"><h3 className="text-sm font-medium text-gray-500">预计节省</h3><ShieldCheck className="h-4 w-4 text-green-500" /></div>
                <div className="mt-4 text-3xl font-bold text-gray-900">{taskData?.saved_minutes || 45}<span className="text-lg font-normal text-gray-500 ml-1">分钟 (人工)</span></div>
              </CardContent>
            </Card>
          </div>
          
          <Card className="border-green-200">
            <CardHeader className="bg-green-50/50 border-b border-green-100 pb-4">
              <CardTitle className="text-lg flex items-center text-green-700">
                <ShieldCheck className="mr-2 h-5 w-5" /> 风险评估报告
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-24 text-sm font-medium text-gray-500">风险等级</div>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">低风险</Badge>
                </div>
                <div className="flex gap-4">
                  <div className="w-24 text-sm font-medium text-gray-500 pt-1">AI 建议</div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border">
                      <Zap className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">建议连接实时税局API接口</p>
                        <p className="text-sm text-gray-500 mt-1">{taskData?.status === 'error' ? '当前使用离线数据库验真，连接实时API可将准确率提升至 99.9%' : '模型决策稳定，建议开启全自动归档流。'}</p>
                        <Button variant="link" className="p-0 h-auto mt-2 text-primary">前往配置网络连接 <ChevronRight className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Workflow */}
        <TabsContent value="workflow" className="mt-6 animate-in fade-in-50">
          <Card>
            <CardContent className="p-0 flex h-[600px]">
              {/* Timeline Left Panel */}
              <div className="w-1/3 border-r p-6 overflow-y-auto bg-gray-50/30">
                <h3 className="font-medium text-lg mb-6">执行时间轴</h3>
                <div className="space-y-0 relative before:absolute before:inset-0 before:ml-[19px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                  {steps.map((step, idx) => (
                    <div 
                      key={step.id} 
                      className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group cursor-pointer ${selectedStep === step.id ? 'opacity-100' : 'opacity-70 hover:opacity-100'} transition-opacity mb-8`}
                      onClick={() => setSelectedStep(step.id)}
                    >
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${
                        step.status === 'completed' ? 'bg-primary text-white' : 
                        step.status === 'error' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {step.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : 
                         step.status === 'error' ? <AlertTriangle className="h-5 w-5" /> : 
                         <Clock className="h-5 w-5" />}
                      </div>
                      <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border shadow-sm ${
                        selectedStep === step.id ? 'ring-2 ring-primary border-transparent bg-white' : 
                        step.status === 'error' ? 'border-red-200 bg-red-50' : 'bg-white'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-bold ${step.status === 'error' ? 'text-red-700' : 'text-gray-900'}`}>{step.name}</span>
                          <span className="text-xs text-gray-500">{step.time}</span>
                        </div>
                        <div className="text-xs text-gray-500 flex justify-between items-center">
                          <span>耗时: {step.duration}</span>
                          {step.status === 'error' && <span className="text-red-600 font-medium">{step.error}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Step Detail Right Panel */}
              <div className="w-2/3 p-8 flex flex-col items-center justify-center bg-white relative">
                {selectedStep ? (
                  <div className="w-full max-w-lg space-y-6 animate-in slide-in-from-right-8">
                    <div className="flex items-center gap-3 border-b pb-4">
                      <div className={`p-3 rounded-xl ${selectedStep === 'verify' ? 'bg-red-100 text-red-600' : 'bg-primary/10 text-primary'}`}>
                        {selectedStep === 'verify' ? <AlertTriangle className="h-6 w-6" /> : <Activity className="h-6 w-6" />}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{steps.find(s => s.id === selectedStep)?.name}</h2>
                        <p className="text-sm text-gray-500">执行节点详情与日志</p>
                      </div>
                    </div>
                    
                    {selectedStep === 'verify' && taskData?.status === 'error' ? (
                      <div className="space-y-4">
                        <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                          <h4 className="text-red-800 font-medium flex items-center"><XCircle className="h-4 w-4 mr-2" /> 税局接口网络超时</h4>
                          <p className="text-sm text-red-600 mt-2">发票代码 {taskData?.invoice_data?.code || "011002200311"} 查验时发生异常。</p>
                        </div>
                        <div className="flex gap-3">
                          <Button className="flex-1" onClick={() => setActiveTab('explain')}>
                            <Search className="mr-2 h-4 w-4" /> 查看AI决策依据
                          </Button>
                          <Button variant="outline" className="flex-1">人工介入处理</Button>
                        </div>
                      </div>
                    ) : selectedStep === 'classify' && taskData?.status === 'review' ? (
                      <div className="space-y-4">
                        <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
                          <h4 className="text-orange-800 font-medium flex items-center"><AlertTriangle className="h-4 w-4 mr-2" /> 模型分类置信度偏低</h4>
                          <p className="text-sm text-orange-600 mt-2">当前对费用类别的预测低于 95% 阈值，为了财务安全，已将其拦截入待复核队列。</p>
                        </div>
                        <div className="flex gap-3">
                          <Button className="flex-1" onClick={() => setActiveTab('explain')}>
                            <Search className="mr-2 h-4 w-4" /> 查看证据链
                          </Button>
                          <Button variant="outline" className="flex-1 text-orange-600 border-orange-200 hover:bg-orange-50">立即人工复核</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-gray-50 border rounded-lg p-4 font-mono text-sm text-gray-600">
                          <div>[INFO] 开始执行 {selectedStep} 节点...</div>
                          <div>[INFO] 调用模型: GPT-4o-vision</div>
                          <div>[INFO] 提取关键字段完成.</div>
                          <div className="text-green-600">[SUCCESS] 节点执行成功，耗时 {steps.find(s => s.id === selectedStep)?.duration}</div>
                        </div>
                        <Button variant="outline" className="w-full">
                          查看完整日志
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-400">
                    <Activity className="h-16 w-16 mx-auto mb-4 opacity-20" />
                    <p>点击左侧流程节点查看详细执行情况</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Explain Center */}
        <TabsContent value="explain" className="mt-6 animate-in fade-in-50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[700px]">
            {/* Left: Original Invoice */}
            <Card className="flex flex-col">
              <CardHeader className="border-b bg-gray-50/50 py-4">
                <CardTitle className="text-base flex justify-between items-center">
                  <span>原始发票图</span>
                  <Badge variant="outline">共 3 张</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex-1 bg-gray-100 relative flex items-center justify-center overflow-hidden">
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur rounded shadow text-xs p-1 px-2 font-medium z-10">缩放: 100%</div>
                <div className="w-[90%] h-[90%] bg-white shadow-lg border rounded flex items-center justify-center overflow-hidden relative">
                  {taskId === 'T-1004' ? (
                    <img 
                      src={`/${taskId}.png`} 
                      alt="原始发票图" 
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                      <FileText className="h-12 w-12 mb-2 opacity-50" />
                      发票图像渲染区 (暂无图片)
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

                {/* Middle: OCR & Extraction Result */}
            <Card className="flex flex-col">
              <CardHeader className="border-b bg-gray-50/50 py-4">
                <CardTitle className="text-base flex justify-between items-center">
                  <span>AI 提取结果</span>
                  <Badge className="bg-primary">置信度: 99.9%</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex-1 overflow-auto">
                <div className="divide-y">
                  {[
                    { label: "发票类型", value: taskData?.invoice_data?.type || "增值税电子普通发票", status: "success" },
                    { label: "发票代码", value: taskData?.invoice_data?.code || "011002200311", status: "success" },
                    { label: "发票号码", value: taskData?.invoice_data?.no || "88992211", status: "success" },
                    { label: "开票日期", value: taskData?.invoice_data?.date || "2026年02月15日", status: "success" },
                    { label: "购买方名称", value: taskData?.invoice_data?.purchaser || "北京字节跳动科技有限公司", status: "success" },
                    { label: "金额 (不含税)", value: "¥ " + (taskData?.invoice_data?.amount || "1,500.00"), status: "success" },
                    { label: "AI 费用分类", value: taskData?.invoice_data?.category || "差旅费 - 交通", status: "success", highlight: true },
                  ].map((item, i) => (
                    <div key={i} className={`p-4 flex flex-col gap-1 hover:bg-gray-50 transition-colors ${item.status === 'error' ? 'bg-red-50 hover:bg-red-50' : ''}`}>
                      <div className="text-xs text-gray-500 font-medium">{item.label}</div>
                      <div className="flex items-center justify-between">
                        <div className={`font-mono font-medium ${item.status === 'error' ? 'text-red-600' : 'text-gray-900'} ${item.highlight ? 'bg-primary/10 text-primary px-2 py-0.5 rounded' : ''}`}>
                          {item.value}
                        </div>
                        {item.status === 'error' ? <AlertTriangle className="h-4 w-4 text-red-500" /> : <CheckCircle2 className="h-4 w-4 text-green-500 opacity-50" />}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Right: Evidence Chain */}
            <Card className="flex flex-col border-primary/20 ring-1 ring-primary/10">
              <CardHeader className="border-b bg-primary/5 py-4">
                <CardTitle className="text-base flex items-center text-primary">
                  <ShieldCheck className="mr-2 h-5 w-5" /> 决策证据链
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex-1 overflow-auto space-y-6">
                
                {/* Evidence 1: Verification */}
                {taskData?.status === 'error' ? (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center">
                      <span className="w-5 h-5 rounded bg-red-100 text-red-600 flex items-center justify-center text-xs mr-2">1</span>
                      税局验真失败 / 超时
                    </h4>
                    <div className="ml-7 p-3 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800 space-y-2">
                      <p><strong>证据：</strong>请求国税总局 API 校验发票代码 [{taskData?.invoice_data?.code}] 返回代码 404。</p>
                      <p><strong>判定：</strong>无法确认发票真伪，已触发异常流阻断后续归档操作。</p>
                    </div>
                  </div>
                ) : taskData?.status === 'review' ? (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center">
                      <span className="w-5 h-5 rounded bg-orange-100 text-orange-600 flex items-center justify-center text-xs mr-2">1</span>
                      大模型分类置信度不足
                    </h4>
                    <div className="ml-7 p-3 rounded-lg border border-orange-200 bg-orange-50 text-sm text-orange-800 space-y-2">
                      <p><strong>证据：</strong>大模型给出的发票分类预测为 [{taskData?.invoice_data?.category}]，但由于摘要缺乏明确商业上下文，置信度仅为 61%。</p>
                      <p><strong>判定：</strong>不满足企业设定的 95% 自动化放行阈值，转入人工复核阶段。</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold text-gray-900 flex items-center">
                      <span className="w-5 h-5 rounded bg-primary/20 text-primary flex items-center justify-center text-xs mr-2">1</span>
                      合规性校验通过
                    </h4>
                    <div className="ml-7 p-3 rounded-lg border border-green-200 bg-green-50 text-sm text-green-800 space-y-2">
                      <p><strong>证据：</strong>离线规则大模型成功校验发票代码 [{taskData?.invoice_data?.code}] 与发票号码规则。</p>
                      <p><strong>判定：</strong>发票代码规范，合规性无异常。</p>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Evidence 2: Classification */}
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-gray-900 flex items-center">
                    <span className="w-5 h-5 rounded bg-primary/20 text-primary flex items-center justify-center text-xs mr-2">2</span>
                    分类为「差旅费」的依据
                  </h4>
                  <div className="ml-7 space-y-3 text-sm text-gray-700">
                    <div className="p-3 rounded-lg border bg-gray-50">
                      <strong>企业规则匹配：</strong>
                      <p className="mt-1 text-gray-500">规则库第 #42 条："销售方名称包含 '铁路' 或 '航空' 时，分类为 差旅费-交通"。</p>
                      <Badge variant="outline" className="mt-2 bg-white">规则: Travel_01</Badge>
                    </div>
                    <div className="p-3 rounded-lg border bg-gray-50">
                      <strong>大模型语义推理：</strong>
                      <p className="mt-1 text-gray-500">摘要中提取到关键词，符合 [{taskData?.invoice_data?.category || "差旅费 - 交通"}] 的报销上下文场景。</p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-3 pt-6">
                  <Button className="w-full bg-primary hover:bg-primary/90 text-white shadow-md">
                    我不同意，发起人工复核
                  </Button>
                  <Button variant="outline" className="w-full">
                    修改判断规则 (Skill Studio)
                  </Button>
                </div>

              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
