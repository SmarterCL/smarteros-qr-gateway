import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "QR EcoCupon - Sistema de Validación",
  description: "Gateway de eventos QR para el ecosistema SmarterOS",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
