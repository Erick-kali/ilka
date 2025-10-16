"use client"

import { useState } from "react"
import { MapPin, Database, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  currentView: "gps" | "data"
  onViewChange: (view: "gps" | "data") => void
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPinned, setIsPinned] = useState(false)

  const menuItems = [
    { id: "gps" as const, icon: MapPin, label: "Ubicación GPS" },
    { id: "data" as const, icon: Database, label: "Gestión de Datos" },
  ]

  return (
    <>
      <div
        className={cn(
          "fixed left-0 top-0 h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 z-50 shadow-xl",
          isOpen || isPinned ? "w-64" : "w-16",
        )}
        onMouseEnter={() => !isPinned && setIsOpen(true)}
        onMouseLeave={() => !isPinned && setIsOpen(false)}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-sidebar-border bg-gradient-to-r from-sidebar to-sidebar-accent">
            <div
              className={cn(
                "flex items-center gap-3 transition-all duration-300",
                !isOpen && !isPinned && "justify-center w-full",
              )}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shadow-lg animate-pulse-slow">
                <MapPin className="w-5 h-5 text-primary-foreground" />
              </div>
              {(isOpen || isPinned) && (
                <div className="animate-fade-in">
                  <span className="text-sidebar-foreground font-bold text-base tracking-wide">Ilka Pure</span>
                  <p className="text-xs text-sidebar-foreground/60">Sistema GPS</p>
                </div>
              )}
            </div>
            {(isOpen || isPinned) && (
              <button
                onClick={() => setIsPinned(!isPinned)}
                className="text-sidebar-foreground hover:text-primary transition-all duration-200 hover:scale-110 hover:rotate-90"
              >
                {isPinned ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}
          </div>

          <nav className="flex-1 p-2">
            {menuItems.map((item, index) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 mb-1 group",
                  currentView === item.id
                    ? "bg-gradient-to-r from-primary to-emerald-600 text-white shadow-lg scale-105"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:scale-105",
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 flex-shrink-0 transition-transform duration-200",
                    currentView === item.id ? "animate-pulse-slow" : "group-hover:scale-110",
                  )}
                />
                {(isOpen || isPinned) && <span className="text-sm font-medium animate-fade-in">{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/30">
            <div
              className={cn(
                "flex items-center gap-3 transition-all duration-300",
                !isOpen && !isPinned && "justify-center",
              )}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-emerald-600 flex items-center justify-center shadow-md animate-pulse-slow">
                <span className="text-xs font-bold text-white">IP</span>
              </div>
              {(isOpen || isPinned) && (
                <div className="flex-1 min-w-0 animate-fade-in">
                  <p className="text-xs font-semibold text-sidebar-foreground truncate">Ilka Pure Admin</p>
                  <p className="text-xs text-sidebar-foreground/60 truncate">admin@ilkapure.com</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={cn("transition-all duration-300", isOpen || isPinned ? "w-64" : "w-16")} />
    </>
  )
}
