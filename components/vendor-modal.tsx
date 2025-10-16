"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { X, User, Calendar, Building2, Battery, Smartphone, Activity, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Vendor } from "./gps-view"

interface VendorModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (vendor: Vendor) => void
  vendor: Vendor | null
}

export function VendorModal({ isOpen, onClose, onSave, vendor }: VendorModalProps) {
  const [formData, setFormData] = useState<Vendor>({
    id: 0,
    nick: "",
    vendedor: "",
    fecha: new Date().toISOString().slice(0, 19).replace("T", " "),
    oficina: 1,
    bateria: 100,
    detalle: "",
    so: "",
    posicion: "",
    estado: "verde",
  })

  useEffect(() => {
    if (vendor) {
      setFormData(vendor)
    } else {
      setFormData({
        id: 0,
        nick: "",
        vendedor: "",
        fecha: new Date().toISOString().slice(0, 19).replace("T", " "),
        oficina: 1,
        bateria: 100,
        detalle: "",
        so: "",
        posicion: "",
        estado: "verde",
      })
    }
  }, [vendor, isOpen])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    let estado: "verde" | "amarillo" | "rojo" = "verde"
    if (formData.bateria < 30) estado = "verde"
    else if (formData.bateria < 120) estado = "amarillo"
    else estado = "rojo"

    onSave({ ...formData, estado })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 bg-emerald-500 text-white">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <User className="w-5 h-5" />
              <h2 className="text-xl font-bold">{vendor ? "Editar Vendedor" : "Agregar Vendedor"}</h2>
            </div>
            <p className="text-sm text-emerald-50">
              {vendor ? "Actualiza la información del vendedor" : "Ingresa la información del nuevo vendedor"}
            </p>
          </div>
          <button onClick={onClose} className="text-white hover:bg-emerald-600 rounded-full p-1 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nick" className="flex items-center gap-2 text-gray-700">
                <User className="w-4 h-4 text-emerald-500" />
                Nick
              </Label>
              <Input
                id="nick"
                value={formData.nick}
                onChange={(e) => setFormData({ ...formData, nick: e.target.value })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="oficina" className="flex items-center gap-2 text-gray-700">
                <Building2 className="w-4 h-4 text-orange-500" />
                Oficina
              </Label>
              <Input
                id="oficina"
                value={formData.oficina}
                onChange={(e) => setFormData({ ...formData, oficina: Number.parseInt(e.target.value) || 1 })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2">
              <Label htmlFor="vendedor" className="flex items-center gap-2 text-gray-700">
                <User className="w-4 h-4 text-emerald-500" />
                Nombre Completo
              </Label>
              <Input
                id="vendedor"
                value={formData.vendedor}
                onChange={(e) => setFormData({ ...formData, vendedor: e.target.value })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fecha" className="flex items-center gap-2 text-gray-700">
                <Calendar className="w-4 h-4 text-purple-500" />
                Fecha y Hora
              </Label>
              <Input
                id="fecha"
                type="datetime-local"
                value={formData.fecha.replace(" ", "T")}
                onChange={(e) => setFormData({ ...formData, fecha: e.target.value.replace("T", " ") })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bateria" className="flex items-center gap-2 text-gray-700">
                <Battery className="w-4 h-4 text-yellow-500" />
                Batería (%)
              </Label>
              <Input
                id="bateria"
                type="number"
                min="0"
                max="100"
                value={formData.bateria}
                onChange={(e) => setFormData({ ...formData, bateria: Number.parseInt(e.target.value) || 0 })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="so" className="flex items-center gap-2 text-gray-700">
                <Smartphone className="w-4 h-4 text-blue-500" />
                Sistema Operativo
              </Label>
              <Input
                id="so"
                value={formData.so}
                onChange={(e) => setFormData({ ...formData, so: e.target.value })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="estado" className="flex items-center gap-2 text-gray-700">
                <Activity className="w-4 h-4 text-emerald-500" />
                Estado
              </Label>
              <Select
                value={formData.estado}
                onValueChange={(value: "verde" | "amarillo" | "rojo") => setFormData({ ...formData, estado: value })}
              >
                <SelectTrigger className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="verde">VENDE</SelectItem>
                  <SelectItem value="amarillo">MERCA</SelectItem>
                  <SelectItem value="rojo">INACTIVO</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2">
              <Label htmlFor="detalle" className="flex items-center gap-2 text-gray-700">
                <FileText className="w-4 h-4 text-pink-500" />
                Detalle
              </Label>
              <Input
                id="detalle"
                value={formData.detalle}
                onChange={(e) => setFormData({ ...formData, detalle: e.target.value })}
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>

            <div className="col-span-1 md:col-span-2 space-y-2">
              <Label htmlFor="posicion" className="text-gray-700">
                Posición (lat,lng)
              </Label>
              <Input
                id="posicion"
                value={formData.posicion}
                onChange={(e) => setFormData({ ...formData, posicion: e.target.value })}
                placeholder="-2.1709979,-79.9223592"
                className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-gray-300 hover:bg-gray-50 bg-transparent"
            >
              Cancelar
            </Button>
            <Button type="submit" className="bg-emerald-500 hover:bg-emerald-600 text-white">
              {vendor ? "Guardar Cambios" : "Agregar Vendedor"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
