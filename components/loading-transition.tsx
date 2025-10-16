"use client"

import { Loader2 } from "lucide-react"

export function LoadingTransition() {
  return (
    <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <Loader2 className="w-12 h-12 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
      </div>
      <div className="mt-6 text-center">
        <h3 className="text-xl font-semibold text-foreground mb-2">Cargando...</h3>
        <p className="text-sm text-muted-foreground">Preparando la vista</p>
      </div>
    </div>
  )
}
