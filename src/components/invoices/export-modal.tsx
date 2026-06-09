"use client"

import { useState, useEffect } from "react"
import { Sparkles, AlertTriangle, Download } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface ExportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filterParams: any
}

export function ExportModal({ open, onOpenChange, filterParams }: ExportModalProps) {
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [data, setData] = useState<any>(null)

  useEffect(() => {
    if (open) {
      setLoading(true)
      fetch("/api/v1/invoices/export/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filterParams)
      })
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setData(json.data)
        }
      })
      .finally(() => setLoading(false))
    } else {
      // Reset state on close
      setTimeout(() => {
        setData(null)
        setDownloading(false)
      }, 300)
    }
  }, [open, filterParams])

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const res = await fetch("/api/v1/invoices/export/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filterParams)
      })
      
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        // Extract filename from Content-Disposition if needed, or use a default
        const contentDisposition = res.headers.get("Content-Disposition")
        let filename = "invio_export.xlsx"
        if (contentDisposition) {
          const match = contentDisposition.match(/filename="(.+)"/)
          if (match && match.length === 2) filename = match[1]
        }
        
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)
        
        toast.success("✅ 导出成功")
        onOpenChange(false)
      } else {
        toast.error("导出失败，请重试")
      }
    } catch (err) {
      toast.error("网络错误，导出失败")
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[95vw] sm:!max-w-[95vw] lg:!max-w-[1400px] w-full h-[85vh] p-0 overflow-hidden bg-white rounded-xl shadow-2xl border-0 flex flex-col">
        <DialogHeader className="p-6 pb-4 border-b border-gray-100 flex flex-row items-start justify-between space-y-0 shrink-0">
          <div>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <span className="text-xl">📊</span> 导出数据预览与汇总
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm text-gray-500">
              为您预览本次导出的前 10 条明细数据，完整数据请点击底部下载。
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="p-6 pt-4 bg-[#F7F9FA] flex-1 overflow-hidden flex flex-col">
          {loading || !data ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-500">
              <div className="w-6 h-6 border-2 border-[#45C9A8] border-t-transparent rounded-full animate-spin mb-4"></div>
              正在生成预览报表...
            </div>
          ) : (
            <>
              {/* 模块一：核心汇总统计看板 */}
              <div className="grid grid-cols-4 gap-3 mb-4 shrink-0">
                <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm flex flex-col justify-center">
                  <div className="text-xs text-gray-500 mb-1">总记录数</div>
                  <div className="text-lg font-medium text-gray-900">{data.summary.total_count} <span className="text-sm font-normal text-gray-500">张</span></div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm flex flex-col justify-center">
                  <div className="text-xs text-gray-500 mb-1">成功/有效</div>
                  <div className="text-lg font-medium text-green-500">{data.summary.success_count} <span className="text-sm font-normal text-gray-500">张</span></div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm flex flex-col justify-center">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">失败/风险拦截</div>
                  <div className="text-lg font-medium text-red-500 flex items-center gap-1.5">
                    {data.summary.failed_count} <span className="text-sm font-normal text-gray-500">张</span>
                    {data.summary.failed_count > 0 && <AlertTriangle className="w-4 h-4 text-red-500" />}
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-[#45C9A8]/20 shadow-sm flex flex-col justify-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-[#45C9A8]/5 rounded-bl-full"></div>
                  <div className="text-xs text-[#45C9A8] font-medium mb-1">价税合计总额 (元)</div>
                  <div className="text-2xl font-bold text-[#45C9A8]">¥ {data.summary.total_amount}</div>
                </div>
              </div>

              {/* 模块二：模拟 Excel 数据网格 */}
              <div className="flex-1 bg-white border border-[#E8EDF0] overflow-auto custom-scrollbar relative">
                <table className="w-full text-left border-collapse min-w-max">
                  <thead className="bg-[#F9FAFB] sticky top-0 z-10 shadow-[0_1px_0_#E8EDF0]">
                    <tr>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 w-12 text-center bg-[#F9FAFB]">序号</th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 bg-[#F9FAFB]">原文件名 (Original)</th>
                      <th className="font-medium text-gray-900 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 bg-blue-50/50">
                        <div className="flex items-center gap-1.5">
                          新文件名 (AI 智能重命名) <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        </div>
                      </th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 bg-[#F9FAFB]">发票代码</th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 bg-[#F9FAFB]">发票号码</th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 bg-[#F9FAFB]">项目名称</th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 text-right bg-[#F9FAFB]">金额 (元)</th>
                      <th className="font-medium text-gray-600 text-[13px] border border-[#E8EDF0] px-3 py-2 h-8 text-center bg-[#F9FAFB]">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.preview_list.map((row: any) => (
                      <tr key={row.id} className="hover:bg-blue-50/30">
                        <td className="text-[13px] text-gray-500 border border-[#E8EDF0] px-3 py-1 h-8 text-center">{row.index}</td>
                        <td className="text-[13px] text-gray-500 border border-[#E8EDF0] px-3 py-1 h-8">{row.original_file_name}</td>
                        <td className="text-[13px] font-medium text-gray-900 border border-[#E8EDF0] px-3 py-1 h-8 bg-amber-50/10">{row.new_file_name}</td>
                        <td className="text-[13px] text-gray-600 font-mono border border-[#E8EDF0] px-3 py-1 h-8">{row.invoice_code}</td>
                        <td className="text-[13px] text-gray-600 font-mono border border-[#E8EDF0] px-3 py-1 h-8">{row.invoice_no}</td>
                        <td className="text-[13px] text-gray-600 border border-[#E8EDF0] px-3 py-1 h-8">{row.project_name}</td>
                        <td className="text-[13px] text-gray-900 font-mono text-right border border-[#E8EDF0] px-3 py-1 h-8">{row.amount}</td>
                        <td className="text-[13px] border border-[#E8EDF0] px-3 py-1 h-8 text-center">
                          {row.status === 'normal' ? (
                            <span className="text-green-600">正常</span>
                          ) : (
                            <span className="text-red-500 font-medium flex items-center justify-center gap-1"><AlertTriangle className="w-3 h-3" />异常</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="p-4 border-t border-gray-100 bg-white flex flex-row items-center justify-between sm:justify-between shrink-0">
          <div className="text-[13px] text-gray-500">
            文件格式：.xlsx | 预计文件大小：约 <span className="font-mono">1.2 MB</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={downloading} className="h-9">
              取消
            </Button>
            <Button 
              onClick={handleDownload} 
              disabled={loading || downloading}
              className="h-9 bg-[#45C9A8] hover:bg-[#3ba88d] text-white min-w-[140px]"
            >
              {downloading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  正在生成文件...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" /> 确认下载 Excel
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
