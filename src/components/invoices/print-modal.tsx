"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Printer, X, ChevronDown, ChevronUp } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { toJpeg } from "html-to-image"
import { jsPDF } from "jspdf"

interface PrintModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedIds: string[]
  selectedInvoices?: any[]
}

export function PrintModal({ open, onOpenChange, selectedIds, selectedInvoices }: PrintModalProps) {
  const [loading, setLoading] = useState(true)
  const [printing, setPrinting] = useState(false)
  const [data, setData] = useState<any>(null)
  const [showMoreSettings, setShowMoreSettings] = useState(false)
  const [printImages, setPrintImages] = useState(false)

  useEffect(() => {
    if (open && selectedIds.length > 0) {
      setLoading(true)
      fetch("/api/v1/print/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoice_ids: selectedIds, selectedInvoices })
      })
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setData(json.data)
        }
      })
      .finally(() => setLoading(false))
    }
  }, [open, selectedIds])

  const handlePrint = async () => {
    setPrinting(true)
    try {
      const element = document.getElementById("print-content-area")
      if (!element) {
        toast.error("找不到打印内容区域")
        return
      }

      // Allow UI to update to loading state
      await new Promise(resolve => setTimeout(resolve, 100))

      const imgData = await toJpeg(element, { 
        quality: 0.95,
        backgroundColor: "#ffffff",
        pixelRatio: 2
      })
      
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      })
      
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth
      
      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight)
      pdf.save(`Invio_Reimbursement_${new Date().getTime()}.pdf`)
      
      toast.success("✅ 高清 PDF 生成成功并已开始下载！")
      onOpenChange(false)
    } catch (err) {
      console.error(err)
      toast.error("生成 PDF 失败")
    } finally {
      setPrinting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[1400px] w-[95vw] h-[90vh] p-0 overflow-hidden bg-[#525659] rounded-xl shadow-2xl border-0 flex flex-col md:flex-row [&>button]:hidden">
        
        {/* 左侧：报销单预览区 (70%) */}
        <div className="flex-1 overflow-auto custom-scrollbar relative flex items-start justify-center p-8 bg-[#525659]">
          
          {loading || !data ? (
            <div className="flex flex-col items-center justify-center text-gray-300 h-full">
              <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
              正在合成报销单视图...
            </div>
          ) : (
            <div id="print-content-area" className="bg-white shadow-[0_10px_40px_rgba(0,0,0,0.5)] w-[210mm] min-h-[297mm] mx-auto relative flex flex-col pt-16 pb-12 px-14 transform origin-top md:scale-[0.85] xl:scale-100 shrink-0">
              {/* 水印 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden opacity-[0.03] select-none">
                <div className="text-7xl font-black text-black -rotate-45 whitespace-nowrap">
                  {data.company_name}
                </div>
              </div>

              {/* 标题 */}
              <div className="text-3xl font-bold tracking-[0.5em] text-center mb-10 text-gray-900 border-b-2 border-black pb-2 mx-auto w-max px-8">
                费用报销单
              </div>

              {/* 页眉 */}
              <div className="flex justify-between items-end mb-3 text-sm text-gray-800">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">报销单位：</span>
                  <span className="border-b border-gray-400 min-w-[200px] pb-0.5">{data.company_name}</span>
                </div>
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">部门：</span>
                    <span className="border-b border-gray-400 min-w-[100px] text-center pb-0.5">{data.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">附单据：</span>
                    <span className="border-b border-gray-400 min-w-[50px] text-center pb-0.5">{data.invoice_count}</span>
                    <span>张</span>
                  </div>
                </div>
              </div>

              {/* 核心表格 */}
              <table className="w-full border-collapse border border-gray-800 text-sm mb-4">
                <thead>
                  <tr>
                    <th className="border border-gray-800 py-2 px-3 bg-gray-50 text-center w-[30%] font-semibold">项目 / 费用类别</th>
                    <th className="border border-gray-800 py-2 px-3 bg-gray-50 text-center w-[20%] font-semibold">金额 (元)</th>
                    <th className="border border-gray-800 py-2 px-3 bg-gray-50 text-center w-[50%] font-semibold">摘要 / 备注</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item: any, i: number) => (
                    <tr key={i}>
                      <td className="border border-gray-800 py-3 px-3 text-center">{item.category}</td>
                      <td className="border border-gray-800 py-3 px-3 text-right font-mono">{item.amount}</td>
                      <td className="border border-gray-800 py-3 px-3">{item.remark}</td>
                    </tr>
                  ))}
                  {/* Fill empty rows if less than 4 items to keep table structure */}
                  {Array.from({ length: Math.max(0, 4 - data.items.length) }).map((_, i) => (
                    <tr key={`empty-${i}`}>
                      <td className="border border-gray-800 py-3 px-3 text-center text-transparent">_</td>
                      <td className="border border-gray-800 py-3 px-3 text-right text-transparent">_</td>
                      <td className="border border-gray-800 py-3 px-3 text-transparent">_</td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  <tr>
                    <td className="border border-gray-800 py-3 px-3 text-center font-bold">合计金额 (大写)</td>
                    <td colSpan={2} className="border border-gray-800 py-3 px-4 font-bold tracking-widest text-[15px]">
                      <div className="flex justify-between items-center">
                        <span>⊗ {data.total_amount_upper}</span>
                        <span className="font-mono tracking-normal text-sm font-normal text-gray-700">小写：¥ <span className="font-bold text-gray-900">{data.total_amount_lower}</span></span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* 审批签署框区 */}
              <div className="flex border border-gray-800 border-t-0 text-sm mb-8 h-24">
                <div className="w-[15%] border-r border-gray-800 flex items-center justify-center font-semibold bg-gray-50 text-center p-2">
                  总经理<br/>审批
                </div>
                <div className="w-[35%] border-r border-gray-800 relative">
                  {/* 预留签字虚线 */}
                  <div className="absolute bottom-4 right-4 text-gray-400 font-mono tracking-widest">.......</div>
                </div>
                <div className="w-[15%] border-r border-gray-800 flex items-center justify-center font-semibold bg-gray-50 text-center p-2">
                  董事长<br/>审批
                </div>
                <div className="w-[35%] relative">
                  <div className="absolute bottom-4 right-4 text-gray-400 font-mono tracking-widest">.......</div>
                </div>
              </div>

              {/* 底部签章流转 */}
              <div className="flex justify-between text-sm text-gray-800 mt-auto">
                <div>财务审核：<span className="inline-block w-24 border-b border-gray-400"></span></div>
                <div>部门负责人：<span className="inline-block w-24 border-b border-gray-400"></span></div>
                <div>经办人：<span className="inline-block border-b border-gray-400 font-serif px-2 text-lg italic font-bold tracking-widest text-gray-700">谢子柔</span></div>
                <div>日期：{data.date}</div>
              </div>

              {/* 页码 */}
              <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-gray-400 font-mono">
                1 / 1
              </div>
            </div>
          )}
        </div>

        {/* 右侧：打印设置面板 (30%) */}
        <div className="w-[360px] lg:w-[400px] bg-white border-l border-gray-200 flex flex-col z-10 shrink-0 shadow-[-5px_0_15px_rgba(0,0,0,0.1)]">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              打印设置
            </h2>
            <button onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-gray-600 bg-white p-1 rounded-md shadow-sm border border-gray-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-auto space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">目标打印机</label>
              <Select defaultValue="pdf">
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">导出为 Adobe PDF</SelectItem>
                  <SelectItem value="hp">HP LaserJet 500 Color</SelectItem>
                  <SelectItem value="epson">Epson L3158 Series</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">页面</label>
              <Select defaultValue="all">
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="current">当前页</SelectItem>
                  <SelectItem value="custom">自定义</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">布局</label>
                <Select defaultValue="portrait">
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">纵向</SelectItem>
                    <SelectItem value="landscape">横向</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">颜色</label>
                <Select defaultValue="color">
                  <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="color">彩色</SelectItem>
                    <SelectItem value="bw">黑白</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* 折叠区：更多设置 */}
            <div className="pt-2 border-t border-gray-100">
              <button 
                className="flex items-center text-sm font-medium text-blue-600 hover:text-blue-800 mb-4 transition-colors"
                onClick={() => setShowMoreSettings(!showMoreSettings)}
              >
                更多设置 {showMoreSettings ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
              </button>
              
              {showMoreSettings && (
                <div className="space-y-5 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">纸张尺寸</label>
                    <Select defaultValue="a4">
                      <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="a4">A4 (210 x 297 毫米)</SelectItem>
                        <SelectItem value="a5">A5</SelectItem>
                        <SelectItem value="letter">Letter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">边距</label>
                    <Select defaultValue="default">
                      <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">默认</SelectItem>
                        <SelectItem value="none">无边距</SelectItem>
                        <SelectItem value="minimal">最小</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            {/* 核心开关：打印影像 */}
            <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-lg flex items-center justify-between cursor-pointer" onClick={() => setPrintImages(!printImages)}>
              <div>
                <div className="text-sm font-medium text-gray-900">附带发票影像</div>
                <div className="text-xs text-gray-500 mt-0.5">自动附加发票原件扫描件</div>
              </div>
              <Switch checked={printImages} onCheckedChange={setPrintImages} />
            </div>
          </div>

          <div className="p-5 border-t border-gray-100 bg-gray-50 flex items-center justify-end">
            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1 bg-white h-10" onClick={() => onOpenChange(false)} disabled={printing}>
                取消
              </Button>
              <Button 
                className="flex-1 h-10 bg-[#45C9A8] hover:bg-[#3ba88d] text-white shadow-sm transition-colors" 
                onClick={handlePrint}
                disabled={loading || printing}
              >
                {printing ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    渲染中...
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Printer className="w-4 h-4 mr-2" /> 打印 / 导出
                  </div>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
