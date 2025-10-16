"use client"

import { useEffect, useRef, useState } from "react"
import type { Vendor } from "./gps-view"
import { X, MapPin, Battery, Calendar, Building2, Smartphone, NavigationIcon } from "lucide-react"

interface GoogleMapProps {
  vendors: Vendor[]
  onMarkerClick: (vendor: Vendor) => void
  activeRouteVendorId: number | null
  onRouteComplete: () => void
  selectedVendor: Vendor | null
}

const DESTINATION_POINTS = [
  { lat: -2.1894512, lng: -79.8886765, name: "Centro Comercial Mall del Sol" },
  { lat: -2.1456789, lng: -79.8345678, name: "Terminal Terrestre" },
  { lat: -2.2123456, lng: -79.956789, name: "Aeropuerto José Joaquín de Olmedo" },
  { lat: -2.1555555, lng: -79.8833333, name: "Samborondón" },
  { lat: -2.2055555, lng: -79.8866666, name: "Terminal de Guayaquil" },
  { lat: -2.1444444, lng: -79.9111111, name: "Alborada" },
  { lat: -2.1833333, lng: -79.9027777, name: "Urdesa" },
  { lat: -2.1722222, lng: -79.8388888, name: "Durán" },
]

export function GoogleMap({
  vendors,
  onMarkerClick,
  activeRouteVendorId,
  onRouteComplete,
  selectedVendor,
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any | null>(null)
  const markersRef = useRef<Map<number, any>>(new Map())
  const routeLayerRef = useRef<any | null>(null)
  const checkpointMarkerRef = useRef<any | null>(null)
  const [currentDestinationIndex, setCurrentDestinationIndex] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const [showDialog, setShowDialog] = useState(false)
  const markerPositionsRef = useRef<Map<number, { lat: number; lng: number; targetLat: number; targetLng: number }>>(
    new Map(),
  )

  useEffect(() => {
    if (selectedVendor) {
      setShowDialog(true)
    }
  }, [selectedVendor])

  useEffect(() => {
    const loadLeaflet = async () => {
      if (typeof window === "undefined") return

      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
        link.crossOrigin = ""
        document.head.appendChild(link)
      }

      if (!(window as any).L) {
        await new Promise<void>((resolve) => {
          const script = document.createElement("script")
          script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
          script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
          script.crossOrigin = ""
          script.onload = () => resolve()
          document.head.appendChild(script)
        })
      }

      if (!(window as any).L.Routing) {
        const routingCSS = document.createElement("link")
        routingCSS.rel = "stylesheet"
        routingCSS.href = "https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.css"
        document.head.appendChild(routingCSS)

        await new Promise<void>((resolve) => {
          const script = document.createElement("script")
          script.src = "https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.js"
          script.onload = () => resolve()
          document.head.appendChild(script)
        })
      }

      setIsLoaded(true)
    }

    loadLeaflet()
  }, [])

  useEffect(() => {
    if (!isLoaded || !mapRef.current || mapInstanceRef.current) return

    const L = (window as any).L

    const map = L.map(mapRef.current).setView([-2.1709979, -79.9223592], 11)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map
  }, [isLoaded])

  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded) return

    const L = (window as any).L

    vendors.forEach((vendor) => {
      const [targetLat, targetLng] = vendor.posicion.split(",").map(Number)
      const existingMarker = markersRef.current.get(vendor.id)
      const markerColor = vendor.estado === "verde" ? "#10b981" : vendor.estado === "amarillo" ? "#fbbf24" : "#ef4444"

      const icon = L.divIcon({
        className: "custom-marker",
        html: `
          <div class="relative">
            <div class="absolute inset-0 bg-${vendor.estado === "verde" ? "emerald" : vendor.estado === "amarillo" ? "yellow" : "red"}-500 rounded-full animate-ping opacity-40" style="width: 32px; height: 32px; margin: -16px 0 0 -16px;"></div>
            <div style="background-color: ${markerColor}; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3); cursor: pointer; transition: all 0.3s ease; position: relative;" class="hover:scale-110">
              <div class="absolute inset-0 rounded-full bg-white opacity-20 animate-pulse"></div>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      })

      if (existingMarker) {
        const currentPos = existingMarker.getLatLng()
        const steps = 50
        let currentStep = 0

        const animateMarker = () => {
          if (currentStep < steps) {
            currentStep++
            const progress = currentStep / steps
            const easeProgress = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2

            const newLat = currentPos.lat + (targetLat - currentPos.lat) * easeProgress
            const newLng = currentPos.lng + (targetLng - currentPos.lng) * easeProgress

            existingMarker.setLatLng([newLat, newLng])
            existingMarker.setIcon(icon)
            requestAnimationFrame(animateMarker)
          }
        }

        animateMarker()
      } else {
        const marker = L.marker([targetLat, targetLng], { icon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<strong>${vendor.vendedor}</strong><br/>${vendor.detalle}`)
          .on("click", () => onMarkerClick(vendor))

        markersRef.current.set(vendor.id, marker)
      }
    })

    const vendorIds = new Set(vendors.map((v) => v.id))
    markersRef.current.forEach((marker, id) => {
      if (!vendorIds.has(id)) {
        marker.remove()
        markersRef.current.delete(id)
      }
    })
  }, [vendors, onMarkerClick, isLoaded])

  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded || !activeRouteVendorId) {
      if (routeLayerRef.current) {
        routeLayerRef.current.remove()
        routeLayerRef.current = null
      }
      return
    }

    const L = (window as any).L
    const vendor = vendors.find((v) => v.id === activeRouteVendorId)
    if (!vendor) return

    const [lat, lng] = vendor.posicion.split(",").map(Number)
    const destination = DESTINATION_POINTS[currentDestinationIndex]

    if (routeLayerRef.current) {
      routeLayerRef.current.remove()
    }

    const control = L.Routing.control({
      waypoints: [L.latLng(lat, lng), L.latLng(destination.lat, destination.lng)],
      routeWhileDragging: false,
      show: false,
      addWaypoints: false,
      lineOptions: {
        styles: [
          { color: "#3b82f6", opacity: 0.8, weight: 6, className: "animated-route" },
          { color: "#60a5fa", opacity: 0.4, weight: 10, className: "route-glow" },
        ],
      },
      createMarker: () => null,
    }).addTo(mapInstanceRef.current)

    routeLayerRef.current = control

    const timeout = setTimeout(() => {
      setCurrentDestinationIndex((prev) => (prev + 1) % DESTINATION_POINTS.length)
      onRouteComplete()
    }, 15000)

    return () => clearTimeout(timeout)
  }, [activeRouteVendorId, vendors, currentDestinationIndex, isLoaded, onRouteComplete])

  const getBatteryColor = (estado: string) => {
    switch (estado) {
      case "verde":
        return "text-emerald-600 bg-emerald-50"
      case "amarillo":
        return "text-yellow-600 bg-yellow-50"
      case "rojo":
        return "text-red-600 bg-red-50"
      default:
        return "text-gray-600 bg-gray-50"
    }
  }

  return (
    <div className="relative w-full h-full bg-gray-100">
      <div ref={mapRef} className="w-full h-full z-0" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <div className="absolute inset-0 border-4 border-emerald-200 rounded-full animate-ping" />
              <div className="absolute inset-0 border-4 border-transparent border-t-emerald-500 rounded-full animate-spin" />
            </div>
            <p className="text-sm text-gray-600 animate-pulse">Cargando mapa...</p>
          </div>
        </div>
      )}

      {showDialog && selectedVendor && (
        <div className="absolute top-4 right-4 z-[1000] animate-slide-in-right">
          <div className="bg-white rounded-lg shadow-2xl border border-gray-200 w-80 overflow-hidden transform transition-all duration-300 hover:scale-[1.02]">
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 animate-pulse-slow">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">Información del Vendedor</h3>
                  <p className="text-emerald-100 text-xs">Detalles en tiempo real</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDialog(false)
                  onMarkerClick(null as any)
                }}
                className="text-white hover:bg-white/20 rounded-full p-1 transition-all duration-200 hover:rotate-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-emerald-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-emerald-100 rounded-full p-2 mt-0.5">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Nick</p>
                  <p className="text-sm font-bold text-gray-900">{selectedVendor.nick}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-blue-100 rounded-full p-2 mt-0.5">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Vendedor</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedVendor.vendedor}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-purple-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-purple-100 rounded-full p-2 mt-0.5">
                  <Calendar className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Fecha y Hora</p>
                  <p className="text-sm font-medium text-gray-900">{selectedVendor.fecha}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-orange-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-orange-100 rounded-full p-2 mt-0.5">
                  <Building2 className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Oficina</p>
                  <p className="text-sm font-medium text-gray-900">{selectedVendor.oficina}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-yellow-50 transition-all duration-200 hover:scale-[1.02]">
                <div className={`rounded-full p-2 mt-0.5 ${getBatteryColor(selectedVendor.estado)}`}>
                  <Battery className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Batería</p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-900">{selectedVendor.bateria}%</p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getBatteryColor(selectedVendor.estado)}`}
                    >
                      {selectedVendor.estado.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-indigo-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-indigo-100 rounded-full p-2 mt-0.5">
                  <Smartphone className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Detalle</p>
                  <p className="text-sm font-medium text-gray-900">{selectedVendor.detalle}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-pink-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-pink-100 rounded-full p-2 mt-0.5">
                  <Smartphone className="w-4 h-4 text-pink-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Sistema Operativo</p>
                  <p className="text-sm font-medium text-gray-900">{selectedVendor.so}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-teal-50 transition-all duration-200 hover:scale-[1.02]">
                <div className="bg-teal-100 rounded-full p-2 mt-0.5">
                  <NavigationIcon className="w-4 h-4 text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 font-medium mb-1">Posición GPS</p>
                  <p className="text-xs font-mono text-gray-700 break-all">{selectedVendor.posicion}</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-gray-50 to-emerald-50 border-t border-gray-200">
              <div className="flex items-center justify-center gap-2 text-xs text-gray-600">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="font-medium">Actualización en tiempo real</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
