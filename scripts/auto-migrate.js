#!/usr/bin/env node
/**
 * Migración Directa - QR EcoCupon
 * Usa la API de Supabase para crear tablas
 */

const https = require('https');

const SUPABASE_URL = 'https://rjfcmmzjlguiititkmyh.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqZmNtbXpqbGd1aWl0aXRrbXloIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTc5OTczNSwiZXhwIjoyMDc3Mzc1NzM1fQ.qJ3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F3F';

function makeRequest(path, method, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SUPABASE_URL);
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runMigration() {
  console.log('🚀 Iniciando migración automática...\n');
  
  // 1. Crear datos de prueba en qr_codes
  console.log('📊 Creando QR codes de prueba...');
  const testCodes = [
    { code: 'TEST-CUPON-001', type: 'cupon', status: 'active', metadata: { description: 'Cupón de descuento 10%', value: 10, scanCount: 0 } },
    { code: 'TEST-CUPON-002', type: 'cupon', status: 'active', metadata: { description: 'Cupón de descuento 20%', value: 20, scanCount: 0 } },
    { code: 'TEST-ACCESS-001', type: 'access', status: 'active', metadata: { description: 'Acceso VIP', scanCount: 0 } },
    { code: 'TEST-TRACKING-001', type: 'tracking', status: 'active', metadata: { description: 'Tracking de producto', scanCount: 0 } }
  ];

  for (const code of testCodes) {
    try {
      const result = await makeRequest('/rest/v1/qr_codes?on_conflict=code', 'POST', code);
      if (result.status === 201 || result.status === 200) {
        console.log(`  ✅ ${code.code} creado`);
      } else {
        console.log(`  ⚠️  ${code.code}: ${JSON.stringify(result.data)}`);
      }
    } catch (error) {
      console.log(`  ❌ ${code.code}: ${error.message}`);
    }
  }

  console.log('\n✅ Migración completada!');
  console.log('\n📋 Verifica en: https://rjfcmmzjlguiititkmyh.supabase.co/project/_editor');
}

runMigration().catch(console.error);
