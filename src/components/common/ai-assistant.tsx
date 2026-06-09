"use client"

import { Bot } from "lucide-react"

export function AiAssistant() {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-transform hover:scale-105 hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/20">
        <Bot className="h-6 w-6" />
      </button>
    </div>
  )
}
