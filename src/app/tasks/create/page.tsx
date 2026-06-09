"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Sparkles, ArrowLeft, CloudUpload, Check, X, FileText, Plus, Search, HelpCircle, SwitchCamera, Loader2, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

const API_KEY = "sk-fe258e13a9774261a0afbd4caf83c502"

const getInvoiceTypeName = (type: string) => {
  const map: Record<string, string> = {
    vat_electronic_special: "增值税电子专用发票",
    vat_ordinary: "增值税普通发票",
    fully_digital: "全电发票",
    vat_electronic_ordinary: "增值税电子普通发票"
  }
  return map[type] || type
}

export default function CreateTaskPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Upload State
  const [isDragging, setIsDragging] = useState(false)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([])
  const [isUploading, setIsUploading] = useState(false)

  // OCR Form State
  const [invoicesData, setInvoicesData] = useState<any[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)

  const formData = invoicesData[currentIndex] || {
    invoice_no: "",
    invoice_type: "vat_electronic_special",
    amount_with_tax: "",
    amount_without_tax: "",
    date: "",
    tax_rate: "",
    tax_amount: "",
    purchaser_name: "",
    items_summary: ""
  }

  const updateInvoice = (key: string, value: any) => {
    if (!invoicesData.length) return
    const newData = [...invoicesData]
    newData[currentIndex] = { ...newData[currentIndex], [key]: value }
    setInvoicesData(newData)
  }

  // Right Panel State
  const [targetInbox, setTargetInbox] = useState("personal")
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")
  const [isAddingTag, setIsAddingTag] = useState(false)
  const [enablePrint, setEnablePrint] = useState(true)
  const [printTemplate, setPrintTemplate] = useState("standard")
  const [isExecuting, setIsExecuting] = useState(false)

  // Handlers for Upload
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true) }
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false) }
  
  const uploadFiles = async (fileList: FileList | File[]) => {
    if (fileList.length === 0) return
    setIsUploading(true)
    
    const formDataObj = new FormData()
    Array.from(fileList).forEach(file => {
      formDataObj.append("file", file)
    })
    
    try {
      const res = await fetch("/api/v1/ocr/upload", {
        method: "POST",
        headers: { "Authorization": `Bearer ${API_KEY}` },
        body: formDataObj
      })
      const data = await res.json()
      if (data.success && data.files.length > 0) {
        setUploadedFiles(data.files)
        
        // Auto fill OCR Data
        if (data.ocr_results) {
          const parsedData = data.ocr_results.map((r: any) => ({
            invoice_no: r.invoice_no || "",
            invoice_type: r.invoice_type || "vat_electronic_special",
            amount_with_tax: r.amount_with_tax?.toString() || "",
            amount_without_tax: r.amount_without_tax?.toString() || "",
            date: r.date || "",
            tax_rate: r.tax_rate?.toString() || "",
            tax_amount: r.tax_amount?.toString() || "",
            purchaser_name: r.purchaser_name || "",
            items_summary: r.items_summary || "",
            invoice_code: r.invoice_code || "",
            project_name: r.project_name || "",
            original_file_name: r.original_file_name || "",
            new_file_name: `2026_${r.purchaser_name || "公司"}_${r.amount_with_tax || "0"}.pdf`
          }))
          setInvoicesData(parsedData)
          setCurrentIndex(0)
          
          const allTags = data.ocr_results.flatMap((r: any) => r.auto_tags || [])
          setTags(Array.from(new Set(allTags)))
          
          setPendingFiles([])
          toast.success(`解析成功，共解析 ${data.files.length} 张发票`)
        }
      } else {
        toast.error("上传失败：" + data.error)
      }
    } catch (err) {
      console.error("Upload failed", err)
      toast.error("网络错误，文件上传失败")
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setPendingFiles(prev => [...prev, ...Array.from(e.dataTransfer.files!)])
    }
  }
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setPendingFiles(prev => [...prev, ...Array.from(e.target.files!)])
    }
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / 1048576).toFixed(1) + " MB"
  }

  const handleAddTag = async () => {
    if (!newTag.trim() || tags.includes(newTag.trim())) return
    const newTags = [...tags, newTag.trim()]
    setTags(newTags)
    setNewTag("")
    setIsAddingTag(false)
    
    // Sync Tags API
    try {
      await fetch("/api/v1/inbox/tags", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${API_KEY}` },
        body: JSON.stringify({ tags: newTags })
      })
    } catch (e) {
      console.error(e)
    }
  }

  const handleStartWorkflow = async () => {
    if (uploadedFiles.length === 0) {
      toast.error("请先上传发票文件")
      return
    }
    setIsExecuting(true)
    try {
      const res = await fetch("/api/v1/workflow/start", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${API_KEY}` },
        body: JSON.stringify({
          files: uploadedFiles,
          invoicesData,
          inbox: targetInbox,
          tags,
          enablePrint,
          printTemplate
        })
      })
      const data = await res.json()
      if (data.success) {
        toast.success(data.message || "任务已成功提交", {
          position: "top-center",
          className: "bg-green-50 text-green-700 border-green-200"
        })
        window.location.href = "/invoices"
      }
    } catch (err) {
      toast.error("任务启动失败")
    } finally {
      setIsExecuting(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-[#F7F9FA] rounded-[16px] shadow-[0_0_40px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden relative">
      
      {/* Header Breadcrumbs */}
      <div className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 shrink-0 z-10">
        <div className="flex items-center gap-4 text-sm font-medium text-gray-500">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="text-gray-400 hover:text-gray-600 rounded-full h-8 w-8 -ml-2 mr-2">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <span>总控制台</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 font-bold">智能发票处理</span>
        </div>
      </div>

      {/* Main Content: 12-column grid */}
      <div className="flex flex-1 overflow-hidden relative">
        <div className="grid grid-cols-12 w-full h-full">
          
          {/* Left Column (7/12) */}
          <div className="col-span-7 bg-white h-full overflow-y-auto custom-scrollbar border-r border-gray-100">
            <div className="p-8 pb-32 space-y-8">
              
              {/* 1. Multi-modal Upload */}
              <div className="space-y-3">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-[#45C9A8] rounded-full"></div> 数据投喂与数据源
                </h2>
                
                {uploadedFiles.length === 0 ? (
                  <div className="space-y-3">
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`h-[140px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                        isDragging ? "border-[#45C9A8] bg-[#F0FDFA]" : "border-[#E8EDF0] bg-[#F0FDFA] hover:border-[#45C9A8] hover:border-2"
                      }`}
                    >
                      <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileSelect} accept="image/*,application/pdf,application/zip" />
                      
                      {isUploading ? (
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="h-8 w-8 text-[#45C9A8] animate-spin" />
                          <span className="text-sm font-medium text-gray-600">正在推入算力集群并执行 OCR...</span>
                        </div>
                      ) : (
                        <>
                          <CloudUpload className={`h-10 w-10 mb-2 transition-colors ${isDragging ? "text-[#45C9A8]" : "text-[#45C9A8]"}`} />
                          <h4 className="text-[15px] font-bold text-gray-900 mb-1">将发票文件拖拽至此，或点击本地上传</h4>
                          <p className="text-xs text-gray-500">支持 PDF / JPG / ZIP 格式，单次最高支持 500 张发票批量解析，支持混贴智能裁切。</p>
                        </>
                      )}
                    </div>
                    {pendingFiles.length > 0 && !isUploading && (
                      <div className="space-y-3 mt-4 border border-gray-100 rounded-xl p-4 bg-gray-50 animate-in fade-in slide-in-from-top-2">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-900 font-bold">待识别清单 ({pendingFiles.length} 张)</span>
                          <button className="text-gray-400 hover:text-red-500 font-medium text-xs" onClick={() => setPendingFiles([])}>
                            [清空列表]
                          </button>
                        </div>
                        <div className="max-h-[120px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                          {pendingFiles.map((f, i) => (
                            <div key={i} className="flex items-center justify-between p-2.5 bg-white border border-gray-100 rounded-lg">
                              <div className="flex items-center gap-2 truncate">
                                <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                                <span className="font-medium text-[13px] text-gray-700 truncate">{f.name}</span>
                              </div>
                              <span className="text-xs text-gray-400 shrink-0">{formatSize(f.size)}</span>
                            </div>
                          ))}
                        </div>
                        <Button 
                          className="w-full bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-sm font-bold mt-2 h-10"
                          onClick={() => uploadFiles(pendingFiles)}
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          确认无误，开始智能解析
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 font-medium">已选择 1 个文件</span>
                      <button className="text-blue-500 hover:text-blue-600 font-medium" onClick={() => fileInputRef.current?.click()}>
                        [添加更多]
                      </button>
                      <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileSelect} />
                    </div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 text-green-600 p-1 rounded-full"><Check className="w-4 h-4" /></div>
                        <span className="font-medium text-[15px] text-gray-900">{uploadedFiles.length === 1 ? uploadedFiles[0].name : `已选 ${uploadedFiles.length} 张发票`}</span>
                        <span className="text-sm text-gray-500">{formatSize(uploadedFiles.reduce((acc, f) => acc + f.size, 0))}</span>
                      </div>
                      <button className="text-gray-400 hover:text-red-500 transition-colors" onClick={() => {setUploadedFiles([]); setInvoicesData([]); setCurrentIndex(0)}}>
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 1.5 Pagination Carousel */}
              {uploadedFiles.length > 0 && (
                <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300 mb-4">
                  <Button variant="ghost" size="sm" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>
                    <ChevronLeft className="w-4 h-4 mr-1" /> 上一张
                  </Button>
                  <div className="text-sm font-bold text-gray-700">
                    当前第 <span className="text-[#45C9A8] text-lg mx-1">{currentIndex + 1}</span> / {uploadedFiles.length} 张发票
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setCurrentIndex(Math.min(uploadedFiles.length - 1, currentIndex + 1))} disabled={currentIndex === uploadedFiles.length - 1}>
                    下一张 <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              )}

              {/* 2. OCR Summary Card */}
              {uploadedFiles.length > 0 && uploadedFiles[currentIndex] && (
                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="bg-gray-50 px-5 py-3 border-b flex justify-between items-center">
                    <span className="font-bold text-gray-800 text-[15px]">识别结果 (第 {currentIndex + 1} / {uploadedFiles.length} 张发票)</span>
                    <Button size="sm" className="bg-[#45C9A8] hover:bg-[#3ba88d] text-white h-8 text-xs font-bold">
                      批量上传全部
                    </Button>
                  </div>
                  <div className="p-5 bg-white relative">
                    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#45C9A8]"></div>
                    <div className="pl-2 space-y-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                        <FileText className="w-4 h-4" /> 当前解析：{uploadedFiles[currentIndex]?.name}
                      </div>
                      <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">发票号码</div>
                          <div className="font-mono text-sm font-bold text-gray-900">{formData.invoice_no || "-"}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">发票类型</div>
                          <div className="text-sm font-bold text-gray-900 truncate" title={getInvoiceTypeName(formData.invoice_type)}>{getInvoiceTypeName(formData.invoice_type) || "-"}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">价税合计 (含税)</div>
                          <div className="font-mono text-sm font-bold text-[#45C9A8]">¥{formData.amount_with_tax || "-"}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500 mb-1">开票日期</div>
                          <div className="font-mono text-sm font-bold text-gray-900">{formData.date || "-"}</div>
                        </div>
                      </div>
                      <div className="text-sm flex gap-2">
                        <span className="text-gray-500 shrink-0">费用项目：</span>
                        <span className="font-medium text-gray-900 bg-gray-100 px-2 py-0.5 rounded">{formData.items_summary || "-"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Structured Verification Form */}
              <div className="space-y-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-[#45C9A8] rounded-full"></div> 结构化人工复核
                </h2>
                
                <div className="grid grid-cols-2 gap-x-6 gap-y-5 p-6 border border-gray-100 rounded-xl bg-gray-50/30">
                  <div className="col-span-2 space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">发票号码 <span className="text-red-500">*</span></label>
                    <Input className="bg-white border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.invoice_no} onChange={e => updateInvoice("invoice_no", e.target.value)} />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">发票类型 <span className="text-red-500">*</span></label>
                    <Select value={formData.invoice_type} onValueChange={v => updateInvoice("invoice_type", v)}>
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vat_electronic_special">增值税电子专用发票</SelectItem>
                        <SelectItem value="vat_ordinary">增值税普通发票</SelectItem>
                        <SelectItem value="vat_electronic_ordinary">增值税电子普通发票</SelectItem>
                        <SelectItem value="fully_digital">全电发票</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">含税金额 (价税合计) <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">¥</span>
                      <Input className="bg-white pl-8 font-mono border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.amount_with_tax} onChange={e => updateInvoice("amount_with_tax", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">不含税金额 <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">¥</span>
                      <Input className="bg-white pl-8 font-mono border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.amount_without_tax} onChange={e => updateInvoice("amount_without_tax", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">开票日期 <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Input className="bg-white border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.date} onChange={e => updateInvoice("date", e.target.value)} />
                      <CalendarIcon className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">税率 (%) <span className="text-red-500">*</span></label>
                    <Input className="bg-white border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.tax_rate} onChange={e => updateInvoice("tax_rate", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[13px] font-bold text-gray-700 flex items-center gap-1">税额 <span className="text-red-500">*</span></label>
                    <Input className="bg-white border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.tax_amount} onChange={e => updateInvoice("tax_amount", e.target.value)} />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="text-[13px] font-bold text-gray-700">购买方名称</label>
                    <Input className="bg-white border-gray-200 focus-visible:ring-[#45C9A8]" value={formData.purchaser_name} onChange={e => updateInvoice("purchaser_name", e.target.value)} />
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* Right Column (5/12) */}
          <div className="col-span-5 bg-[#F7F9FA] h-full overflow-y-auto custom-scrollbar border-l border-gray-100 shadow-[inset_1px_0_0_rgba(0,0,0,0.02)]">
            <div className="p-6 space-y-6 pb-32">
              
              {/* 1. Inbox & Tags */}
              <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-5">
                <h3 className="text-[15px] font-bold text-gray-900 border-b border-gray-100 pb-3">发票箱归档与自动化分类配置</h3>
                
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700">目标发票箱</label>
                  <Select value={targetInbox} onValueChange={setTargetInbox}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="personal">个人费用池</SelectItem>
                      <SelectItem value="public">企业公共台账</SelectItem>
                      <SelectItem value="project">项目专项报销箱</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-sm font-medium text-gray-700 flex justify-between items-center">
                    自动智能标签 
                    <span className="text-[11px] text-gray-400 font-normal">AI 根据业务摘要自动提取</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag, i) => (
                      <Badge key={i} variant="secondary" className="bg-[#F0FDFA] text-[#2b967b] hover:bg-[#e0fcf4] px-2.5 py-1 text-xs border border-[#45C9A8]/20 flex items-center gap-1">
                        {tag}
                        <X className="w-3 h-3 cursor-pointer opacity-50 hover:opacity-100" onClick={() => setTags(tags.filter(t => t !== tag))} />
                      </Badge>
                    ))}
                    {!isAddingTag ? (
                      <button className="text-xs text-gray-500 hover:text-[#45C9A8] border border-dashed border-gray-300 rounded-full px-3 py-1 flex items-center gap-1 transition-colors" onClick={() => setIsAddingTag(true)}>
                        <Plus className="w-3 h-3" /> 自定义标签
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Input 
                          autoFocus
                          className="h-7 w-24 text-xs px-2" 
                          value={newTag} 
                          onChange={(e) => setNewTag(e.target.value)} 
                          onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                          onBlur={handleAddTag}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 2. Print Config */}
              <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm space-y-4 transition-all">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-gray-900">一键生成电子报销单 PDF</h3>
                  <Switch checked={enablePrint} onCheckedChange={setEnablePrint} className="data-[state=checked]:bg-[#45C9A8]" />
                </div>
                {enablePrint && (
                  <div className="animate-in slide-in-from-top-2 fade-in duration-200 pt-2 space-y-3">
                    <label className="text-sm font-medium text-gray-700">排版模板选择</label>
                    <Select value={printTemplate} onValueChange={setPrintTemplate}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">国标标准报销单</SelectItem>
                        <SelectItem value="feishu">飞书审批流联动模板</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-[13px] text-gray-400 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                      系统将自动对本批次通过的发票进行排版优化，生成符合财务审计标准的单据，供线下一键打印签字。
                    </p>
                  </div>
                )}
              </div>

              {/* 3. Timeline Status */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
                <h3 className="text-[15px] font-bold text-gray-900 mb-6">全链路流转看板</h3>
                <div className="space-y-0 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gray-100 ml-1">
                  {[
                    { name: "待整理", desc: "OCR提取与人工规则核对", status: "current" },
                    { name: "待打印", desc: "自动生成 PDF 电子单据排版", status: "pending" },
                    { name: "待审批", desc: "数据自动推送到飞书审批流", status: "pending" },
                    { name: "待打款", desc: "审批通过，推入 ERP 付款", status: "pending" },
                    { name: "已完成", desc: "资金出账，发票归档", status: "pending" },
                  ].map((step, idx) => (
                    <div key={idx} className="relative flex items-start gap-4 py-3.5">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 shadow-sm mt-0.5 ${
                        step.status === 'current' ? 'bg-[#45C9A8] ring-4 ring-[#45C9A8]/20' : 
                        step.status === 'completed' ? 'bg-[#45C9A8]' : 'bg-white border-2 border-gray-200'
                      }`}>
                        {step.status === 'current' && <div className="w-2 h-2 rounded-full bg-white"></div>}
                        {step.status === 'completed' && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <div>
                        <div className={`text-[15px] font-bold ${step.status === 'current' ? 'text-[#45C9A8]' : 'text-gray-600'}`}>
                          步骤 {idx + 1}：{step.name}
                          {step.status === 'current' && <span className="ml-2 text-[11px] font-normal text-[#45C9A8] border border-[#45C9A8]/30 px-1.5 rounded bg-[#45C9A8]/10">(当前阶段)</span>}
                        </div>
                        <div className="text-[13px] text-gray-500 mt-1">{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. ROI Dashboard */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#EFFFFA] rounded-xl p-5 border border-[#45C9A8]/20 flex flex-col justify-center">
                  <div className="text-[13px] font-bold text-gray-600 mb-1">本次核销总额 (含税)</div>
                  <div className="text-3xl font-black text-gray-900 font-mono tracking-tight transition-all">
                    <span className="text-xl text-gray-500 font-sans mr-1">¥</span>
                    {invoicesData.reduce((sum, inv) => sum + (Number(inv.amount_with_tax) || 0), 0).toFixed(2)}
                  </div>
                </div>
                <div className="bg-[#EFFFFA] rounded-xl p-5 border border-[#45C9A8]/20 flex flex-col justify-center">
                  <div className="text-[13px] font-bold text-gray-600 mb-1">预计节省人工</div>
                  <div className="text-3xl font-black text-[#45C9A8] font-mono tracking-tight transition-all">
                    ~ 5.0 <span className="text-base text-[#2b967b] font-normal font-sans">分钟</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
          
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 px-8 py-5 flex items-center justify-between shrink-0 z-20 absolute bottom-0 left-0 right-0 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 text-[13px] font-medium text-gray-500">
          <span className="relative flex h-2.5 w-2.5 mr-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#45C9A8] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#45C9A8]"></span>
          </span>
          本地环境已就绪，算力网关无排队延迟
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 font-medium text-[14px] h-11 px-5" onClick={() => router.back()} disabled={isExecuting}>
            取消并返回
          </Button>
          <Button variant="outline" className="bg-white border-gray-200 font-medium text-[14px] text-gray-700 h-11 px-5 hover:bg-gray-50" disabled={isExecuting}>
            暂存至草稿箱
          </Button>
          <Button 
            className="bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-md border-none h-11 px-8 text-[15px] font-bold transition-all ml-2" 
            onClick={handleStartWorkflow}
            disabled={isExecuting || uploadedFiles.length === 0}
          >
            {isExecuting ? <><Loader2 className="w-5 h-5 mr-2 animate-spin"/> 正在启动...</> : <><Sparkles className="w-5 h-5 mr-2"/> 确认并进入发票箱</>}
          </Button>
        </div>
      </div>

    </div>
  )
}
