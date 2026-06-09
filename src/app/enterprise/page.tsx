"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { 
  BookOpen, DollarSign, Shield, Activity, Search, Edit, Eye, 
  TrendingUp, TrendingDown, Download, Lock, CheckSquare, Square,
  AlertTriangle, Copy, FileIcon, Layers, Calendar, Plus, Trash2,
  Sparkles, Zap, BookmarkMinus, ChevronDown, Paperclip, RefreshCw, Play, ArrowRight, Bot, CheckCircle, Check,
  UploadCloud, Terminal, Clock, Settings, Code, CheckCircle2, ChevronRight, Share2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from "@/components/ui/drawer"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"

const lineData = [
  { name: '1日', value: 400 },
  { name: '5日', value: 300 },
  { name: '10日', value: 550 },
  { name: '15日', value: 450 },
  { name: '20日', value: 700 },
  { name: '25日', value: 650 },
  { name: '30日', value: 800 },
]

const pieData = [
  { name: '财务部', value: 400 },
  { name: '研发部', value: 300 },
  { name: '市场部', value: 300 },
  { name: '人事部', value: 200 },
]
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']

export default function EnterpriseConsole() {
  const [activeTab, setActiveTab] = useState("skills")
  const [selectedAuditLog, setSelectedAuditLog] = useState<any>(null)
  
  // Global Toast
  const [globalToast, setGlobalToast] = useState<string | null>(null)

  // Dashboard State
  const [selectedMySkill, setSelectedMySkill] = useState<any>(null)
  const [dashboardTab, setDashboardTab] = useState('test')
  const [isTesting, setIsTesting] = useState(false)
  const [testStep, setTestStep] = useState(0)
  const [testResult, setTestResult] = useState<any>(null)

  // AI Copilot States
  const [copilotState, setCopilotState] = useState<'initial' | 'loading' | 'preview'>('initial')
  const [loadingStep, setLoadingStep] = useState(0)
  const [userIntent, setUserIntent] = useState("")
  const [generatedData, setGeneratedData] = useState<any>(null)

  // Interactions State
  const [isCopied, setIsCopied] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  // My Skills State
  const [mySkills, setMySkills] = useState([
    { id: "M-1", name: "差旅明细合规校验", initial: "差", calls: "1,208", recent: "+45", time: "2天前", isNew: false, highlight: false },
    { id: "M-2", name: "合同关键条款抽取", initial: "合", calls: "856", recent: "+12", time: "3天前", isNew: false, highlight: false },
    { id: "M-3", name: "发票抬头智能纠错", initial: "发", calls: "3,402", recent: "+120", time: "1周前", isNew: false, highlight: false },
  ])

  const handleCopy = () => {
    if (generatedData?.generated_prompt) {
      navigator.clipboard.writeText(generatedData.generated_prompt)
    }
    setIsCopied(true)
    setGlobalToast("✅ 底层逻辑提示词已复制到剪贴板")
    setTimeout(() => {
      setIsCopied(false)
      setGlobalToast(null)
    }, 2000)
  }

  const handleSaveSkill = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setIsSaved(true)
      setTimeout(() => {
        setIsSaved(false)
        setCopilotState('initial')
        setUserIntent("")
        
        const skillName = generatedData?.skill_meta?.suggested_name || "滴滴打车与出差申请时间核对"
        const skillIcon = generatedData?.skill_meta?.suggested_icon || "🚗"
        
        setGlobalToast(`🎉 新技能 [${skillName}] 已成功添加到您的专属库`)
        setTimeout(() => setGlobalToast(null), 3000)
        
        setMySkills(prev => [
          {
            id: `M-new-${Date.now()}`,
            name: skillName,
            initial: skillIcon,
            calls: "0",
            recent: "+0",
            time: "刚刚",
            isNew: true,
            highlight: true
          },
          ...prev
        ])
        
        // Remove highlight after 1.5s
        setTimeout(() => {
          setMySkills(prev => prev.map((s, idx) => idx === 0 ? { ...s, highlight: false } : s))
        }, 1500)
        
      }, 500)
    }, 500)
  }

  const handleSkillClick = (skill: any) => {
    setMySkills(prev => prev.map(s => s.id === skill.id ? { ...s, isNew: false } : s))
    setSelectedMySkill(skill)
    setDashboardTab('test')
    setIsTesting(false)
    setTestResult(null)
  }

  const handleRunTest = () => {
    setIsTesting(true)
    setTestStep(0)
    setTestResult(null)
    
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setTestStep(step)
      if (step >= 3) {
        clearInterval(interval)
        setTimeout(() => {
          setTestResult({
            invoiceTime: "2026-05-12 14:30",
            oaTime: "2026-05-15 至 2026-05-18",
            decision: "拦截阻断",
            reason: "报销凭证时间（05-12）早于出差获批起始时间（05-15），不符合报销规范。"
          })
        }, 500)
      }
    }, 1000)
  }

  const handleGenerateSkill = async () => {
    if (!userIntent.trim()) return;
    setCopilotState('loading')
    setLoadingStep(0)
    
    // Simulate generation progress visually
    const interval = setInterval(() => {
      setLoadingStep(prev => prev >= 3 ? 3 : prev + 1)
    }, 1200)

    try {
      const response = await fetch('/api/generate-skill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_intent: userIntent, user_role: "财务主管" })
      })
      const data = await response.json()
      if (response.ok) {
        setGeneratedData(data)
      } else {
        console.error("Generate error:", data.error)
      }
    } catch (e) {
      console.error(e)
    } finally {
      clearInterval(interval)
      setLoadingStep(3)
      setTimeout(() => setCopilotState('preview'), 500)
    }
  }

  return (
    <div className="flex flex-col h-full gap-6 relative">
      {/* Global Toast */}
      {globalToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 fade-in duration-300">
          <div className="bg-white/90 backdrop-blur-md border border-green-200 text-green-800 px-6 py-3 rounded-full shadow-lg font-medium text-sm flex items-center gap-2">
            {globalToast}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">企业后台</h1>
          <div className="text-sm text-gray-500 mt-1">
            {selectedMySkill ? (
              <div className="flex items-center gap-1.5 text-gray-500">
                <span onClick={() => setSelectedMySkill(null)} className="hover:text-primary cursor-pointer transition-colors">知识库</span>
                <ChevronRight className="w-3 h-3" />
                <span onClick={() => setSelectedMySkill(null)} className="hover:text-primary cursor-pointer transition-colors">我的技能</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-gray-900 font-medium">{selectedMySkill.name}</span>
              </div>
            ) : (
              "管理企业AI资源、成本、权限与审计"
            )}
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 space-x-6 mb-6">
          <TabsTrigger value="skills" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> 技能知识库
          </TabsTrigger>
          <TabsTrigger value="costs" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary flex items-center gap-2">
            <DollarSign className="h-4 w-4" /> 成本中心
          </TabsTrigger>
          <TabsTrigger value="permissions" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary flex items-center gap-2">
            <Shield className="h-4 w-4" /> 权限中心
          </TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 font-medium text-gray-500 data-[state=active]:text-primary flex items-center gap-2">
            <Activity className="h-4 w-4" /> 审计日志
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-auto pb-12">
          {/* Module 1: Skill Knowledge Base */}
          <TabsContent value="skills" className="space-y-6 m-0 animate-in fade-in-50">
            {/* Top AI Copilot Area */}
            <Card className={`border-[#45C9A8]/30 shadow-[0_0_15px_rgba(69,201,168,0.05)] bg-gradient-to-r from-[#45C9A8]/[0.02] to-transparent overflow-hidden transition-all duration-500 ${selectedMySkill ? 'hidden' : 'block'}`}>
              <CardContent className="p-0">
                {/* Initial Input State */}
                <div className={`p-6 transition-all duration-500 ${copilotState !== 'initial' ? 'pb-4' : ''}`}>
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-[#45C9A8]/10 text-[#45C9A8] rounded-xl shrink-0 mt-1">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">一句话构建专属 AI 技能</h3>
                        <p className="text-sm text-gray-500">描述业务规则，或直接上传企业制度文档，AI 将为您自动编排底层逻辑。</p>
                      </div>
                      
                      <div className="relative">
                        <textarea 
                          className="w-full bg-white border border-gray-200 rounded-lg p-4 pb-12 text-sm focus:outline-none focus:ring-1 focus:ring-[#45C9A8] focus:border-[#45C9A8] transition-shadow resize-none min-h-[120px]"
                          placeholder="例如：帮我检查滴滴打车发票的时间，是否和员工在出差系统里申请的时间段一致，如果不一致就拦截并提示异常..."
                          disabled={copilotState !== 'initial'}
                          value={userIntent}
                          onChange={(e) => setUserIntent(e.target.value)}
                        ></textarea>
                        
                        <div className="absolute left-3 bottom-3 text-gray-400 hover:text-gray-600 cursor-pointer p-1">
                          <Paperclip className="w-5 h-5" />
                        </div>
                        
                        <div className="absolute right-3 bottom-3 flex gap-2">
                          {copilotState === 'initial' && (
                            <>
                              <Button variant="outline" size="sm" className="bg-white text-gray-600 shadow-sm border-gray-200 hover:bg-gray-50">
                                <BookOpen className="w-4 h-4 mr-1.5" /> 指令模板库
                              </Button>
                              <Button onClick={handleGenerateSkill} size="sm" className="bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-sm border-none transition-colors group relative overflow-hidden">
                                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></span>
                                <Sparkles className="w-4 h-4 mr-1.5" /> 开始智能生成
                              </Button>
                            </>
                          )}
                          {copilotState === 'loading' && (
                            <Button disabled size="sm" className="bg-[#45C9A8]/70 text-white shadow-sm border-none">
                              <RefreshCw className="w-4 h-4 mr-1.5 animate-spin" /> 正在解析业务逻辑...
                            </Button>
                          )}
                          {copilotState === 'preview' && (
                            <Button disabled size="sm" className="bg-gray-100 text-green-600 shadow-sm border-none">
                              <CheckCircle className="w-4 h-4 mr-1.5" /> 解析完成
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Loading State Skeleton */}
                {copilotState === 'loading' && (
                  <div className="px-6 pb-6 pt-2 animate-in fade-in slide-in-from-top-4">
                    <div className="border-t border-gray-100 pt-6">
                      <div className="flex items-center gap-3 text-sm font-medium text-[#45C9A8] mb-4">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        {loadingStep === 0 && "正在提取核心判定变量..."}
                        {loadingStep === 1 && "正在匹配最优基础大模型..."}
                        {loadingStep === 2 && "正在撰写防幻觉 System Prompt..."}
                        {loadingStep === 3 && "正在编排底层执行工作流..."}
                      </div>
                      <div className="space-y-3 relative overflow-hidden">
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent z-10"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/4"></div>
                        <div className="h-20 bg-gray-100 rounded w-full"></div>
                        <div className="h-10 bg-gray-100 rounded w-3/4"></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Preview State Accordion */}
                {copilotState === 'preview' && (
                  <div className="px-6 pb-6 pt-2 animate-in fade-in slide-in-from-top-4">
                    <div className="border-t border-gray-100 pt-6 space-y-6">
                      
                      {/* Module 1: Basic Info */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gray-100 rounded-lg text-xl cursor-pointer hover:bg-gray-200 transition-colors">
                            {generatedData?.skill_meta?.suggested_icon || "🚗"}
                          </div>
                          <div>
                            <div className="text-sm text-gray-500 mb-0.5">AI 建议名称</div>
                            <div className="font-semibold text-gray-900">{generatedData?.skill_meta?.suggested_name || "生成中..."}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 mb-0.5">推荐模型</div>
                          <div className="flex items-center justify-end gap-1.5">
                            <Bot className="w-4 h-4 text-purple-600" />
                            <span className="font-semibold text-gray-900 text-sm">{generatedData?.skill_meta?.recommended_model || "DeepSeek-V4"}</span>
                          </div>
                          <div className="text-[10px] text-gray-400 mt-0.5 max-w-[200px]">基于API评估，该任务复杂度为: {generatedData?.skill_meta?.complexity_level || "medium"}</div>
                        </div>
                      </div>

                      {/* Module 2: Generated Prompt */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm font-medium text-gray-900">底层 Prompt</div>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" className="h-6 text-xs text-gray-500 hover:text-gray-900"><Edit className="w-3 h-3 mr-1"/> 优化改写</Button>
                            <Button variant="ghost" size="sm" className="h-6 text-xs text-gray-500 hover:text-gray-900" onClick={handleCopy}>
                              {isCopied ? <Check className="w-3 h-3 mr-1 text-green-500" /> : <Copy className="w-3 h-3 mr-1" />}
                              {isCopied ? <span className="text-green-600">已复制</span> : "复制"}
                            </Button>
                          </div>
                        </div>
                        <div className="bg-[#1e1e1e] rounded-lg p-4 font-mono text-xs leading-relaxed text-gray-300 overflow-x-auto shadow-inner border border-gray-800 whitespace-pre-wrap">
                          {generatedData?.generated_prompt || "正在生成提示词..."}
                        </div>
                      </div>

                      {/* Module 3: Variable Mapping */}
                      <div>
                        <div className="text-sm font-medium text-gray-900 mb-2">变量与接口映射</div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          {generatedData?.variables_extracted?.map((v: any, i: number) => (
                            <Badge key={i} variant="secondary" className="bg-gray-100 text-gray-700 hover:bg-gray-200 font-normal">
                              [{v.description}] <ArrowRight className="w-3 h-3 mx-1 text-gray-400 inline" /> <span className="text-blue-600 font-medium">{v.source_node}</span>
                            </Badge>
                          ))}
                          {!generatedData?.variables_extracted?.length && (
                            <span className="text-gray-400 text-xs">暂无外部变量接入需求</span>
                          )}
                        </div>
                      </div>

                      {/* Module 4: Mini Workflow */}
                      <div>
                        <div className="text-sm font-medium text-gray-900 mb-2">推荐工作流</div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50/50 p-3 rounded-lg border border-gray-100 overflow-x-auto">
                          {generatedData?.recommended_workflow?.map((step: any, i: number) => (
                            <div key={i} className="flex items-center shrink-0">
                              <div className={`px-2 py-1 border rounded shadow-sm flex items-center
                                ${step.node_type.includes('input') ? 'bg-white' : 
                                  step.node_type.includes('ocr') ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                  step.node_type.includes('api') || step.node_type.includes('oa') ? 'bg-green-50 text-green-700 border-green-100' :
                                  step.node_type.includes('llm') || step.node_type.includes('ai') ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                  step.node_type.includes('output') || step.node_type.includes('alert') ? 'bg-red-50 text-red-700 border-red-100' : 
                                  'bg-white text-gray-700'
                                }
                              `}>
                                {step.label}
                              </div>
                              {i < generatedData.recommended_workflow.length - 1 && <ArrowRight className="w-3 h-3 mx-1.5 text-gray-300 shrink-0" />}
                            </div>
                          ))}
                          {!generatedData?.recommended_workflow?.length && (
                            <span className="text-gray-400">生成中...</span>
                          )}
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" className="text-gray-500" onClick={() => setCopilotState('initial')}>取消</Button>
                          <Button variant="outline" size="sm" onClick={() => setCopilotState('initial')}><RefreshCw className="w-3.5 h-3.5 mr-1.5"/> 重新生成</Button>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="secondary" size="sm" className="bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200">
                            <Zap className="w-3.5 h-3.5 mr-1.5"/> 快捷测试运行
                          </Button>
                          <Link href="/enterprise/skills/S-new">
                            <Button variant="outline" size="sm" className="bg-white shadow-sm border-gray-200">进入高级编辑器</Button>
                          </Link>
                          <Button 
                            size="sm" 
                            className="bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-sm border-none transition-all min-w-[150px]" 
                            onClick={handleSaveSkill}
                            disabled={isSaving || isSaved}
                          >
                            {isSaving ? (
                              <><RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin"/> 保存中...</>
                            ) : isSaved ? (
                              <><Check className="w-3.5 h-3.5 mr-1.5"/> 已保存</>
                            ) : (
                              <><CheckSquare className="w-3.5 h-3.5 mr-1.5"/> 保存至我的技能库</>
                            )}
                          </Button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bottom Layout (Market vs Dashboard) */}
            <div className="flex gap-6 items-start overflow-hidden relative min-h-[500px]">
              {/* Left Column: My Skills Library */}
              <div className={`shrink-0 space-y-4 transition-all duration-500 ease-in-out ${selectedMySkill ? 'w-[72px] hidden md:block z-10' : 'w-80 relative z-10'}`}>
                <div className={`flex items-center px-1 border-b border-gray-100 pb-2 ${selectedMySkill ? 'justify-center' : 'justify-between'}`}>
                  {!selectedMySkill && (
                    <h3 className="font-semibold text-gray-900 flex items-center">
                      我的专属技能 
                      <span className="ml-1 flex items-center">
                        (<div className="relative h-[20px] overflow-hidden w-[18px] inline-flex items-center justify-center">
                          <div key={mySkills.length} className="animate-in slide-in-from-bottom-4 fade-in duration-300 absolute">
                            {9 + mySkills.length}
                          </div>
                        </div>)
                      </span>
                    </h3>
                  )}
                  <Button variant="ghost" size="icon" className={`h-7 w-7 text-gray-500 hover:text-primary bg-white shadow-sm border border-gray-200 ${selectedMySkill ? 'rounded-full' : ''}`}><Plus className="w-4 h-4"/></Button>
                </div>
                <div className="space-y-3 relative">
                  {/* My Skill Cards */}
                  {mySkills.map((mySkill: any, idx) => (
                    <Card 
                      key={mySkill.id} 
                      onClick={() => handleSkillClick(mySkill)}
                      className={`group overflow-hidden hover:border-primary/30 transition-all duration-300 cursor-pointer relative shadow-sm
                        ${mySkill.highlight ? 'bg-[#E6F7F3] border-[#45C9A8]/30 -translate-y-1' : selectedMySkill?.id === mySkill.id ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/20' : 'bg-white border-gray-200'}
                        ${mySkill.isNew ? 'animate-in slide-in-from-top-4 fade-in duration-500' : ''}
                      `}
                    >
                      {mySkill.isNew && !selectedMySkill && (
                        <div className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-bl-md z-10 animate-pulse">
                          NEW
                        </div>
                      )}
                      <div className={`p-3 flex items-center ${selectedMySkill ? 'justify-center' : 'gap-3'}`}>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-gray-600 font-bold shrink-0 text-sm transition-colors ${mySkill.highlight ? 'bg-white/60' : selectedMySkill?.id === mySkill.id ? 'bg-white shadow-sm' : 'bg-gray-100'}`} title={selectedMySkill ? mySkill.name : ''}>
                          {mySkill.initial}
                        </div>
                        {!selectedMySkill && (
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0 shadow-[0_0_4px_rgba(34,197,94,0.4)]"></span>
                              <h4 className="font-medium text-sm text-gray-900 truncate">{mySkill.name}</h4>
                            </div>
                            <div className="flex items-center justify-between mt-1.5 text-xs text-gray-500">
                              <div className="flex gap-3">
                                <span>累计: <span className="font-medium text-gray-700">{mySkill.calls}</span></span>
                                <span>近7天: <span className="text-green-600 font-medium">{mySkill.recent}</span></span>
                              </div>
                              <span className="text-[10px] text-gray-400">{mySkill.time}</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Hover Actions */}
                      {!selectedMySkill && (
                        <div className="absolute inset-y-0 right-0 bg-gradient-to-l from-white via-white to-transparent w-28 flex items-center justify-end px-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex items-center gap-1 bg-white shadow-sm border border-gray-100 rounded-md p-0.5">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-amber-500 hover:bg-amber-50" title="快捷运行"><Zap className="w-3.5 h-3.5"/></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-500 hover:bg-gray-100 hover:text-gray-900" title="编辑"><Edit className="w-3.5 h-3.5"/></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-50" title="取消收藏"><BookmarkMinus className="w-3.5 h-3.5"/></Button>
                          </div>
                        </div>
                      )}
                    </Card>
                  ))}
                  {!selectedMySkill && <Button variant="ghost" className="w-full text-xs text-gray-500 mt-2 bg-gray-50 hover:bg-gray-100">查看全部 {9 + mySkills.length} 个专属技能 <ChevronDown className="w-3 h-3 ml-1"/></Button>}
                </div>
              </div>

              {/* Right Column: Dynamic Content Area */}
              <div className="flex-1 relative min-h-[600px]">
                
                {/* 1. Enterprise Skill Market */}
                <div className={`transition-all duration-500 ease-in-out absolute w-full inset-0 space-y-4 ${selectedMySkill ? 'translate-x-[110%] opacity-0 pointer-events-none' : 'translate-x-0 opacity-100 z-10'}`}>
                <div className="flex justify-between items-center bg-white p-2 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex bg-gray-100/50 p-1 rounded-lg">
                    <Button variant="ghost" size="sm" className="bg-white shadow-sm h-8 font-medium">官方预设库</Button>
                    <Button variant="ghost" size="sm" className="h-8 text-gray-600 hover:text-gray-900">企业已发布</Button>
                    <Button variant="ghost" size="sm" className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50">待优化技能</Button>
                  </div>
                  <div className="relative w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                    <Input placeholder="在全局大厅搜索..." className="pl-9 h-9 bg-gray-50 border-transparent focus:bg-white focus:border-primary text-sm transition-colors" />
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {[
                    {
                      id: "S-1", icon: "📄", name: "OCR 多版式票据智能提取", status: "运行中", statusBadge: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500",
                      version: "v3.1", calls: "45,200", accuracy: "99.5%", trend: "up", kpiLabel: "KPI贡献度", kpi: "彻底释放财务人员机械录单人力", btn1: "添加至我的技能", btn2: "进入编辑器"
                    },
                    {
                      id: "S-2", icon: "🏛️", name: "国税底账 API 实时验真", status: "运行中", statusBadge: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500",
                      version: "v1.2", calls: "42,100", accuracy: "100%", trend: "none", accDesc: " (官方数据源)", kpiLabel: "战略对齐", kpi: "100% 拦截假票及合规税务风险", btn1: "添加至我的技能", btn2: "进入编辑器"
                    },
                    {
                      id: "S-3", icon: "🛡️", name: "跨周期连环撞单防御池", status: "待优化", statusBadge: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500",
                      version: "v2.0", calls: "12,400", accuracy: "89.2%", trend: "down", kpiLabel: "KPI贡献度", kpi: "彻底消除跨期重复报销坏账", btn1: "添加至我的技能", btn2: "查看异常归因"
                    },
                    {
                      id: "S-4", icon: "🗂️", name: "语义驱动费用归属推断", status: "训练中", statusBadge: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500",
                      version: "v0.9 (Beta)", calls: "1,200", accuracy: "82%", trend: "none", accDesc: " (需更多语料喂养)", kpiLabel: "战略对齐", kpi: "部门成本结构精细化梳理", btn1: "添加至我的技能", btn2: "补充训练样本"
                    },
                    {
                      id: "S-5", icon: "🍽️", name: "超标招待与非规福利巡检", status: "运行中", statusBadge: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500",
                      version: "v4.5", calls: "8,900", accuracy: "96.8%", trend: "none", kpiLabel: "战略对齐", kpi: "严控预算红线，防止贪腐风控事件", btn1: "添加至我的技能", btn2: "进入编辑器"
                    },
                    {
                      id: "S-6", icon: "🔗", name: "ERP 业财一体化凭证直写", status: "已停用", statusBadge: "bg-gray-50 text-gray-700 border-gray-200", dot: "bg-gray-400",
                      version: "v1.0", calls: "0", accuracy: "--", trend: "none", kpiLabel: "KPI贡献度", kpi: "打通财务系统“最后一公里”断点", btn1: "添加至我的技能", btn2: "配置 ERP 接口"
                    }
                  ].map(skill => (
                    <Card key={skill.id} className="group relative overflow-hidden transition-all hover:shadow-md border-gray-200 flex flex-col bg-white">
                      <CardHeader className="pb-3 px-4 pt-4">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 flex items-center justify-center bg-gray-50 text-base rounded-md border border-gray-100 shadow-sm">{skill.icon}</div>
                            <CardTitle className="text-[15px] font-semibold text-gray-900 truncate pr-2" title={skill.name}>{skill.name}</CardTitle>
                          </div>
                          <Badge variant="outline" className={`whitespace-nowrap ${skill.statusBadge} text-[10px] px-1.5 py-0`}>
                            <span className={`w-1 h-1 rounded-full mr-1 ${skill.dot}`}></span>
                            {skill.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 px-4 pb-4 flex-1 flex flex-col">
                        <div className="grid grid-cols-2 gap-3 flex-1">
                          <div>
                            <div className="text-[10px] text-gray-500 mb-0.5">当前版本</div>
                            <div className="text-xs font-medium text-gray-900">{skill.version}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-gray-500 mb-0.5">全企业近30天调用</div>
                            <div className="text-xs font-medium text-gray-900">{skill.calls} 次</div>
                          </div>
                          <div className="col-span-2 bg-gray-50/80 p-2 rounded border border-gray-100 flex items-center justify-between">
                            <span className="text-[10px] text-gray-500">AI 准确率</span>
                            <span className="text-xs font-bold flex items-center gap-1">
                              <span className={skill.trend === 'up' ? 'text-green-600' : skill.trend === 'down' ? 'text-red-600' : 'text-gray-900'}>{skill.accuracy}</span>
                              {skill.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-600" />}
                              {skill.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-600" />}
                              {skill.accDesc && <span className="text-[10px] text-gray-500 font-normal">{skill.accDesc}</span>}
                            </span>
                          </div>
                        </div>
                        <div className="pt-2 border-t border-gray-100 mt-auto">
                          <div className="text-[10px] text-gray-500 mb-0.5">{skill.kpiLabel}</div>
                          <div className="text-xs font-medium text-gray-900 truncate" title={skill.kpi}>{skill.kpi}</div>
                        </div>
                      </CardContent>
                      {/* Footer Actions (Static) */}
                      <div className="px-4 py-2.5 bg-gray-50/80 border-t flex items-center justify-between">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 -ml-2 transition-colors">
                          <Plus className="w-3.5 h-3.5 mr-1"/> {skill.btn1}
                        </Button>
                        <Link href={`/enterprise/skills/${skill.id}`}>
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-gray-600 hover:bg-white border shadow-sm px-2 transition-all hover:border-gray-300">
                            {skill.btn2} <Edit className="w-3 h-3 ml-1.5 text-gray-400"/>
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
                </div>

                {/* 2. Skill Dashboard */}
                <div className={`transition-all duration-500 ease-in-out absolute w-full inset-0 ${selectedMySkill ? 'translate-x-0 opacity-100 z-20' : 'translate-x-[110%] opacity-0 pointer-events-none'}`}>
                  {selectedMySkill && (
                    <div className="flex flex-col gap-6 animate-in slide-in-from-right-8 duration-500 h-[calc(100vh-200px)]">
                      {/* Dashboard Hero Banner */}
                      <div className="bg-[#F7F9FA] rounded-2xl p-6 border border-gray-200 shadow-sm flex items-start justify-between gap-6 shrink-0">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="text-2xl">{selectedMySkill.initial === '差' ? '🚗' : selectedMySkill.initial}</div>
                            <h2 className="text-xl font-bold text-gray-900">{selectedMySkill.name}</h2>
                            <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-100 cursor-pointer shadow-sm ml-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                              运行中
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                            <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" /> 创建人：Tony</span>
                            <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5" /> 当前版本：v1.2</span>
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 最后更新：2小时前</span>
                          </div>
                          <p className="text-sm text-gray-600 bg-white/60 p-3 rounded-lg border border-gray-100 italic">
                            “自动提取打车发票时间，比对 OA 系统出差记录，对不在出差时间段内的发票进行拦截阻断。”
                          </p>
                        </div>
                        <div className="flex gap-4 items-center shrink-0 mt-8">
                          {/* KPI Cards */}
                          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm min-w-[120px] text-center">
                            <div className="text-[10px] text-gray-500 mb-1">累计拦截异常</div>
                            <div className="text-2xl font-bold text-red-600">128 <span className="text-sm font-normal">次</span></div>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm min-w-[120px] text-center">
                            <div className="text-[10px] text-gray-500 mb-1">为您节省时间</div>
                            <div className="text-2xl font-bold text-[#45C9A8]">4.5 <span className="text-sm font-normal">h</span></div>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm min-w-[120px] text-center">
                            <div className="text-[10px] text-gray-500 mb-1">平均准确率</div>
                            <div className="text-2xl font-bold text-gray-900">99.1%</div>
                          </div>
                        </div>
                        <div className="absolute top-6 right-6 flex flex-col gap-2">
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="bg-white shadow-sm h-8 text-xs text-gray-600"><Share2 className="w-3.5 h-3.5 mr-1" /> 分享至企业大厅</Button>
                            <Button variant="outline" size="sm" className="bg-white shadow-sm h-8 text-xs text-gray-600"><Settings className="w-3.5 h-3.5 mr-1" /> 进入高级编辑器</Button>
                            <Button size="sm" className="bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-sm border-none h-8 text-xs"><Play className="w-3.5 h-3.5 mr-1" /> 快捷运行任务</Button>
                          </div>
                        </div>
                      </div>

                      {/* Dashboard Tabs */}
                      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden min-h-0">
                        <div className="border-b border-gray-100 px-6 flex items-center bg-gray-50/50 shrink-0">
                          <button onClick={() => setDashboardTab('test')} className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-colors outline-none ${dashboardTab === 'test' ? 'border-[#45C9A8] text-[#45C9A8]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>快捷测试与运行</button>
                          <button onClick={() => setDashboardTab('history')} className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-colors outline-none ${dashboardTab === 'history' ? 'border-[#45C9A8] text-[#45C9A8]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>执行历史日志</button>
                          <button onClick={() => setDashboardTab('rules')} className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-colors outline-none ${dashboardTab === 'rules' ? 'border-[#45C9A8] text-[#45C9A8]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>底层规则与参数</button>
                        </div>

                        <div className="p-6 flex-1 overflow-auto bg-white">
                          {/* Tab 1: Quick Test */}
                          {dashboardTab === 'test' && (
                            <div className="flex gap-6 h-full">
                              {/* Left: Input Zone */}
                              <div className="w-1/2 flex flex-col h-full">
                                <div className="text-sm font-medium text-gray-900 mb-3 shrink-0">投放测试文件</div>
                                <div className="flex-1 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50 flex flex-col items-center justify-center p-8 hover:bg-gray-50 hover:border-[#45C9A8]/50 transition-colors cursor-pointer text-center group min-h-[300px]">
                                  <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <UploadCloud className="w-6 h-6 text-[#45C9A8]" />
                                  </div>
                                  <p className="text-sm font-medium text-gray-900 mb-1">将滴滴行程单或发票图拖拽至此验证规则</p>
                                  <p className="text-xs text-gray-500 mb-4">支持 JPG, PNG, PDF，一次最多 10 张批量测验</p>
                                  <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); handleRunTest(); }} disabled={isTesting} className="bg-white">
                                    {isTesting ? "测试运行中..." : "选择文件测试"}
                                  </Button>
                                </div>
                              </div>
                              
                              {/* Right: Output Zone */}
                              <div className="w-1/2 flex flex-col h-full">
                                <div className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2 shrink-0">
                                  实时执行结果
                                  {isTesting && <span className="flex items-center gap-1 text-xs font-normal text-gray-500"><RefreshCw className="w-3 h-3 animate-spin"/> 正在执行</span>}
                                </div>
                                <div className="flex-1 bg-[#F9FAFB] rounded-xl border border-gray-100 p-4 font-mono text-sm overflow-y-auto space-y-4 min-h-[300px]">
                                  {!isTesting && !testResult && (
                                    <div className="h-full flex items-center justify-center text-gray-400 flex-col gap-2">
                                      <Terminal className="w-8 h-8 opacity-20" />
                                      <p className="text-xs">等待投递文件触发执行...</p>
                                    </div>
                                  )}
                                  
                                  {isTesting && testStep >= 0 && (
                                    <div className="flex items-start gap-3 animate-in slide-in-from-bottom-2 fade-in">
                                      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5"><Bot className="w-3.5 h-3.5 text-blue-600" /></div>
                                      <div className="bg-white border border-gray-200 rounded-lg rounded-tl-none p-3 shadow-sm">
                                        <div className="flex items-center gap-2 text-gray-900"><RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-500" /> 正在进行 OCR 版面解析与文字提取...</div>
                                      </div>
                                    </div>
                                  )}
                                  {isTesting && testStep >= 1 && (
                                    <div className="flex items-start gap-3 animate-in slide-in-from-bottom-2 fade-in">
                                      <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5"><Layers className="w-3.5 h-3.5 text-green-600" /></div>
                                      <div className="bg-white border border-gray-200 rounded-lg rounded-tl-none p-3 shadow-sm">
                                        <div className="flex items-center gap-2 text-gray-900"><RefreshCw className="w-3.5 h-3.5 animate-spin text-green-500" /> 正在请求 OA 接口查询用户出差记录...</div>
                                      </div>
                                    </div>
                                  )}
                                  {isTesting && testStep >= 2 && (
                                    <div className="flex items-start gap-3 animate-in slide-in-from-bottom-2 fade-in">
                                      <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center shrink-0 mt-0.5"><Sparkles className="w-3.5 h-3.5 text-purple-600" /></div>
                                      <div className="bg-white border border-gray-200 rounded-lg rounded-tl-none p-3 shadow-sm">
                                        <div className="flex items-center gap-2 text-gray-900"><RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-500" /> DeepSeek-V4 大模型推理比对中...</div>
                                      </div>
                                    </div>
                                  )}
                                  {testResult && (
                                    <div className="flex items-start gap-3 animate-in slide-in-from-bottom-4 fade-in">
                                      <div className="w-6 h-6 rounded-full bg-gray-900 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 className="w-3.5 h-3.5 text-white" /></div>
                                      <div className="bg-white border border-gray-200 rounded-lg rounded-tl-none p-4 shadow-md w-full border-t-4 border-t-red-500 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-2 opacity-5"><AlertTriangle className="w-20 h-20" /></div>
                                        <h4 className="font-bold text-gray-900 mb-3 border-b border-gray-100 pb-2">大模型判定结果报告</h4>
                                        <div className="space-y-2 text-sm text-gray-600 relative z-10">
                                          <div className="flex items-start gap-2">
                                            <span className="w-24 shrink-0 text-gray-500">发票提取时间:</span>
                                            <span className="font-medium text-gray-900">{testResult.invoiceTime}</span>
                                          </div>
                                          <div className="flex items-start gap-2">
                                            <span className="w-24 shrink-0 text-gray-500">OA出差区间:</span>
                                            <span className="font-medium text-gray-900">{testResult.oaTime}</span>
                                          </div>
                                          <div className="flex items-start gap-2 pt-2 border-t border-gray-50">
                                            <span className="w-24 shrink-0 text-gray-500 mt-0.5">AI 判定结论:</span>
                                            <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 font-bold px-2 py-0.5 text-sm">🔴 {testResult.decision}</Badge>
                                          </div>
                                          <div className="flex items-start gap-2 bg-red-50/50 p-2 rounded mt-2">
                                            <span className="w-24 shrink-0 text-gray-500">原因解释:</span>
                                            <span className="text-red-800">{testResult.reason}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Tab 2: History */}
                          {dashboardTab === 'history' && (
                            <div className="space-y-4 animate-in fade-in">
                              <Table>
                                <TableHeader>
                                  <TableRow className="bg-gray-50">
                                    <TableHead>执行时间</TableHead>
                                    <TableHead>关联主任务</TableHead>
                                    <TableHead>处理对象</TableHead>
                                    <TableHead>耗时</TableHead>
                                    <TableHead>执行结果</TableHead>
                                    <TableHead className="text-right">操作</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  <TableRow>
                                    <TableCell className="font-mono text-xs">2026-04-12 10:30:00</TableCell>
                                    <TableCell className="text-blue-600 hover:underline cursor-pointer">#INV-20260412-001</TableCell>
                                    <TableCell className="flex items-center gap-1.5"><FileIcon className="w-3.5 h-3.5 text-blue-500" /> 滴滴电子发票.pdf</TableCell>
                                    <TableCell>1.2s</TableCell>
                                    <TableCell><Badge className="bg-green-100 text-green-700 border-green-200 shadow-none font-normal">🟢 放行</Badge></TableCell>
                                    <TableCell className="text-right">
                                      <Button variant="ghost" size="sm" className="h-7 text-xs text-primary hover:bg-primary/10">查看回放</Button>
                                    </TableCell>
                                  </TableRow>
                                  <TableRow>
                                    <TableCell className="font-mono text-xs">2026-04-12 09:15:22</TableCell>
                                    <TableCell className="text-blue-600 hover:underline cursor-pointer">#INV-20260412-085</TableCell>
                                    <TableCell className="flex items-center gap-1.5"><FileIcon className="w-3.5 h-3.5 text-green-500" /> 高铁票_李四.jpg</TableCell>
                                    <TableCell>2.4s</TableCell>
                                    <TableCell><Badge className="bg-red-100 text-red-700 border-red-200 shadow-none font-bold">🔴 阻断</Badge></TableCell>
                                    <TableCell className="text-right">
                                      <Button variant="ghost" size="sm" className="h-7 text-xs text-primary hover:bg-primary/10">查看回放</Button>
                                    </TableCell>
                                  </TableRow>
                                </TableBody>
                              </Table>
                            </div>
                          )}

                          {/* Tab 3: Rules & Params */}
                          {dashboardTab === 'rules' && (
                            <div className="max-w-4xl space-y-8 animate-in fade-in">
                              <div className="grid grid-cols-3 gap-6">
                                <div className="space-y-1">
                                  <div className="text-xs text-gray-500">模型引擎版本</div>
                                  <div className="font-medium flex items-center gap-2"><Bot className="w-4 h-4 text-purple-600"/> DeepSeek-V4</div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-xs text-gray-500">温度值 (Temperature)</div>
                                  <div className="font-medium">0.2 <span className="text-xs text-gray-400 font-normal ml-1">(更倾向于确定性推理)</span></div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-xs text-gray-500">预警拦截阈值</div>
                                  <div className="font-medium text-red-600">85%</div>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <h4 className="text-sm font-semibold text-gray-900 border-b pb-2">数据源依赖</h4>
                                <div className="flex gap-2">
                                  <Badge variant="outline" className="bg-gray-50 px-3 py-1 flex items-center gap-1.5">
                                    <Layers className="w-3.5 h-3.5 text-blue-500" /> 企业微信 OA 出差审批流 API
                                  </Badge>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="flex items-center justify-between border-b pb-2">
                                  <h4 className="text-sm font-semibold text-gray-900">System Prompt 引擎核心逻辑 (只读)</h4>
                                  <Button variant="ghost" size="sm" className="h-6 text-xs text-gray-500"><Copy className="w-3 h-3 mr-1" /> 一键复制</Button>
                                </div>
                                <div className="bg-[#1e1e1e] p-5 rounded-xl border border-gray-800 text-gray-300 font-mono text-sm leading-relaxed overflow-hidden relative">
                                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-[#1e1e1e] opacity-20 pointer-events-none"></div>
                                  <p className="opacity-50 mb-2"># Role Definition</p>
                                  <p className="mb-4">你是一个严格的企业财务合规审核 AI。你的核心任务是比对员工提交的消费发票时间与企业 OA 系统中的出差记录是否吻合。</p>
                                  <p className="opacity-50 mb-2"># Rules</p>
                                  <p className="mb-2">1. 解析传入的发票凭证（通常通过 OCR 获取的文本），找到【发票开具时间】或【行程单时间】。</p>
                                  <p className="mb-2">2. 对比从 OA 接口查询到的该员工本次【出差起始时间】与【出差结束时间】。</p>
                                  <p className="mb-4">3. 如果发票时间不在出差区间内（允许前后浮动 24 小时作为在途时间），则判定为异常。</p>
                                  <p className="opacity-50 mb-2"># Output Format</p>
                                  <p>必须输出标准 JSON，包含 decision ("放行" 或 "拦截阻断") 以及 reason。</p>
                                </div>
                                <p className="text-xs text-gray-500 text-center pt-2">
                                  <AlertTriangle className="w-3 h-3 inline-block mr-1 -mt-0.5" /> 
                                  如需调整判定逻辑，请点击右上角【进入高级编辑器】修改并发布新版本。
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Module 2: Cost Center */}
          <TabsContent value="costs" className="m-0 space-y-6 animate-in fade-in-50">
            <div className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="bg-gray-50">按月</Button>
                <Button variant="ghost" size="sm">按季度</Button>
                <Button variant="ghost" size="sm">按年</Button>
              </div>
              <div className="flex items-center gap-3">
                <Select defaultValue="all">
                  <SelectTrigger className="w-36 h-9"><SelectValue placeholder="选择部门" /></SelectTrigger>
                  <SelectContent><SelectItem value="all">全集团</SelectItem><SelectItem value="fin">财务部</SelectItem></SelectContent>
                </Select>
                <Select defaultValue="all">
                  <SelectTrigger className="w-36 h-9"><SelectValue placeholder="选择业务线" /></SelectTrigger>
                  <SelectContent><SelectItem value="all">所有业务线</SelectItem></SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-6">
              <Card className="border-gray-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="text-sm font-medium text-gray-500 mb-2">总调用成本 (Token + API)</div>
                  <div className="text-2xl font-bold text-gray-900">¥ 3,450.00</div>
                </CardContent>
              </Card>
              <Card className="border-gray-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="text-sm font-medium text-gray-500 mb-2">折合节省人工</div>
                  <div className="text-2xl font-bold text-gray-900">1,240 小时</div>
                </CardContent>
              </Card>
              <Card className="border-green-200 bg-green-50 shadow-sm overflow-hidden relative">
                <div className="absolute -right-6 -top-6 text-green-200 opacity-50"><TrendingUp className="w-24 h-24"/></div>
                <CardContent className="p-5 relative z-10">
                  <div className="text-sm font-medium text-green-700 mb-2">预估节省人力成本</div>
                  <div className="text-3xl font-black text-green-600">¥ 62,000.00</div>
                </CardContent>
              </Card>
              <Card className="border-blue-200 bg-blue-50 shadow-sm">
                <CardContent className="p-5">
                  <div className="text-sm font-medium text-blue-700 mb-2">整体净收益 (ROI)</div>
                  <div className="text-3xl font-black text-blue-600">1 : 18</div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Token 消耗趋势图</CardTitle>
                  <CardDescription>近 30 天各个技能的算力消耗曲线</CardDescription>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280', fontSize: 12}} />
                      <RechartsTooltip />
                      <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">部门成本分布</CardTitle>
                  <CardDescription>显示哪个部门报销占用系统资源最多</CardDescription>
                </CardHeader>
                <CardContent className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">成本明细清单</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead>技能名称</TableHead>
                      <TableHead>调用总次数</TableHead>
                      <TableHead>失败重试数</TableHead>
                      <TableHead>单次平均耗时</TableHead>
                      <TableHead>预估总费用</TableHead>
                      <TableHead>优化建议</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">增值税专票连环查重</TableCell>
                      <TableCell>12,400</TableCell>
                      <TableCell>12</TableCell>
                      <TableCell>1.2s</TableCell>
                      <TableCell>¥ 1,240.00</TableCell>
                      <TableCell><span className="text-gray-400">-</span></TableCell>
                    </TableRow>
                    <TableRow className="bg-yellow-50/30">
                      <TableCell className="font-medium text-yellow-800">合同条款AI审核</TableCell>
                      <TableCell>8,500</TableCell>
                      <TableCell className="text-red-500 font-medium">850</TableCell>
                      <TableCell>4.5s</TableCell>
                      <TableCell>¥ 2,100.00</TableCell>
                      <TableCell>
                        <div className="flex items-center text-yellow-600 text-sm font-medium">
                          <AlertTriangle className="w-4 h-4 mr-1" /> 建议优化规则
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Module 3: Permission Center */}
          <TabsContent value="permissions" className="m-0 h-[600px] flex gap-6 animate-in fade-in-50">
            <Card className="w-80 flex flex-col overflow-hidden border-gray-200 h-full">
              <div className="p-4 border-b bg-gray-50/50">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2"><Layers className="w-4 h-4"/> 组织架构与角色树</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-1">
                <div className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  <span className="text-sm font-medium text-gray-700">超级管理员 (IT)</span>
                  <Lock className="w-3 h-3 text-gray-400" />
                </div>
                <div className="flex items-center justify-between p-2 rounded-md bg-blue-50 text-blue-700 cursor-pointer">
                  <span className="text-sm font-medium">财务总监 (高权)</span>
                  <Lock className="w-3 h-3 text-blue-500" />
                </div>
                <div className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  <span className="text-sm font-medium text-gray-700">复核会计 (执行)</span>
                  <Lock className="w-3 h-3 text-gray-400" />
                </div>
                <div className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100 cursor-pointer text-gray-500">
                  <span className="text-sm">普通员工 (只读)</span>
                  <Lock className="w-3 h-3 text-gray-300" />
                </div>
              </div>
            </Card>

            <Card className="flex-1 flex flex-col border-gray-200 h-full">
              <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-gray-900 mb-2">财务总监 (高权)</h2>
                <p className="text-sm text-gray-600 mb-3">
                  角色描述：“拥有强行通过异常发票、修改底层 AI 判定阈值的最高权限。”
                </p>
                <div className="inline-flex items-center text-xs px-2 py-1 bg-purple-50 text-purple-700 rounded-md font-medium border border-purple-100">
                  战略对齐：保障系统底线安全与权责分离。
                </div>
              </div>
              <div className="flex-1 flex flex-col min-h-0">
                <Tabs defaultValue="members" className="flex-1 flex flex-col">
                  <div className="px-6 border-b">
                    <TabsList className="bg-transparent h-12 p-0 space-x-6">
                      <TabsTrigger value="members" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-medium">包含成员</TabsTrigger>
                      <TabsTrigger value="perms" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-medium">功能权限配置</TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="members" className="flex-1 p-0 m-0 overflow-auto">
                    <div className="p-4 flex justify-end gap-2">
                      <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">批量移除</Button>
                      <Button size="sm" className="bg-primary text-white"><Plus className="w-4 h-4 mr-1" />添加成员</Button>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50 border-y">
                          <TableHead className="w-12 text-center">选择</TableHead>
                          <TableHead>姓名</TableHead>
                          <TableHead>部门</TableHead>
                          <TableHead>账号状态</TableHead>
                          <TableHead>添加时间</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="text-center"><input type="checkbox" className="rounded border-gray-300" /></TableCell>
                          <TableCell className="font-medium flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs">C</div> 陈总监</TableCell>
                          <TableCell>集团财务部</TableCell>
                          <TableCell><Badge className="bg-green-100 text-green-700 border-green-200">正常</Badge></TableCell>
                          <TableCell>2025-10-12</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="text-center"><input type="checkbox" className="rounded border-gray-300" /></TableCell>
                          <TableCell className="font-medium flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs">W</div> 王CFO</TableCell>
                          <TableCell>集团管理层</TableCell>
                          <TableCell><Badge className="bg-green-100 text-green-700 border-green-200">正常</Badge></TableCell>
                          <TableCell>2025-10-15</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </TabsContent>

                  <TabsContent value="perms" className="flex-1 p-6 m-0 overflow-auto">
                    <div className="space-y-4 max-w-xl">
                      <div className="flex items-center gap-3">
                        <CheckSquare className="w-5 h-5 text-primary" />
                        <span className="text-sm font-medium">任务中心可见</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckSquare className="w-5 h-5 text-primary" />
                        <span className="text-sm font-medium">异常发票人工判定</span>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-red-50 rounded-md border border-red-100">
                        <CheckSquare className="w-5 h-5 text-red-600" />
                        <span className="text-sm font-bold text-red-700">忽略警告强行通过</span>
                        <AlertTriangle className="w-4 h-4 text-red-500 ml-1" />
                      </div>
                      <div className="flex items-center gap-3 pl-1">
                        <Square className="w-4 h-4 text-gray-300" />
                        <span className="text-sm text-gray-500">AI 技能模型编辑 (未勾选)</span>
                      </div>
                      <div className="flex items-center gap-3 pl-1">
                        <Square className="w-4 h-4 text-gray-300" />
                        <span className="text-sm text-gray-500">全局数据导出 (未勾选)</span>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </Card>
          </TabsContent>

          {/* Module 4: Audit Log */}
          <TabsContent value="audit" className="m-0 space-y-4 animate-in fade-in-50">
            <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-200 shadow-sm flex-wrap">
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-md border border-gray-200 text-sm">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>2026-04-12 00:00:00 - 2026-04-12 23:59:59</span>
              </div>
              <div className="w-48 relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Input placeholder="操作人..." className="pl-9 h-9" />
              </div>
              <Select defaultValue="all">
                <SelectTrigger className="w-40 h-9"><SelectValue placeholder="事件类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">系统变更</SelectItem>
                  <SelectItem value="1">人工复核</SelectItem>
                  <SelectItem value="2">规则修改</SelectItem>
                  <SelectItem value="3">数据导出</SelectItem>
                  <SelectItem value="4">登录异常</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="all">
                <SelectTrigger className="w-32 h-9"><SelectValue placeholder="操作结果" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">成功 / 失败 / 拦截</SelectItem>
                  <SelectItem value="success">成功</SelectItem>
                  <SelectItem value="fail">失败</SelectItem>
                  <SelectItem value="block">拦截</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="border-gray-200">
              <Table className="whitespace-nowrap">
                <TableHeader>
                  <TableRow className="bg-gray-50/80">
                    <TableHead>时间戳</TableHead>
                    <TableHead>操作人</TableHead>
                    <TableHead>事件类型</TableHead>
                    <TableHead>操作对象</TableHead>
                    <TableHead>IP / 设备</TableHead>
                    <TableHead>操作结果</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setSelectedAuditLog(true)}>
                    <TableCell className="font-mono text-xs text-gray-500">2026-04-12 14:32:01</TableCell>
                    <TableCell className="font-medium text-gray-900">Tony <span className="text-gray-400 font-normal text-xs ml-1">(财务部主管)</span></TableCell>
                    <TableCell><Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 shadow-sm">人工复核 - 强行通过</Badge></TableCell>
                    <TableCell className="text-sm text-gray-600">任务 ID：<span className="font-mono text-primary font-medium">#INV-88329</span> (异常发票核销)</TableCell>
                    <TableCell className="text-sm text-gray-500 text-xs">192.168.1.12<br/>MacBook Pro</TableCell>
                    <TableCell><span className="inline-flex items-center px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200"><span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>成功</span></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Card>

            <Drawer open={!!selectedAuditLog} onOpenChange={(open) => !open && setSelectedAuditLog(null)}>
              <DrawerContent className="h-[80vh]">
                <div className="mx-auto w-full max-w-4xl flex flex-col h-full">
                  <DrawerHeader className="border-b px-6 py-4 flex flex-row items-center justify-between">
                    <div>
                      <DrawerTitle className="text-xl flex items-center gap-2">
                        审计记录详情 <Badge className="bg-green-100 text-green-700 border-green-200 ml-2">🟢 成功</Badge>
                      </DrawerTitle>
                      <DrawerDescription className="mt-1">
                        任务 ID：#INV-88329 (异常发票核销) • 2026-04-12 14:32:01
                      </DrawerDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="shadow-sm"><Copy className="w-4 h-4 mr-2"/>复制日志数据</Button>
                      <Button size="sm" className="bg-primary text-white shadow-sm"><FileIcon className="w-4 h-4 mr-2"/>生成单条不可篡改 PDF</Button>
                    </div>
                  </DrawerHeader>
                  <div className="p-6 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="space-y-3">
                        <div className="text-sm text-gray-500 font-medium">操作人信息</div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <div className="text-sm"><span className="text-gray-400 w-16 inline-block">姓名：</span>Tony (财务部主管)</div>
                          <div className="text-sm mt-2"><span className="text-gray-400 w-16 inline-block">IP：</span>192.168.1.12</div>
                          <div className="text-sm mt-2"><span className="text-gray-400 w-16 inline-block">设备：</span>MacBook Pro</div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="text-sm text-gray-500 font-medium">事件分类</div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                          <div className="text-sm"><span className="text-gray-400 w-24 inline-block">动作类型：</span>人工复核 - 强行通过</div>
                          <div className="text-sm mt-2"><span className="text-gray-400 w-24 inline-block">操作模块：</span>风控中心</div>
                          <div className="text-sm mt-2"><span className="text-gray-400 w-24 inline-block">触发告警：</span>包含越权行为</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-sm font-medium text-gray-900 mb-3">Payload 数据对比 (Diff)</div>
                    <div className="rounded-xl border border-gray-200 overflow-hidden text-sm font-mono shadow-sm">
                      <div className="bg-red-50 text-red-800 p-3 border-b border-gray-200 flex">
                        <span className="text-red-400 select-none mr-4 w-4 text-center">-</span>
                        <span>"拦截阈值": <span className="bg-red-200 px-1 rounded">0.95</span>,</span>
                      </div>
                      <div className="bg-green-50 text-green-800 p-3 flex">
                        <span className="text-green-400 select-none mr-4 w-4 text-center">+</span>
                        <span>"拦截阈值": <span className="bg-green-200 px-1 rounded">0.90</span>,</span>
                      </div>
                    </div>
                  </div>
                </div>
              </DrawerContent>
            </Drawer>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
