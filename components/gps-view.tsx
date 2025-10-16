"use client"

import { useEffect, useState } from "react"
import { GoogleMap } from "@/components/google-map"
import { VendorTable } from "@/components/vendor-table"
import { Search, Printer, FileSpreadsheet, Users, ShoppingCart } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import vendorsData from "@/data/vendors.json"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import * as XLSX from "xlsx"

export interface Vendor {
  id: number
  nick: string
  vendedor: string
  fecha: string
  oficina: number
  bateria: number
  detalle: string
  so: string
  posicion: string
  estado: "verde" | "amarillo" | "rojo"
}

export function GPSView() {
  const [vendors, setVendors] = useState<Vendor[]>(vendorsData)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
  const [activeRouteVendorId, setActiveRouteVendorId] = useState<number | null>(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setVendors((prevVendors) =>
        prevVendors.map((vendor) => {
          const batteryChange = Math.floor(Math.random() * 3) - 1
          const newBattery = Math.max(0, Math.min(100, vendor.bateria + batteryChange))

          let newEstado: "verde" | "amarillo" | "rojo" = "verde"
          if (newBattery < 30) newEstado = "verde"
          else if (newBattery < 120) newEstado = "amarillo"
          else newEstado = "rojo"

          const [lat, lng] = vendor.posicion.split(",").map(Number)
          const newLat = lat + (Math.random() - 0.5) * 0.001
          const newLng = lng + (Math.random() - 0.5) * 0.001

          return {
            ...vendor,
            bateria: newBattery,
            estado: newEstado,
            posicion: `${newLat.toFixed(7)},${newLng.toFixed(7)}`,
            fecha: new Date().toISOString().slice(0, 19).replace("T", " "),
          }
        }),
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.vendedor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.nick.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleShowRoute = (vendor: Vendor) => {
    setActiveRouteVendorId(vendor.id === activeRouteVendorId ? null : vendor.id)
    setSelectedVendor(vendor)
  }

  const handleRouteComplete = () => {
    // Keep the route active, just cycle to next destination
  }

  const verdeCount = vendors.filter((v) => v.estado === "verde").length
  const amarilloCount = vendors.filter((v) => v.estado === "amarillo").length
  const rojoCount = vendors.filter((v) => v.estado === "rojo").length
  const vendedoresCount = vendors.filter((v) => v.nick === "VENDE").length
  const mercaderistasCount = vendors.filter((v) => v.nick === "MERCA").length

  const handleExportPDF = () => {
    const doc = new jsPDF()

    // Add title
    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129) // Emerald color
    doc.text("Reporte de Ubicación GPS", 14, 20)

    // Add subtitle with date
    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`Generado: ${new Date().toLocaleString("es-EC")}`, 14, 28)
    doc.text(
      `Total: ${vendors.length} registros | Vendedores: ${vendedoresCount} | Mercaderistas: ${mercaderistasCount}`,
      14,
      34,
    )

    // Prepare table data
    const tableData = filteredVendors.map((vendor) => [
      vendor.nick,
      vendor.vendedor,
      vendor.fecha,
      vendor.oficina,
      `${vendor.bateria}%`,
      vendor.detalle,
      vendor.so,
      vendor.posicion,
    ])

    // Add table
    autoTable(doc, {
      head: [["Nick", "Vendedor", "Fecha", "Oficina", "Batería", "Detalle", "S.O.", "Posición"]],
      body: tableData,
      startY: 40,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [16, 185, 129], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { top: 40 },
    })

    // Save the PDF
    doc.save(`reporte-gps-${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  const handleExportExcel = () => {
    // Prepare data for Excel
    const excelData = filteredVendors.map((vendor) => ({
      Nick: vendor.nick,
      Vendedor: vendor.vendedor,
      Fecha: vendor.fecha,
      Oficina: vendor.oficina,
      "Batería (%)": vendor.bateria,
      Detalle: vendor.detalle,
      "Sistema Operativo": vendor.so,
      Posición: vendor.posicion,
      Estado: vendor.estado,
    }))

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(excelData)

    // Set column widths
    ws["!cols"] = [
      { wch: 10 }, // Nick
      { wch: 40 }, // Vendedor
      { wch: 20 }, // Fecha
      { wch: 10 }, // Oficina
      { wch: 12 }, // Batería
      { wch: 25 }, // Detalle
      { wch: 15 }, // S.O.
      { wch: 25 }, // Posición
      { wch: 10 }, // Estado
    ]

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Vendedores")

    // Save the file
    XLSX.writeFile(wb, `reporte-gps-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  return (
    <div className="h-full flex flex-col bg-[#f5f5f5]">
      <div className="bg-[#e8e8e8] border-b border-gray-300 p-4 animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-800">Ubicación GPS</h1>
            <div className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-1.5 rounded-full shadow-md animate-scale-in hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
              <span className="text-sm font-semibold">{vendedoresCount} Vendedores</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-500 text-white px-4 py-1.5 rounded-full shadow-md animate-scale-in hover:scale-105 transition-transform">
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm font-semibold">{mercaderistasCount} Mercaderistas</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-gray-600">Rangos de evaluación:</span>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse-slow" />
              <span className="text-xs text-gray-700 font-medium">{"< 30"}</span>
              <span className="text-xs text-gray-500">({verdeCount})</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
              <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse-slow" />
              <span className="text-xs text-gray-700 font-medium">{"< 120"}</span>
              <span className="text-xs text-gray-500">({amarilloCount})</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse-slow" />
              <span className="text-xs text-gray-700 font-medium">{"> 120"}</span>
              <span className="text-xs text-gray-500">({rojoCount})</span>
            </div>
          </div>
        </div>
        <div className="text-sm text-gray-600">Guayaquil, Ecuador</div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Map section - 60% width on desktop */}
        <div className="w-full lg:w-[60%] h-96 lg:h-full border-r border-gray-300 animate-slide-in-left">
          <GoogleMap
            vendors={filteredVendors}
            onMarkerClick={setSelectedVendor}
            activeRouteVendorId={activeRouteVendorId}
            onRouteComplete={handleRouteComplete}
          />
        </div>

        {/* Table section - 40% width on desktop */}
        <div className="w-full lg:w-[40%] h-full flex flex-col bg-white animate-slide-in-right">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Buscar..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 bg-white border-gray-300"
                />
              </div>
              <Button
                size="icon"
                variant="outline"
                onClick={handleExportPDF}
                className="shrink-0 bg-white hover:bg-emerald-50 hover:text-emerald-600 border-gray-300 transition-all hover:scale-105"
                title="Exportar a PDF"
              >
                <Printer className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={handleExportExcel}
                className="shrink-0 bg-white hover:bg-emerald-50 hover:text-emerald-600 border-gray-300 transition-all hover:scale-105"
                title="Exportar a Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
              </Button>
            </div>
            <div className="text-sm text-gray-600">
              ({filteredVendors.length} de {vendors.length} datos)
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            <VendorTable
              vendors={filteredVendors}
              selectedVendor={selectedVendor}
              onRowClick={setSelectedVendor}
              onShowRoute={handleShowRoute}
              activeRouteVendorId={activeRouteVendorId}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
