"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ListTodo, UserCheck, Building2, FileText } from "lucide-react"

const navigation = [
  { name: "总控制台", href: "/", icon: LayoutDashboard },
  { name: "发票箱/台账", href: "/invoices", icon: FileText },
  { name: "任务中心", href: "/tasks", icon: ListTodo },
  { name: "人工复核", href: "/review", icon: UserCheck },
  { name: "企业后台", href: "/enterprise", icon: Building2 },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-[240px] flex-col border-r bg-white px-3 py-4">
      <div className="mb-8 flex items-center px-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-lg">
          V
        </div>
        <span className="ml-3 text-xl font-bold tracking-tight text-gray-900">INVIO</span>
      </div>

      <nav className="flex-1 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon
                className={`mr-3 h-5 w-5 flex-shrink-0 ${
                  isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-500"
                }`}
                aria-hidden="true"
              />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto px-3 py-4">
        <div className="rounded-lg bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-900">AI 智能额度</p>
          <div className="mt-2 text-xs text-gray-500">本月已处理 328/500 张</div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
            <div className="h-full bg-primary" style={{ width: "65%" }} />
          </div>
        </div>
      </div>
    </div>
  )
}
