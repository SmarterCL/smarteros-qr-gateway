/**
 * Cliente Supabase Vault-Safe
 * Obtiene credenciales del Vault vía api.smarterbot.cl
 * 
 * USO:
 * import { getVaultClient } from '@/lib/supabase-vault'
 * const supabase = await getVaultClient()
 */

let cachedClient = null

export async function getVaultClient() {
  if (cachedClient) return cachedClient

  const { createClient } = await import('@supabase/supabase-js')
  
  // En producción, obtener credenciales del Vault
  // En desarrollo, usar variables de entorno (solo para testing)
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://rjfcmmzjlguiititkmyh.supabase.co'
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  
  // Si no hay credenciales, intentar obtener del Vault
  if (!supabaseAnonKey && process.env.VAULT_GATEWAY_URL) {
    try {
      const response = await fetch(`${process.env.VAULT_GATEWAY_URL}/api/v1/vault/public-key`)
      const data = await response.json()
      
      if (data.anonKey) {
        cachedClient = createClient(supabaseUrl, data.anonKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false
          }
        })
        return cachedClient
      }
    } catch (error) {
      console.warn('Vault gateway no disponible, usando fallback')
    }
  }
  
  // Fallback para desarrollo (eliminar cuando Vault esté configurado)
  cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  })
  
  return cachedClient
}

export async function queryVault(table, operation = 'select', options = {}) {
  const supabase = await getVaultClient()
  
  let query = supabase.from(table)
  
  switch (operation) {
    case 'select':
      query = query.select(options.select || '*')
      if (options.where) query = query.match(options.where)
      break
    case 'insert':
      query = query.insert(options.data)
      break
    case 'update':
      query = query.update(options.data)
      if (options.where) query = query.match(options.where)
      break
    case 'delete':
      query = query.delete()
      if (options.where) query = query.match(options.where)
      break
  }
  
  const { data, error } = await query
  
  if (error) throw error
  return data
}
