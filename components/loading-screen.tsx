"use client"

import { useEffect, useState } from "react"
import { MapPin, Navigation } from "lucide-react"

interface LoadingScreenProps {
  message?: string
}

export function LoadingScreen({ message = "Cargando" }: LoadingScreenProps) {
  const [dots, setDots] = useState("")
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."))
    }, 400)

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 0
        return prev + 2
      })
    }, 50)

    return () => {
      clearInterval(dotsInterval)
      clearInterval(progressInterval)
    }
  }, [])

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-emerald-900 to-gray-900 z-50 flex items-center justify-center animate-fade-in">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiMxMGI5ODEiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDE2YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00em0wIDI0YzAtMi4yMSAxLjc5LTQgNC00czQgMS43OSA0IDQtMS43OSA0LTQgNC00LTEuNzktNC00ek0xMiAxNmMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHptMCAyNGMwLTIuMjEgMS43OS00IDQtNHM0IDEuNzkgNCA0LTEuNzkgNC00IDQtNC0xLjc5LTQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />

      <div className="text-center space-y-8 relative z-10">
        {/* Logo/Icon Animation */}
        <div className="relative w-32 h-32 mx-auto">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-spin-slow" />

          {/* Middle pulsing ring */}
          <div className="absolute inset-3 border-4 border-emerald-400/30 rounded-full animate-pulse" />

          {/* Inner spinning ring */}
          <div className="absolute inset-6 border-4 border-transparent border-t-emerald-500 border-r-emerald-400 rounded-full animate-spin" />

          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <MapPin className="w-12 h-12 text-emerald-400 animate-bounce" />
              <div className="absolute -top-1 -right-1">
                <Navigation className="w-6 h-6 text-emerald-300 animate-pulse" />
              </div>
            </div>
          </div>

          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: "3s" }}>
            <div className="absolute top-0 left-1/2 w-3 h-3 bg-emerald-400 rounded-full -translate-x-1/2 animate-pulse" />
          </div>
          <div className="absolute inset-0 animate-spin-reverse" style={{ animationDuration: "4s" }}>
            <div className="absolute bottom-0 left-1/2 w-2 h-2 bg-emerald-300 rounded-full -translate-x-1/2 animate-pulse" />
          </div>
        </div>

        {/* Brand Name */}
        <div className="space-y-2">
          <h1 className="text-5xl font-bold text-white tracking-wider animate-fade-in-up">Ilka Pure</h1>
          <div className="h-1 w-32 bg-gradient-to-r from-transparent via-emerald-400 to-transparent mx-auto animate-pulse" />
        </div>

        {/* Loading Message */}
        <div className="space-y-3">
          <h2 className="text-2xl font-semibold text-emerald-100 animate-pulse">
            {message}
            <span className="inline-block w-12 text-left">{dots}</span>
          </h2>
          <p className="text-sm text-emerald-200/80 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            Preparando el sistema de rastreo GPS
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-80 mx-auto space-y-2">
          <div className="h-2 bg-gray-800/50 rounded-full overflow-hidden backdrop-blur-sm border border-emerald-500/20">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
          <p className="text-xs text-emerald-300/60 font-mono">{progress}%</p>
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-emerald-400/30 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${5 + Math.random() * 10}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
