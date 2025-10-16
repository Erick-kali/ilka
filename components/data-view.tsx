"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Search, Printer, FileSpreadsheet, Users, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { VendorModal } from "@/components/vendor-modal"
import type { Vendor } from "./gps-view"
import vendorsData from "@/data/vendors.json"
import { cn } from "@/lib/utils"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"
import * as XLSX from "xlsx"

export function DataView() {
  const [vendors, setVendors] = useState<Vendor[]>(vendorsData)
  const [searchTerm, setSearchTerm] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null)

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.vendedor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.nick.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.detalle.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAdd = () => {
    setEditingVendor(null)
    setIsModalOpen(true)
  }

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor)
    setIsModalOpen(true)
  }

  const handleDelete = (id: number) => {
    if (confirm("¿Está seguro de eliminar este registro?")) {
      setVendors(vendors.filter((v) => v.id !== id))
    }
  }

  const handleSave = (vendor: Vendor) => {
    if (editingVendor) {
      setVendors(vendors.map((v) => (v.id === vendor.id ? vendor : v)))
    } else {
      const newVendor = { ...vendor, id: Math.max(...vendors.map((v) => v.id)) + 1 }
      setVendors([...vendors, newVendor])
    }
    setIsModalOpen(false)
  }

  const getBatteryColor = (estado: string) => {
    switch (estado) {
      case "verde":
        return "bg-emerald-500 text-white"
      case "amarillo":
        return "bg-yellow-500 text-white"
      case "rojo":
        return "bg-red-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const vendedoresCount = vendors.filter((v) => v.nick === "VENDE").length
  const mercaderistasCount = vendors.filter((v) => v.nick === "MERCA").length

  const handleExportPDF = () => {
    const doc = new jsPDF()

    doc.setFontSize(18)
    doc.setTextColor(16, 185, 129)
    doc.text("Gestión de Datos - Vendedores", 14, 20)

    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`Generado: ${new Date().toLocaleString("es-EC")}`, 14, 28)
    doc.text(
      `Total: ${vendors.length} registros | Vendedores: ${vendedoresCount} | Mercaderistas: ${mercaderistasCount}`,
      14,
      34,
    )

    const tableData = filteredVendors.map((vendor) => [
      vendor.id,
      vendor.nick,
      vendor.vendedor,
      vendor.fecha,
      vendor.oficina,
      `${vendor.bateria}%`,
      vendor.detalle,
      vendor.so,
      vendor.posicion,
    ])

    autoTable(doc, {
      head: [["ID", "Nick", "Vendedor", "Fecha", "Oficina", "Batería", "Detalle", "S.O.", "Posición"]],
      body: tableData,
      startY: 40,
      styles: { fontSize: 7, cellPadding: 1.5 },
      headStyles: { fillColor: [16, 185, 129], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      margin: { top: 40 },
    })

    doc.save(`gestion-datos-${new Date().toISOString().slice(0, 10)}.pdf`)
  }

  const handleExportExcel = () => {
    const excelData = filteredVendors.map((vendor) => ({
      ID: vendor.id,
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

    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(excelData)

    ws["!cols"] = [
      { wch: 8 }, // ID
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

    XLSX.utils.book_append_sheet(wb, ws, "Vendedores")
    XLSX.writeFile(wb, `gestion-datos-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }

  return (
    <div className="h-full flex flex-col bg-[#f5f5f5]">
      <div className="bg-[#e8e8e8] border-b border-gray-300 p-6 animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-2">
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Datos</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-1.5 rounded-full shadow-md animate-scale-in hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
              <span className="text-sm font-semibold">{vendedoresCount} Vendedores</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-500 text-white px-4 py-1.5 rounded-full shadow-md animate-scale-in hover:scale-105 transition-transform">
              <ShoppingCart className="w-4 h-4" />
              <span className="text-sm font-semibold">{mercaderistasCount} Mercaderistas</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600">Administre los registros de vendedores y mercaderistas</p>
      </div>

      <div className="flex-1 overflow-auto p-6 animate-slide-in-up">
        <div className="bg-white rounded-lg border border-gray-300 shadow-sm">
          <div className="p-4 border-b border-gray-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-1 w-full lg:w-auto">
              <Search className="w-4 h-4 text-gray-400" />
              <Input
                placeholder="Buscar por vendedor, nick o detalle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-md bg-white border-gray-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleExportPDF}
                className="gap-2 bg-white hover:bg-emerald-50 hover:text-emerald-600 border-gray-300 transition-all hover:scale-105"
              >
                <Printer className="w-4 h-4" />
                PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleExportExcel}
                className="gap-2 bg-white hover:bg-emerald-50 hover:text-emerald-600 border-gray-300 transition-all hover:scale-105"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Excel
              </Button>
              <Button
                onClick={handleAdd}
                className="gap-2 bg-emerald-500 hover:bg-emerald-600 transition-all hover:scale-105"
              >
                <Plus className="w-4 h-4" />
                Agregar Vendedor
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Nick</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Vendedor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Fecha</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Oficina</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Batería</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Detalle</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">S.O.</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Posición</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredVendors.map((vendor, index) => (
                  <tr
                    key={vendor.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 0.02}s` }}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{vendor.id}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{vendor.nick}</td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate text-gray-700">{vendor.vendedor}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{vendor.fecha}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{vendor.oficina}</td>
                    <td className="px-4 py-3">
                      <div
                        className={cn(
                          "px-3 py-1 rounded text-xs font-semibold inline-block transition-all hover:scale-105",
                          getBatteryColor(vendor.estado),
                        )}
                      >
                        {vendor.bateria}%
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm max-w-xs truncate text-gray-700">{vendor.detalle}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{vendor.so}</td>
                    <td className="px-4 py-3 text-sm font-mono text-xs text-gray-600">{vendor.posicion}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(vendor)}
                          className="h-8 w-8 p-0 hover:bg-emerald-50 hover:text-emerald-600 transition-all hover:scale-110"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(vendor.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 transition-all hover:scale-110"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-gray-200 text-sm text-gray-600 bg-gray-50">
            Mostrando {filteredVendors.length} de {vendors.length} registros
          </div>
        </div>
      </div>

      <VendorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        vendor={editingVendor}
      />
    </div>
  )
}
