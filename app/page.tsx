"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { GPSView } from "@/components/gps-view"
import { DataView } from "@/components/data-view"
import { LoadingScreen } from "@/components/loading-screen"

export default function Home() {
  const [currentView, setCurrentView] = useState<"gps" | "data">("gps")
  const [isLoading, setIsLoading] = useState(false)

  const handleViewChange = (view: "gps" | "data") => {
    if (view !== currentView) {
      setIsLoading(true)
      setTimeout(() => {
        setCurrentView(view)
        setIsLoading(false)
      }, 1500)
    }
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar currentView={currentView} onViewChange={handleViewChange} />
      <main className="flex-1 overflow-hidden relative">
        {isLoading && <LoadingScreen message={currentView === "gps" ? "Cargando GPS" : "Cargando Datos"} />}
        {!isLoading && (
          <div className="h-full animate-fade-in">
            {currentView === "gps" && <GPSView />}
            {currentView === "data" && <DataView />}
          </div>
        )}
      </main>
    </div>
  )
}
