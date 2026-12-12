import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import { useAuth } from '../auth/AuthContext'
import { useEnVivo } from '../../lib/enVivo'
import { listarAvisos, marcarLeido, marcarTodosLeidos, type AvisoCompleto } from './api'
import { haceCuanto, textoAviso } from './textos'
import RamazoVolando from '../ramazos/RamazoVolando'
import { centroDe, type Punto } from '../ramazos/vuelo'
import { buscarRamazo } from '../ramazos/catalogo'

type Llegada = { aviso: AvisoCompleto; emoji: string; desde: Punto; hasta: Punto }

export default function Campana() {
  const ubicacion = useLocation()
  const { sesion } = useAuth()
  const miId = sesion?.user.id ?? ''
  const navegar = useNavigate()
  const [avisos, setAvisos] = useState<AvisoCompleto[] | null>(null)
  const [abierta, setAbierta] = useState(false)
  const [version, setVersion] = useState(0)
  const [llegada, setLlegada] = useState<Llegada | null>(null)
  const [saludo, setSaludo] = useState<AvisoCompleto | null>(null)
  const caja = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const vistos = useRef(new Set<string>())
  const yaCargo = useRef(false)

  useEffect(() => {
    let activo = true
    listarAvisos()
      .then((lista) => {
        if (!activo) return
        const nuevo = yaCargo.current
          ? lista.find((a) => a.tipo === 'ramazo' && !a.leida && !vistos.current.has(a.id))
          : undefined
        lista.forEach((a) => vistos.current.add(a.id))
        yaCargo.current = true
        setAvisos(lista)
        if (nuevo) {
          const hasta = centroDe(boton.current)
          const emoji = buscarRamazo(nuevo.ramazo?.tipo)?.emoji ?? '🌿'
          if (hasta) setLlegada({ aviso: nuevo, emoji, desde: { x: 40, y: window.innerHeight * 0.7 }, hasta })
          else setSaludo(nuevo)
        }
      })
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

  useEffect(() => {
    if (!saludo) return
    const espera = setTimeout(() => setSaludo(null), 6000)
    return () => clearTimeout(espera)
  }, [saludo])

  function aterrizar(aviso: AvisoCompleto) {
    setLlegada(null)
    setSaludo(aviso)
    boton.current?.animate(
      [
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(-22deg) scale(1.2)' },
        { transform: 'rotate(18deg) scale(1.15)' },
        { transform: 'rotate(-10deg) scale(1.05)' },
        { transform: 'rotate(0deg) scale(1)' },
      ],
      { duration: 650, easing: 'ease-out' },
    )
  }

  const sinLeer = avisos?.filter((a) => !a.leida).length ?? 0

  function alternar() {
    if (!abierta) setVersion((v) => v + 1)
    setAbierta(!abierta)
  }

  function abrirAviso(aviso: AvisoCompleto) {
    setAbierta(false)
    setSaludo(null)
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

  const textoSaludo = saludo ? textoAviso(saludo) : null

  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        onClick={alternar}
        title="Avisos"
        aria-label="Avisos"
        className={`relative w-9 h-9 flex items-center justify-center rounded-control text-pendiente hover:text-texto hover:bg-elevada transition cursor-pointer ${abierta ? 'bg-elevada text-texto' : ''}`}
      >
        <Icono icono={Bell} tamano="grande" />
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
              {avisos?.map((a) => {
                const { texto, detalle } = textoAviso(a)
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => abrirAviso(a)}
                      className={`w-full flex gap-3 px-4 py-3 text-left border-b border-borde/60 hover:bg-fondo cursor-pointer ${a.leida ? '' : 'bg-acento/5'}`}
                    >
                      <Avatar usuario={a.actor ?? undefined} nombre={a.actor?.nombre_visible ?? '?'} />
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <p className={`text-sm break-words ${a.leida ? 'text-texto/75' : 'text-texto'}`}>
                          {texto}
                        </p>
                        {detalle && (
                          <p className="text-xs text-texto/60 line-clamp-2 whitespace-pre-line">“{detalle}”</p>
                        )}
                        <p className="text-xs text-pendiente truncate">
                          {a.proyecto?.nombre ?? 'Proyecto'} · {haceCuanto(a.creado_en)}
                        </p>
                      </div>
                      {!a.leida && <span className="w-2 h-2 rounded-full bg-acento shrink-0 mt-1.5" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}

      {saludo && textoSaludo && !abierta && (
        <button
          type="button"
          onClick={() => abrirAviso(saludo)}
          className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] flex gap-3 items-center text-left bg-tarjeta border border-acento/50 rounded-xl px-4 py-3 shadow-2xl shadow-black/40 cursor-pointer hover:bg-fondo"
        >
          <span className="text-3xl leading-none">{buscarRamazo(saludo.ramazo?.tipo)?.emoji ?? '🌿'}</span>
          <span className="flex flex-col gap-0.5 min-w-0">
            <span className="text-sm">{textoSaludo.texto}</span>
            {textoSaludo.detalle && (
              <span className="text-xs text-texto/60 line-clamp-2">“{textoSaludo.detalle}”</span>
            )}
          </span>
        </button>
      )}

      {llegada && (
        <RamazoVolando
          emoji={llegada.emoji}
          desde={llegada.desde}
          hasta={llegada.hasta}
          alTerminar={() => aterrizar(llegada.aviso)}
        />
      )}
    </div>
  )
}
