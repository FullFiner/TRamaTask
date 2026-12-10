import { useEffect, useRef } from 'react'
import { supabase } from './supabase'

export type Escucha = {
  tabla: string
  evento: 'INSERT' | 'UPDATE' | 'DELETE'
  filtro?: string
  acepta?: (fila: Record<string, unknown>) => boolean
}

const ESPERA_MS = 300
let contador = 0

export function useEnVivo(nombre: string, escuchas: Escucha[], alCambiar: () => unknown) {
  const ultimo = useRef({ escuchas, alCambiar })
  useEffect(() => {
    ultimo.current = { escuchas, alCambiar }
  })

  const firma = escuchas.map((e) => `${e.tabla}:${e.evento}:${e.filtro ?? ''}`).join('|')

  useEffect(() => {
    let espera: ReturnType<typeof setTimeout> | undefined
    let conectado = false

    function avisar() {
      clearTimeout(espera)
      espera = setTimeout(() => {
        Promise.resolve(ultimo.current.alCambiar()).catch(() => {})
      }, ESPERA_MS)
    }

    contador += 1
    const canal = supabase.channel(`${nombre}-${contador}`)
    firma.split('|').forEach((_parte, i) => {
      const escucha = ultimo.current.escuchas[i]
      canal.on(
        'postgres_changes',
        { event: escucha.evento as '*', schema: 'public', table: escucha.tabla, filter: escucha.filtro },
        (cambio) => {
          const fila = (cambio.eventType === 'DELETE' ? cambio.old : cambio.new) as Record<string, unknown>
          const acepta = ultimo.current.escuchas[i]?.acepta
          if (!acepta || acepta(fila)) avisar()
        },
      )
    })
    canal.subscribe((estado) => {
      if (estado !== 'SUBSCRIBED') return
      if (conectado) avisar()
      conectado = true
    })

    window.addEventListener('focus', avisar)
    return () => {
      clearTimeout(espera)
      window.removeEventListener('focus', avisar)
      supabase.removeChannel(canal)
    }
  }, [nombre, firma])
}
