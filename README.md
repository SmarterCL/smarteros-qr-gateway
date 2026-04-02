# QR EcoCupon - Sistema de Acceso y Validación

Gateway de eventos QR para el ecosistema SmarterOS/EcoCupon.

## 🎯 Propósito

- Lectura y validación de códigos QR
- Conexión a Supabase para trazabilidad
- Webhook para integración con Builderbot/WhatsApp
- Orquestación de eventos de cupones

## 🏗️ Arquitectura DDD

```
src/
├── domain/          # Entidades y lógica de negocio pura
├── application/     # Casos de uso y servicios de aplicación
├── infrastructure/  # Implementaciones concretas (Supabase, APIs)
├── interfaces/      # Controladores, presentadores, handlers
└── shared/          # Utilidades compartidas
```

## 🚀 Comandos

```bash
# Desarrollo
pnpm dev

# Build
pnpm build

# Producción
pnpm start

# Lint
pnpm lint
```

## 📦 Variables de Entorno

Crear `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://rjfcmmzjlguiititkmyh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<tu-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

## 🔗 Endpoints API

- `POST /api/scan` - Procesar escaneo de QR
- `GET /api/validate/:code` - Validar código QR
- `POST /api/webhook` - Webhook para Builderbot

## 🦞 Ecosistema

Parte del sistema SmarterOS:
- **ecocupon.cl** - Web principal / Landing
- **ecocanasta.ecocupon.cl** - E-commerce / App
- **qr.ecocupon.cl** - Gateway QR (este proyecto)
