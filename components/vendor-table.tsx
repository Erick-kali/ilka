"use client"

import type { Vendor } from "./gps-view"
import { cn } from "@/lib/utils"
import { MapPin, Navigation } from "lucide-react"
import { Button } from "@/components/ui/button"

interface VendorTableProps {
  vendors: Vendor[]
  selectedVendor: Vendor | null
  onRowClick: (vendor: Vendor) => void
  onShowRoute: (vendor: Vendor) => void
  activeRouteVendorId: number | null
}

export function VendorTable({
  vendors,
  selectedVendor,
  onRowClick,
  onShowRoute,
  activeRouteVendorId,
}: VendorTableProps) {
  const getBatteryColor = (estado: string) => {
    switch (estado) {
      case "verde":
        return "bg-primary text-primary-foreground"
      case "amarillo":
        return "bg-accent text-accent-foreground"
      case "rojo":
        return "bg-destructive text-destructive-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div className="w-full">
      <table className="w-full">
        <thead className="bg-muted/50 sticky top-0">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">
              <MapPin className="w-4 h-4" />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Nick</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Vendedor</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Fecha</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Oficina</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Batería</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Detalle</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">S.O.</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Posición</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Ruta</th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((vendor) => (
            <tr
              key={vendor.id}
              onClick={() => onRowClick(vendor)}
              className={cn(
                "border-b border-border hover:bg-muted/30 cursor-pointer transition-colors",
                selectedVendor?.id === vendor.id && "bg-muted/50",
              )}
            >
              <td className="px-4 py-3">
                <div className={cn("w-8 h-8 rounded flex items-center justify-center", getBatteryColor(vendor.estado))}>
                  <MapPin className="w-4 h-4" />
                </div>
              </td>
              <td className="px-4 py-3 text-sm font-medium">{vendor.nick}</td>
              <td className="px-4 py-3 text-sm">{vendor.vendedor}</td>
              <td className="px-4 py-3 text-sm">{vendor.fecha}</td>
              <td className="px-4 py-3 text-sm">{vendor.oficina}</td>
              <td className="px-4 py-3">
                <div
                  className={cn("px-3 py-1 rounded text-xs font-semibold inline-block", getBatteryColor(vendor.estado))}
                >
                  {vendor.bateria}%
                </div>
              </td>
              <td className="px-4 py-3 text-sm">{vendor.detalle}</td>
              <td className="px-4 py-3 text-sm">{vendor.so}</td>
              <td className="px-4 py-3 text-sm font-mono text-xs">{vendor.posicion}</td>
              <td className="px-4 py-3">
                <Button
                  size="sm"
                  variant={activeRouteVendorId === vendor.id ? "default" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation()
                    onShowRoute(vendor)
                  }}
                  className="h-8 w-8 p-0"
                >
                  <Navigation className={cn("w-4 h-4", activeRouteVendorId === vendor.id && "animate-pulse")} />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
