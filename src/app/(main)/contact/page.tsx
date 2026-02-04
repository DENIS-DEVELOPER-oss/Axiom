"use client"

import { useState } from "react"
import { Mail, Phone, MapPin, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4"><span className="gradient-text">Contactanos</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Estamos listos para ayudarte.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="space-y-6">
            {[
              { icon: Mail, label: "Email", value: "info@synialab.com" },
              { icon: Phone, label: "Telefono", value: "+51 999 000 000" },
              { icon: MapPin, label: "Ubicacion", value: "Lima, Peru" },
            ].map((item, i) => (
              <Card key={i}>
                <CardContent className="pt-6 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg gradient-bg flex items-center justify-center shrink-0"><item.icon className="h-5 w-5 text-white" /></div>
                  <div><p className="font-medium text-sm">{item.label}</p><p className="text-sm text-muted-foreground">{item.value}</p></div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="md:col-span-2">
            <Card>
              <CardHeader><CardTitle>Enviar Mensaje</CardTitle><CardDescription>Completa el formulario</CardDescription></CardHeader>
              <CardContent>
                {submitted ? (
                  <div className="text-center py-8">
                    <div className="h-16 w-16 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4"><Send className="h-8 w-8 text-white" /></div>
                    <h3 className="text-lg font-semibold mb-2">Mensaje enviado</h3>
                    <p className="text-muted-foreground">Te responderemos pronto.</p>
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2"><Label>Nombre</Label><Input placeholder="Tu nombre" required /></div>
                      <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="tu@email.com" required /></div>
                    </div>
                    <div className="space-y-2"><Label>Asunto</Label><Input placeholder="Asunto del mensaje" required /></div>
                    <div className="space-y-2"><Label>Mensaje</Label><Textarea placeholder="Escribe tu mensaje..." rows={5} required /></div>
                    <Button type="submit" className="w-full gradient-bg border-0 text-white">Enviar Mensaje <Send className="ml-2 h-4 w-4" /></Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
