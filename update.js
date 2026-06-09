const fs = require('fs');
let content = fs.readFileSync('src/app/tasks/create/page.tsx', 'utf-8');

// 1. Imports
content = content.replace('Calendar as CalendarIcon } from "lucide-react"', 'Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"');

// 2. States
content = content.replace(
  /const \[uploadedFile.*?isUploading\(false\)/s,
  `const [uploadedFiles, setUploadedFiles] = useState<any[]>([])
  const [isUploading, setIsUploading] = useState(false)`
);
content = content.replace(
  /const \[formData, setFormData\] = useState\(\{[\s\S]*?\}\)/,
  `const [invoicesData, setInvoicesData] = useState<any[]>([])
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
  }`
);

// 3. uploadFiles
content = content.replace(
  /setUploadedFile.*?toast\.success\("解析成功，数据已自动回填"\).*?\}/s,
  `setUploadedFiles(data.files)
        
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
            items_summary: r.items_summary || ""
          }))
          setInvoicesData(parsedData)
          setCurrentIndex(0)
          
          const allTags = data.ocr_results.flatMap((r: any) => r.auto_tags || [])
          setTags(Array.from(new Set(allTags)))
          
          setPendingFiles([])
          toast.success(\`解析成功，共解析 \${data.files.length} 张发票\`)
        }
      }`
);

// Submit handler update
content = content.replace(/file_id: uploadedFile\.id,\s*formData,/, 'files: uploadedFiles,\n          invoicesData,');
content = content.replace(/!uploadedFile/g, 'uploadedFiles.length === 0');

// Dropzone UI
content = content.replace(
  /\{uploadedFile\.name\}/g,
  '{uploadedFiles.length === 1 ? uploadedFiles[0].name : `已选 ${uploadedFiles.length} 张发票`}'
);
content = content.replace(
  /formatSize\(uploadedFile\.size\)/,
  '{formatSize(uploadedFiles.reduce((acc, f) => acc + f.size, 0))}'
);
content = content.replace(
  /setUploadedFile\(null\); setFormData\(\{[^\}]+\}\)/,
  'setUploadedFiles([]); setInvoicesData([]); setCurrentIndex(0)'
);

// Pagination & OCR Summary
content = content.replace(/\{uploadedFile && \(/g, '{uploadedFiles.length > 0 && uploadedFiles[currentIndex] && (');
content = content.replace(/识别结果 \(1 张发票\)/, '识别结果 (第 {currentIndex + 1} / {uploadedFiles.length} 张发票)');

const summaryCardPattern = /\{\/\* 2\. OCR Summary Card \*\/\}/;
content = content.replace(summaryCardPattern, `{/* 1.5 Pagination Carousel */}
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

              {/* 2. OCR Summary Card */}`);

content = content.replace(/当前解析：\{[^\}]+\}/, '当前解析：{uploadedFiles[currentIndex]?.name}');

// Forms onChange
content = content.replace(/setFormData\(\{\.\.\.formData,\s*([^:]+):\s*e\.target\.value\}\)/g, 'updateInvoice("$1", e.target.value)');
content = content.replace(/setFormData\(\{\.\.\.formData,\s*invoice_type:\s*v\}\)/, 'updateInvoice("invoice_type", v)');

// ROI Dashboard
content = content.replace(
  /\{formData\.amount_with_tax \|\| "0\.00"\}/,
  '{invoicesData.reduce((sum, inv) => sum + (Number(inv.amount_with_tax) || 0), 0).toFixed(2)}'
);

fs.writeFileSync('src/app/tasks/create/page.tsx', content);
console.log('Update complete!');
