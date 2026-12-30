import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import Avatar from '../../components/Avatar'
import Icono from '../../components/Icono'
import IconoAviso from './IconoAviso'
import ImagenRamazo from '../ramazos/ImagenRamazo'
import { useAuth } from '../auth/AuthContext'
import { useEnVivo } from '../../lib/enVivo'
import { listarAvisos, marcarLeido, marcarTodosLeidos, type AvisoCompleto } from './api'
import { haceCuanto, textoAviso } from './textos'
import RamazoVolando from '../ramazos/RamazoVolando'
import { centroDe, sinMovimiento, type Punto } from '../ramazos/vuelo'

type Llegada = { aviso: AvisoCompleto; tipo: string; desde: Punto; hasta: Punto }

function sacudir(campana: HTMLElement | null, contador: HTMLElement | null) {
  if (sinMovimiento()) return
  campana?.animate(
    [
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(18deg)' },
      { transform: 'rotate(-14deg)' },
      { transform: 'rotate(10deg)' },
      { transform: 'rotate(-6deg)' },
      { transform: 'rotate(0deg)' },
    ],
    { duration: 700, easing: 'ease-out' },
  )
  contador?.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(0.9)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }],
    { duration: 500, easing: 'ease-out' },
  )
}

function esDeHoy(instante: string) {
  return new Date(instante).toDateString() === new Date().toDateString()
}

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
  const campana = useRef<HTMLSpanElement>(null)
  const contador = useRef<HTMLSpanElement>(null)
  const anterior = useRef<number | null>(null)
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
          const tipo = nuevo.ramazo?.tipo ?? 'ramita'
          if (hasta) setLlegada({ aviso: nuevo, tipo, desde: { x: 60, y: window.innerHeight * 0.75 }, hasta })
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
    sacudir(campana.current, contador.current)
  }

  const sinLeer = avisos?.filter((a) => !a.leida).length ?? 0

  useEffect(() => {
    if (avisos === null) return
    const previo = anterior.current
    anterior.current = sinLeer
    if (previo !== null && sinLeer > previo && !llegada) sacudir(campana.current, contador.current)
  }, [avisos, sinLeer, llegada])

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
  const grupos = avisos
    ? [
        { titulo: 'Hoy', lista: avisos.filter((a) => esDeHoy(a.creado_en)) },
        { titulo: 'Antes', lista: avisos.filter((a) => !esDeHoy(a.creado_en)) },
      ].filter((g) => g.lista.length > 0)
    : []

  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        onClick={alternar}
        title="Avisos"
        aria-label={sinLeer > 0 ? `Avisos, ${sinLeer} sin leer` : 'Avisos'}
        aria-expanded={abierta}
        className={`presionable relative w-10 h-10 flex items-center justify-center rounded-full ${abierta ? 'bg-corteza text-tarjeta' : 'hover:bg-corteza hover:text-tarjeta'}`}
      >
        <span ref={campana} className="inline-flex origin-top">
          <Icono icono={Bell} tamano="grande" />
        </span>
        {sinLeer > 0 && (
          <span
            ref={contador}
            className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-acento text-tarjeta text-xs leading-none font-bold tabular-nums flex items-center justify-center"
          >
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </button>

      {abierta && (
        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-(--alto-encabezado) sm:top-full sm:mt-3 sm:w-[25rem] bg-tarjeta rounded-panel shadow-panel overflow-hidden origin-top-right animate-entrar">
          <div className="flex items-center justify-between gap-3 px-5 h-15">
            <span className="flex items-baseline gap-2.5">
              <span className="font-titulo text-xl font-bold">Avisos</span>
              {sinLeer > 0 && (
                <span className="text-sm font-semibold text-acento">
                  {sinLeer} {sinLeer === 1 ? 'nuevo' : 'nuevos'}
                </span>
              )}
            </span>
            {sinLeer > 0 && (
              <button type="button" onClick={leerTodos} className="enlace text-sm">
                Marcar todo como leído
              </button>
            )}
          </div>
          <div className="max-h-[70vh] overflow-y-auto overscroll-contain pb-2">
            {avisos === null && (
              <ul aria-label="Cargando avisos">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex gap-3 px-5 py-3">
                    <span className="w-9 h-9 rounded-full esqueleto shrink-0" />
                    <span className="flex-1 flex flex-col gap-2 pt-1">
                      <span className="h-3 w-4/5 rounded esqueleto" />
                      <span className="h-2.5 w-1/3 rounded esqueleto" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {avisos?.length === 0 && (
              <div className="flex items-center gap-4 px-5 pb-5">
                <ImagenRamazo tipo="ramita" tamano="grande" decorativa />
                <div>
                  <p className="text-lg font-bold">Estás al día</p>
                  <p className="text-sm">
                    Aquí verás cuando te asignen algo, te pidan tu opinión o te lancen un ramazo.
                  </p>
                </div>
              </div>
            )}
            {grupos.map((g) => (
              <section key={g.titulo}>
                <h3 className="sticky top-0 z-10 px-5 py-1.5 text-sm font-bold text-pendiente bg-tarjeta">
                  {g.titulo}
                </h3>
                <ul className="px-2">
                  {g.lista.map((a) => {
                    const { texto, detalle } = textoAviso(a)
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => abrirAviso(a)}
                          className={`w-full flex gap-3.5 px-3 py-3 text-left rounded-control transition-colors duration-150 hover:bg-elevada focus-visible:-outline-offset-2`}
                        >
                          <span className="relative shrink-0 self-start">
                            <Avatar usuario={a.actor ?? undefined} nombre={a.actor?.nombre_visible ?? '?'} />
                            <span className="absolute -bottom-1 -right-1.5">
                              <IconoAviso tipo={a.tipo} tipoRamazo={a.ramazo?.tipo} />
                            </span>
                          </span>
                          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <span className={`break-words leading-snug ${a.leida ? 'text-pendiente' : 'font-semibold'}`}>
                              {texto}
                            </span>
                            {detalle && (
                              <span className="text-sm line-clamp-2 whitespace-pre-line">“{detalle}”</span>
                            )}
                            <span className="text-sm text-pendiente truncate">
                              {a.proyecto?.nombre ?? 'Proyecto'}, {haceCuanto(a.creado_en)}
                            </span>
                          </span>
                          {!a.leida && (
                            <span className="w-2.5 h-2.5 rounded-full bg-acento-vivo shrink-0 mt-1.5" />
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}

      {saludo && textoSaludo && !abierta && (
        <button
          type="button"
          onClick={() => abrirAviso(saludo)}
          className="presionable absolute right-0 top-full mt-3 w-80 max-w-[calc(100vw-1.5rem)] flex gap-4 items-center text-left bg-polen text-corteza rounded-[26px_6px_26px_26px] px-5 py-4 shadow-panel origin-top-right animate-entrar"
        >
          <ImagenRamazo tipo={saludo.ramazo?.tipo} decorativa />
          <span className="flex flex-col gap-0.5 min-w-0">
            <span className="font-bold leading-snug">{textoSaludo.texto}</span>
            {textoSaludo.detalle && (
              <span className="text-sm line-clamp-2">“{textoSaludo.detalle}”</span>
            )}
          </span>
        </button>
      )}

      {llegada && (
        <RamazoVolando
          tipo={llegada.tipo}
          desde={llegada.desde}
          hasta={llegada.hasta}
          alTerminar={() => aterrizar(llegada.aviso)}
        />
      )}
    </div>
  )
}
