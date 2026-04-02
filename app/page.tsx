'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScanResult } from '@/domain/entities'

export default function Home() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [loading, setLoading] = useState(false)

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: 'Error de conexión',
        errorCode: 'NETWORK_ERROR'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-md mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">QR EcoCupon</h1>
          <p className="text-muted-foreground">
            Sistema de validación de cupones y acceso
          </p>
        </div>

        <form onSubmit={handleScan} className="space-y-4">
          <div className="space-y-2">
            <label 
              htmlFor="code" 
              className="text-sm font-medium text-foreground"
            >
              Código QR
            </label>
            <input
              id="code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ingresa el código QR"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={loading || !code}
          >
            {loading ? 'Procesando...' : 'Escanear'}
          </Button>
        </form>

        {result && (
          <div className={`p-4 rounded-lg border ${
            result.success 
              ? 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800' 
              : 'bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800'
          }`}>
            <div className="space-y-2">
              <p className={`font-medium ${
                result.success ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'
              }`}>
                {result.message}
              </p>
              
              {result.qrCode && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Tipo: {result.qrCode.type}</p>
                  <p>Estado: {result.qrCode.status}</p>
                  {result.qrCode.metadata.description && (
                    <p>Descripción: {result.qrCode.metadata.description}</p>
                  )}
                </div>
              )}

              {result.action && (
                <p className="text-sm font-medium">
                  Acción: {result.action.replace('_', ' ')}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="pt-8 border-t">
          <p className="text-xs text-center text-muted-foreground">
            Parte del ecosistema SmarterOS
          </p>
        </div>
      </div>
    </main>
  )
}
