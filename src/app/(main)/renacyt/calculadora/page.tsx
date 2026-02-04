"use client"

import { useState } from "react"
import { Calculator } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CalculadoraRenacytPage() {
  const [vals, setVals] = useState({ q1: 0, q2: 0, q3: 0, q4: 0, libros: 0, capitulos: 0, patentes: 0 })
  const [nivel, setNivel] = useState("")

  const calcular = () => {
    const p = vals.q1 * 8 + vals.q2 * 6 + vals.q3 * 4 + vals.q4 * 2 + vals.libros * 4 + vals.capitulos * 2 + vals.patentes * 10
    if (p >= 36) setNivel("Nivel I - Maria Rostworowski")
    else if (p >= 24) setNivel("Nivel II")
    else if (p >= 16) setNivel("Nivel III")
    else if (p >= 8) setNivel("Nivel IV")
    else if (p >= 4) setNivel("Nivel V")
    else if (p >= 2) setNivel("Nivel VI")
    else if (p >= 1) setNivel("Nivel VII")
    else setNivel("No califica")
  }

  const total = vals.q1 * 8 + vals.q2 * 6 + vals.q3 * 4 + vals.q4 * 2 + vals.libros * 4 + vals.capitulos * 2 + vals.patentes * 10

  return (
    <div className="py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Calculadora <span className="gradient-text">RENACYT</span></h1>
          <p className="text-muted-foreground">Estima tu nivel de investigador segun CONCYTEC</p>
        </div>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5" /> Calcula tu Puntaje</CardTitle><CardDescription>Ingresa tu produccion cientifica</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: "q1", label: "Articulos Q1 (8 pts)" }, { key: "q2", label: "Articulos Q2 (6 pts)" },
                { key: "q3", label: "Articulos Q3 (4 pts)" }, { key: "q4", label: "Articulos Q4 (2 pts)" },
                { key: "libros", label: "Libros (4 pts)" }, { key: "capitulos", label: "Capitulos (2 pts)" },
              ].map(({ key, label }) => (
                <div key={key} className="space-y-2">
                  <Label>{label}</Label>
                  <Input type="number" min="0" value={vals[key as keyof typeof vals]} onChange={(e) => setVals({ ...vals, [key]: Number(e.target.value) })} />
                </div>
              ))}
              <div className="space-y-2 col-span-2"><Label>Patentes (10 pts)</Label><Input type="number" min="0" value={vals.patentes} onChange={(e) => setVals({ ...vals, patentes: Number(e.target.value) })} /></div>
            </div>
            <Button onClick={calcular} className="w-full gradient-bg border-0 text-white">Calcular Nivel</Button>
            {nivel && (
              <div className="mt-4 p-4 rounded-lg bg-muted text-center">
                <p className="text-sm text-muted-foreground mb-1">Tu nivel estimado:</p>
                <p className="text-xl font-bold gradient-text">{nivel}</p>
                <p className="text-sm text-muted-foreground mt-2">Puntaje: {total} puntos</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
