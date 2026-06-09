"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  ArrowLeft, PlayCircle, Save, UploadCloud, Settings, Database, Activity, FileText, 
  GitBranch, ShieldCheck, Search, MessageSquare, Map, MousePointer2, Send, X, Copy, 
  Lock, Bug, Bot, Network, ChevronDown, User, CheckCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function SkillNodeEditor() {
  const [rightTab, setRightTab] = useState("config")

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Top Control Bar */}
      <div className="h-14 border-b bg-white flex items-center justify-between px-4 shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-3">
          <Link href="/enterprise" className="text-gray-500 hover:text-gray-900 transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="h-4 w-px bg-gray-300"></div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">企业后台</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-500">技能知识库</span>
            <span className="text-gray-400">/</span>
            <span className="font-semibold text-gray-900">语义驱动费用归属推断</span>
          </div>
          
          <Select defaultValue="v0.9">
            <SelectTrigger className="h-7 border-none shadow-none bg-blue-50 text-blue-700 ml-2 w-[120px] focus:ring-0">
              <SelectValue placeholder="版本" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="v0.9">v0.9 (Beta)</SelectItem>
              <SelectItem value="v0.8">v0.8 (历史版本)</SelectItem>
            </SelectContent>
          </Select>

          {/* Multiplayer Lock */}
          <div className="ml-4 flex items-center gap-1.5 px-2 py-1 bg-amber-50 border border-amber-200 rounded-md text-amber-700 text-xs font-medium">
            <Lock className="w-3 h-3" />
            Tony 正在编辑 (只读模式)
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="text-gray-500 hidden md:flex">
            <Map className="mr-1.5 h-4 w-4" /> 导航图
          </Button>
          <div className="h-4 w-px bg-gray-200 mx-1"></div>
          <Button variant="ghost" size="sm" className="text-gray-600">
            <Save className="mr-1.5 h-4 w-4" /> 保存草稿
          </Button>
          <Button variant="secondary" size="sm" className="bg-white border shadow-sm text-gray-700 hover:bg-gray-50">
            <PlayCircle className="mr-1.5 h-4 w-4 text-blue-600" /> 运行测试
          </Button>
          <Button size="sm" className="bg-primary text-white hover:bg-primary/90 shadow-sm disabled:opacity-50" disabled>
            <UploadCloud className="mr-1.5 h-4 w-4" /> 发布新版本
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Node Library */}
        <div className="w-64 bg-white border-r flex flex-col shrink-0 z-10 shadow-sm">
          <div className="p-3 border-b">
            <div className="relative">
              <Search className="absolute left-2 top-2 h-4 w-4 text-gray-400" />
              <Input placeholder="搜索组件节点..." className="pl-8 h-8 bg-gray-50 text-sm" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-6">
            
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">触发器 (Trigger)</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-green-100 text-green-700 rounded"><Activity className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">定时触发</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-green-100 text-green-700 rounded"><Network className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">系统 Webhook 推送</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">AI 模型层 (Models)</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-purple-100 text-purple-700 rounded"><Bot className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">大模型 Prompt 节点</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-purple-100 text-purple-700 rounded"><FileText className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">NLP 语义分析</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">逻辑控制 (Logic)</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-orange-100 text-orange-700 rounded"><GitBranch className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">条件分支 (If/Else)</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">人工干预 (Human)</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50 cursor-grab border border-transparent hover:border-gray-200 transition-colors">
                  <div className="p-1.5 bg-red-100 text-red-700 rounded"><User className="w-3.5 h-3.5" /></div>
                  <span className="text-sm text-gray-700">转交复核</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Center: Infinite Canvas */}
        <div className="flex-1 relative bg-[#f8f9fa] overflow-hidden" 
             style={{ backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)', backgroundSize: '24px 24px', backgroundPosition: '-12px -12px' }}>
          
          <div className="absolute inset-0 overflow-auto p-12 custom-scrollbar">
            <div className="w-[1200px] h-[800px] relative">
              
              {/* Node 1: Input */}
              <div className="absolute top-[200px] left-[50px] w-[260px] bg-white rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-gray-200 overflow-visible group">
                <div className="p-3 border-b bg-gray-50/50 rounded-t-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-green-100 flex items-center justify-center text-green-700"><Network className="w-3.5 h-3.5"/></div>
                    <span className="font-semibold text-sm text-gray-800">系统推送</span>
                  </div>
                  <div className="hidden group-hover:flex gap-1 text-gray-400">
                    <Copy className="w-3.5 h-3.5 cursor-pointer hover:text-gray-700" />
                    <X className="w-3.5 h-3.5 cursor-pointer hover:text-red-500" />
                  </div>
                </div>
                <div className="p-3 text-xs text-gray-600 font-mono bg-gray-50/30">
                  {"{ expense_desc: String }"}
                </div>
                {/* Output Port */}
                <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-crosshair group/port">
                  <div className="w-3 h-3 rounded-full bg-gray-300 border-2 border-white shadow-sm group-hover/port:bg-primary transition-colors"></div>
                  <div className="absolute left-6 hidden group-hover/port:block bg-gray-800 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-50">Output: Object</div>
                </div>
              </div>

              {/* SVG Curve Line */}
              <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
                <path d="M 310 240 C 390 240, 390 240, 470 240" fill="none" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="5,5" />
                <circle cx="400" cy="240" r="3" fill="#3b82f6" className="animate-ping" />
              </svg>

              {/* Node 2: LLM Node (Selected) */}
              <div className="absolute top-[160px] left-[470px] w-[300px] bg-white rounded-xl shadow-[0_8px_30px_-4px_rgba(59,130,246,0.3)] border-2 border-primary overflow-visible group z-10">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                  <PlayCircle className="w-3 h-3 animate-pulse" /> 运行测试中...
                </div>
                {/* Animated Edge */}
                <div className="absolute inset-[-2px] rounded-xl border-2 border-primary border-dashed animate-[spin_4s_linear_infinite] opacity-30 pointer-events-none"></div>

                <div className="p-3 border-b bg-blue-50/50 rounded-t-xl flex items-center justify-between relative bg-white">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-purple-100 flex items-center justify-center text-purple-700"><Bot className="w-3.5 h-3.5"/></div>
                    <span className="font-semibold text-sm text-gray-800">AI 语义分类</span>
                  </div>
                  <div className="flex gap-1 text-gray-400">
                    <Copy className="w-3.5 h-3.5 cursor-pointer hover:text-gray-700" />
                    <X className="w-3.5 h-3.5 cursor-pointer hover:text-red-500" />
                  </div>
                </div>
                <div className="p-3 bg-white space-y-2">
                  <div className="text-[11px] text-gray-500 flex justify-between">
                    <span>模型</span>
                    <span className="font-medium text-gray-700">Claude-3.5-Sonnet</span>
                  </div>
                  <div className="bg-gray-50 border border-gray-100 p-2 rounded text-xs text-gray-600 line-clamp-3 font-mono">
                    你是一个资深财务专家，请根据传入的 {'{expense_desc}'}，将其归类为...
                  </div>
                </div>
                
                {/* Input Port */}
                <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 flex items-center justify-center cursor-crosshair group/port">
                  <div className="w-3 h-3 rounded-full bg-primary border-2 border-white shadow-sm"></div>
                  <div className="absolute right-6 hidden group-hover/port:block bg-gray-800 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-50">Input: String</div>
                </div>

                {/* Output Ports (Multi) */}
                <div className="absolute top-10 -right-3 w-6 h-6 flex items-center justify-center cursor-crosshair">
                  <div className="w-3 h-3 rounded-full bg-gray-300 border-2 border-white shadow-sm"></div>
                </div>
                <div className="absolute bottom-10 -right-3 w-6 h-6 flex items-center justify-center cursor-crosshair">
                  <div className="w-3 h-3 rounded-full bg-gray-300 border-2 border-white shadow-sm"></div>
                </div>
                <div className="absolute top-10 right-2 text-[9px] text-gray-400">输出结果</div>
                <div className="absolute bottom-10 right-2 text-[9px] text-red-400">异常兜底</div>
              </div>

            </div>
          </div>

          {/* Toast Error Mock */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-4 py-2.5 rounded-lg shadow-xl flex items-center gap-2 text-sm max-w-md animate-in slide-in-from-bottom-5">
            <X className="w-4 h-4 text-red-400" />
            <span><span className="font-bold text-red-300">类型错误:</span> 节点「系统推送」输出 Object，但「AI 语义分类」要求 String。</span>
          </div>
        </div>

        {/* Right Panel: Inspector & Debugger */}
        <div className="w-[360px] bg-white border-l flex flex-col shrink-0 z-20 shadow-[-4px_0_15px_rgba(0,0,0,0.03)]">
          <Tabs value={rightTab} onValueChange={setRightTab} className="flex-1 flex flex-col">
            <div className="px-4 border-b">
              <TabsList className="bg-transparent h-14 p-0 space-x-6 w-full justify-start">
                <TabsTrigger value="config" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-medium">
                  <Settings className="w-4 h-4 mr-2"/> 参数配置
                </TabsTrigger>
                <TabsTrigger value="debug" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none h-full px-0 font-medium">
                  <Bug className="w-4 h-4 mr-2"/> 输入与调试
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="config" className="flex-1 m-0 overflow-y-auto p-5 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">选择大模型</label>
                <Select defaultValue="claude">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="选择模型" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="claude">Claude-3.5-Sonnet</SelectItem>
                    <SelectItem value="gpt4o">GPT-4o</SelectItem>
                    <SelectItem value="private">内部私有模型 (v2)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">系统提示词 (Prompt)</label>
                  <span className="text-xs text-gray-400 font-mono">输入 {'{}'} 插入变量</span>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-primary">
                  <div className="bg-gray-50 border-b px-3 py-1.5 flex gap-2">
                    <Badge variant="secondary" className="text-[10px] px-1 py-0 h-5 cursor-pointer hover:bg-gray-200">{"{expense_desc}"}</Badge>
                    <Badge variant="secondary" className="text-[10px] px-1 py-0 h-5 cursor-pointer hover:bg-gray-200">{"{user_dept}"}</Badge>
                  </div>
                  <textarea 
                    className="w-full p-3 text-sm h-48 focus:outline-none resize-none font-mono" 
                    defaultValue="你是一个资深财务专家，请根据传入的 {expense_desc}，将其归类为标准的财务科目。并判断是否符合常规逻辑。\n\n返回格式要求为JSON..."
                  ></textarea>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">温度值 (Temperature)</label>
                  <span className="text-xs text-gray-500 font-mono">0.2</span>
                </div>
                <Slider defaultValue={[20]} max={100} step={1} />
                <p className="text-xs text-gray-400">较低的值输出更稳定，较高的值更具创造性。</p>
              </div>

              <div className="space-y-4 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">置信度拦截阈值</label>
                  <span className="text-xs text-red-600 font-mono font-bold">85%</span>
                </div>
                <Slider defaultValue={[85]} max={100} step={1} className="[&_[role=slider]]:bg-red-500 [&_[role=track]]:bg-red-200" />
                <p className="text-xs text-gray-400">当模型输出的置信度低于此值时，将触发底部的「异常输出」分支。</p>
              </div>
            </TabsContent>

            <TabsContent value="debug" className="flex-1 m-0 overflow-y-auto flex flex-col p-5 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-800">测试输入区 (Test Input)</label>
                <div className="border border-gray-200 rounded-lg overflow-hidden focus-within:ring-1 focus-within:ring-primary">
                  <div className="bg-gray-50 border-b px-3 py-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500">JSON</span>
                    <span className="text-xs text-blue-600 cursor-pointer hover:underline">上传图片</span>
                  </div>
                  <textarea 
                    className="w-full p-3 text-sm h-32 focus:outline-none resize-none font-mono bg-gray-900 text-green-400" 
                    defaultValue='{
  "expense_desc": "与某大客户在星巴克的业务洽谈招待费，共计245元"
}'
                  ></textarea>
                </div>
              </div>

              <Button className="w-full" disabled><PlayCircle className="w-4 h-4 mr-2" /> 单节点运行测试</Button>

              <div className="pt-4 border-t flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-800">执行结果 (Output)</label>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 flex items-center gap-1"><CheckCircle className="w-3 h-3 text-green-500"/> 成功</span>
                    <span className="text-gray-400">850ms</span>
                    <span className="text-gray-400">142 tk</span>
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex-1 font-mono text-xs overflow-auto text-gray-800 whitespace-pre-wrap">
{`{
  "category": "业务招待费",
  "confidence": 0.92,
  "is_compliant": true,
  "reasoning": "245元星巴克消费属于合理的商务沟通开支，金额未超过单次招待标准。"
}`}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
