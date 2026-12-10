import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Avatar from '../../components/Avatar'
import { useAuth } from '../auth/AuthContext'
import { useEnVivo } from '../../lib/enVivo'
import { listarAvisos, marcarLeido, marcarTodosLeidos, type AvisoCompleto } from './api'
import { haceCuanto, textoAviso } from './textos'

export default function Campana() {
  const ubicacion = useLocation()
  const { sesion } = useAuth()
  const miId = sesion?.user.id ?? ''
  const navegar = useNavigate()
  const [avisos, setAvisos] = useState<AvisoCompleto[] | null>(null)
  const [abierta, setAbierta] = useState(false)
  const [version, setVersion] = useState(0)
  const caja = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let activo = true
    listarAvisos()
      .then((lista) => activo && setAvisos(lista))
      .catch(() => activo && setAvisos((previos) => previos ?? []))
    return () => {
      activo = false
    }
  }, [ubicacion.key, version])

  useEnVivo(
    `avisos-${miId}`,
    [{ tabla: 'notificaciones', evento: 'INSERT', filtro: `destinatario_id=eq.${miId}` }],
    () => setVersion((v) => v + 1),
  )

  useEffect(() => {
    if (!abierta) return
    function alPresionar(e: MouseEvent) {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierta(false)
    }
    function alTeclear(e: KeyboardEvent) {
      if (e.key === 'Escape') setAbierta(false)
    }
    document.addEventListener('mousedown', alPresionar)
    window.addEventListener('keydown', alTeclear)
    return () => {
      document.removeEventListener('mousedown', alPresionar)
      window.removeEventListener('keydown', alTeclear)
    }
  }, [abierta])

  const sinLeer = avisos?.filter((a) => !a.leida).length ?? 0

  function alternar() {
    if (!abierta) setVersion((v) => v + 1)
    setAbierta(!abierta)
  }

  function abrirAviso(aviso: AvisoCompleto) {
    setAbierta(false)
    if (!aviso.leida) {
      setAvisos((lista) => lista?.map((a) => (a.id === aviso.id ? { ...a, leida: true } : a)) ?? null)
      marcarLeido(aviso.id).catch(() => {})
    }
    if (aviso.proyecto_id) {
      navegar(`/proyecto/${aviso.proyecto_id}${aviso.tarea_id ? `?tarea=${aviso.tarea_id}` : ''}`)
    }
  }

  function leerTodos() {
    setAvisos((lista) => lista?.map((a) => ({ ...a, leida: true })) ?? null)
    marcarTodosLeidos().catch(() => setVersion((v) => v + 1))
  }

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={alternar}
        title="Avisos"
        className={`relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-tarjeta cursor-pointer ${abierta ? 'bg-tarjeta' : ''}`}
      >
        <span className="text-lg leading-none">🔔</span>
        {sinLeer > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-acento text-fondo text-[0.65rem] font-bold flex items-center justify-center">
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </button>

      {abierta && (
        <div className="absolute right-0 top-full mt-2 w-[22rem] max-w-[calc(100vw-2rem)] bg-tarjeta border border-borde rounded-xl shadow-2xl shadow-black/40 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-borde">
            <span className="text-sm font-semibold">Avisos</span>
            {sinLeer > 0 && (
              <button type="button" onClick={leerTodos} className="text-xs text-acento hover:underline cursor-pointer">
                Marcar todas como leídas
              </button>
            )}
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {avisos === null && <p className="px-4 py-6 text-sm text-pendiente text-center">Cargando...</p>}
            {avisos?.length === 0 && (
              <p className="px-4 py-6 text-sm text-pendiente text-center">No tienes avisos.</p>
            )}
            <ul>
              {avisos?.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => abrirAviso(a)}
                    className={`w-full flex gap-3 px-4 py-3 text-left border-b border-borde/60 hover:bg-fondo cursor-pointer ${a.leida ? '' : 'bg-acento/5'}`}
                  >
                    <Avatar usuario={a.actor ?? undefined} nombre={a.actor?.nombre_visible ?? '?'} />
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <p className={`text-sm break-words ${a.leida ? 'text-texto/75' : 'text-texto'}`}>
                        {textoAviso(a.tipo, a.actor?.nombre_visible, a.tarea?.titulo)}
                      </p>
                      {a.mensaje && (
                        <p className="text-xs text-texto/60 line-clamp-2 whitespace-pre-line">“{a.mensaje}”</p>
                      )}
                      <p className="text-xs text-pendiente truncate">
                        {a.proyecto?.nombre ?? 'Proyecto'} · {haceCuanto(a.creado_en)}
                      </p>
                    </div>
                    {!a.leida && <span className="w-2 h-2 rounded-full bg-acento shrink-0 mt-1.5" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
