"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Search, RotateCcw, Download, Printer, FileSpreadsheet, Tags, ChevronLeft, ChevronRight, File, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { ExportModal } from "@/components/invoices/export-modal"
import { PrintModal } from "@/components/invoices/print-modal"
import { toast } from "sonner"

function InvoicesContent() {
  const searchParams = useSearchParams()
  const defaultTaskId = searchParams?.get('taskId') || ""
  
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [taskIdFilter, setTaskIdFilter] = useState(defaultTaskId)
  const [exportModalOpen, setExportModalOpen] = useState(false)
  const [printModalOpen, setPrintModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchInvoices = async () => {
    setLoading(true)
    try {
      const queryStr = taskIdFilter ? `taskId=${taskIdFilter}&t=${Date.now()}` : `t=${Date.now()}`
      const res = await fetch(`/api/v1/invoices?${queryStr}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
      const json = await res.json()
      if (json.success) {
        setInvoices(json.data)
      }
    } catch (err) {
      console.error("Failed to fetch invoices", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInvoices()
  }, [taskIdFilter])

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(invoices.map(i => i.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleSelectOne = (checked: boolean, id: string) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id])
    } else {
      setSelectedIds(prev => prev.filter(i => i !== id))
    }
  }

  const handleDelete = async () => {
    if (!confirm(`确定要删除选中的 ${selectedIds.length} 张发票吗？`)) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch("/api/v1/invoices/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds })
      });
      const data = await res.json();
      if (data.success) {
        toast.success("删除成功");
        setSelectedIds([]);
        fetchInvoices();
      } else {
        toast.error("删除失败");
      }
    } catch (error) {
      toast.error("网络错误，删除失败");
    } finally {
      setIsDeleting(false);
    }
  }

  const getInvoiceTypeName = (type: string) => {
    const map: Record<string, string> = {
      vat_electronic_special: "专票",
      vat_ordinary: "普票",
      fully_digital: "全电发票",
      vat_electronic_ordinary: "电子普票"
    }
    return map[type] || type
  }

  const getInvoiceTypeColor = (type: string) => {
    if (type === "vat_electronic_special") return "bg-blue-50 text-blue-600 border-blue-200"
    if (type === "fully_digital") return "bg-purple-50 text-purple-600 border-purple-200"
    return "bg-gray-100 text-gray-600 border-gray-200"
  }

  return (
    <div className="flex flex-col h-full bg-[#F7F9FA]">
      {/* 1. 高级检索区 (Filter Bar) */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm shrink-0 mb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-4">
            {/* Row 1 */}
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">发票号码</label>
                <Input placeholder="请输入精确/模糊发票号" className="h-9 bg-gray-50/50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">购买方抬头</label>
                <Select defaultValue="all">
                  <SelectTrigger className="h-9 bg-gray-50/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部企业主体</SelectItem>
                    <SelectItem value="beijing">北京飞书科技有限公司</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">发票状态</label>
                <Select defaultValue="all">
                  <SelectTrigger className="h-9 bg-gray-50/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="normal">正常</SelectItem>
                    <SelectItem value="abnormal">异常 / 拦截</SelectItem>
                    <SelectItem value="void">作废</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700">关联任务号</label>
                <Input 
                  placeholder="例如：T-20260609-01" 
                  className="h-9 border-[#45C9A8]/30 focus-visible:ring-[#45C9A8]" 
                  value={taskIdFilter}
                  onChange={(e) => setTaskIdFilter(e.target.value)}
                />
              </div>
            </div>
            {/* Row 2 */}
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">开票日期</label>
                <Input placeholder="YYYY-MM-DD ~ YYYY-MM-DD" className="h-9 bg-gray-50/50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">销方名称</label>
                <Input placeholder="请输入销方名称关键字" className="h-9 bg-gray-50/50" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-500">发票类型</label>
                <Select defaultValue="all">
                  <SelectTrigger className="h-9 bg-gray-50/50"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部类型</SelectItem>
                    <SelectItem value="special">专票</SelectItem>
                    <SelectItem value="ordinary">普票</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex flex-col gap-2 shrink-0 pt-6">
            <div className="flex gap-2">
              <Button variant="ghost" className="h-9 text-gray-500 hover:text-gray-900 hover:bg-gray-100">
                <RotateCcw className="w-4 h-4 mr-1.5" /> 重置
              </Button>
              <Button className="h-9 bg-[#45C9A8] hover:bg-[#3ba88d] text-white">
                <Search className="w-4 h-4 mr-1.5" /> 查询
              </Button>
            </div>
            <Button 
              variant="outline" 
              className="h-9 border-gray-200 text-gray-600"
              onClick={() => setExportModalOpen(true)}
            >
              <Download className="w-4 h-4 mr-1.5 text-gray-400" /> 导出 Excel
            </Button>
          </div>
        </div>
      </div>

      {/* 2. 高密度数据表格区 (Data Grid) */}
      <div className="flex-1 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-auto custom-scrollbar">
          <Table className="whitespace-nowrap">
            <TableHeader className="bg-[#F9FAFB] sticky top-0 z-10 shadow-[0_1px_0_#f3f4f6]">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12 text-center pl-4">
                  <Checkbox 
                    checked={invoices.length > 0 && selectedIds.length === invoices.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">发票号码</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">销方名称</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">购买方名称</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs text-right">金额(去税)</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs text-right">税额</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs text-right">价税合计</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">发票类型</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">发票状态</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">开票日期</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs">来源任务</TableHead>
                <TableHead className="font-bold text-gray-700 text-xs sticky right-0 bg-[#F9FAFB] shadow-[-1px_0_0_#f3f4f6]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={12} className="h-64 text-center text-gray-500">
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-[#45C9A8] border-t-transparent rounded-full animate-spin mr-2"></div>
                      正在加载发票数据...
                    </div>
                  </TableCell>
                </TableRow>
              ) : invoices.map((inv, idx) => {
                const isWarningPurchaser = inv.purchaser_name !== "北京飞书科技有限公司"
                return (
                  <TableRow key={inv.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50/30"}>
                    <TableCell className="text-center pl-4">
                      <Checkbox 
                        checked={selectedIds.includes(inv.id)}
                        onCheckedChange={(c) => handleSelectOne(c as boolean, inv.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <button className="text-blue-600 hover:text-blue-800 hover:underline font-mono text-[13px]">{inv.invoice_no}</button>
                    </TableCell>
                    <TableCell className="text-[13px] text-gray-700">{inv.seller_name}</TableCell>
                    <TableCell>
                      <div className={`text-[13px] px-2 py-0.5 rounded inline-block ${isWarningPurchaser ? 'bg-orange-100 text-orange-700 font-medium' : 'text-gray-700'}`}>
                        {inv.purchaser_name}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-[13px] text-gray-600">{inv.amount_without_tax}</TableCell>
                    <TableCell className="text-right font-mono text-[13px] text-gray-600">{inv.tax_amount}</TableCell>
                    <TableCell className="text-right font-mono text-[14px] font-bold text-gray-900">{inv.amount_with_tax}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`font-normal px-2 ${getInvoiceTypeColor(inv.invoice_type)}`}>
                        {getInvoiceTypeName(inv.invoice_type)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {inv.status === "normal" ? (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 border border-green-100 text-green-600 text-xs w-max">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>正常
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs w-max">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>异常
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-[13px] text-gray-500">{inv.date}</TableCell>
                    <TableCell>
                      <Link href={`/tasks/${inv.source_task_id}`} className="flex items-center gap-1.5 text-[13px] text-gray-600 hover:text-[#45C9A8] transition-colors group">
                        <File className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#45C9A8]" />
                        <span className="truncate max-w-[120px]" title={inv.task_name}>{inv.task_name}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="sticky right-0 bg-white/90 backdrop-blur-sm shadow-[-1px_0_0_#f3f4f6]">
                      <div className="flex items-center gap-3">
                        <button className="text-[13px] font-medium text-gray-500 hover:text-[#45C9A8]">查看原图</button>
                        <button className="text-[13px] font-medium text-gray-500 hover:text-[#45C9A8]">一键打印</button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {/* 3. 底部批量操作与分页 (Pagination & Batch Actions) */}
        <div className="h-14 bg-white border-t border-gray-100 px-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            {selectedIds.length > 0 ? (
              <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2">
                <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">已选 <span className="text-[#45C9A8] font-bold mx-0.5">{selectedIds.length}</span> 项</span>
                <Button variant="outline" size="sm" className="h-8 text-xs border-gray-200" onClick={() => setPrintModalOpen(true)}>
                  <Printer className="w-3.5 h-3.5 mr-1.5" /> 批量打印报销单
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs border-gray-200">
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> 批量生成凭证
                </Button>
                <Button variant="outline" size="sm" className="h-8 text-xs border-gray-200">
                  <Tags className="w-3.5 h-3.5 mr-1.5" /> 打标签
                </Button>
                <div className="w-px h-4 bg-gray-200 mx-1"></div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <div className="w-3.5 h-3.5 border-2 border-red-600 border-t-transparent rounded-full animate-spin mr-1.5"></div>
                  ) : (
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> 
                  )}
                  删除选中
                </Button>
              </div>
            ) : (
              <span className="text-sm text-gray-400">请勾选需要批量处理的发票</span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>共 {invoices.length} 条记录</span>
            <Select defaultValue="50">
              <SelectTrigger className="h-8 w-[100px] text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="20">20 条/页</SelectItem>
                <SelectItem value="50">50 条/页</SelectItem>
                <SelectItem value="100">100 条/页</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded" disabled><ChevronLeft className="w-4 h-4" /></Button>
              <Button variant="ghost" size="sm" className="w-8 h-8 rounded bg-gray-100 font-bold">1</Button>
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded"><ChevronRight className="w-4 h-4" /></Button>
            </div>
            <div className="flex items-center gap-2 text-xs">
              前往 <Input className="w-10 h-8 text-center p-0" defaultValue="1" /> 页
            </div>
          </div>
        </div>
      </div>

      {/* 4. 导出预览弹窗 */}
      <ExportModal 
        open={exportModalOpen} 
        onOpenChange={setExportModalOpen} 
        filterParams={{ taskId: taskIdFilter, selectedIds, selectedInvoices: invoices.filter(i => selectedIds.includes(i.id)) }} 
      />

      {/* 5. 批量打印弹窗 */}
      <PrintModal
        open={printModalOpen}
        onOpenChange={setPrintModalOpen}
        selectedIds={selectedIds}
        selectedInvoices={invoices.filter(i => selectedIds.includes(i.id))}
      />
    </div>
  )
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">正在加载页面...</div>}>
      <InvoicesContent />
    </Suspense>
  )
}
