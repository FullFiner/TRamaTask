import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, BellRing, CheckCheck } from 'lucide-react'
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
          if (hasta) setLlegada({ aviso: nuevo, tipo, desde: { x: 40, y: window.innerHeight * 0.7 }, hasta })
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
        className={`relative w-9 h-9 flex items-center justify-center rounded-control hover:text-texto hover:bg-elevada transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento ${abierta ? 'bg-elevada text-texto' : 'text-pendiente'}`}
      >
        <span ref={campana} className="inline-flex origin-top">
          <Icono icono={Bell} tamano="grande" />
        </span>
        {sinLeer > 0 && (
          <span
            ref={contador}
            className="absolute -top-1 -right-1 min-w-[1.15rem] h-[1.15rem] px-1 rounded-full bg-linear-to-br from-acento to-violeta text-fondo text-[0.65rem] font-bold flex items-center justify-center shadow-[0_0_0_2px_var(--color-fondo)]"
          >
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </button>

      {abierta && (
        <div className="absolute right-0 top-full mt-2 w-[22rem] max-w-[calc(100vw-2rem)] vidrio border border-borde rounded-tarjeta shadow-nivel-3 overflow-hidden origin-top-right animate-entrar">
          <div className="flex items-center justify-between gap-3 px-4 h-12 border-b border-borde">
            <span className="flex items-center gap-2">
              <span className="font-titulo text-base font-semibold">Avisos</span>
              {sinLeer > 0 && (
                <span className="text-[11px] font-semibold text-acento bg-acento/15 rounded-full px-2 py-0.5">
                  {sinLeer} {sinLeer === 1 ? 'nuevo' : 'nuevos'}
                </span>
              )}
            </span>
            {sinLeer > 0 && (
              <button
                type="button"
                onClick={leerTodos}
                className="flex items-center gap-1.5 text-xs font-medium text-acento rounded-control px-2 py-1 hover:bg-acento/10 transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-acento"
              >
                <Icono icono={CheckCheck} tamano="chico" />
                Marcar todo como leído
              </button>
            )}
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {avisos === null && (
              <ul aria-label="Cargando avisos">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex gap-3 px-4 py-3 animate-pulse">
                    <span className="w-9 h-9 rounded-full bg-elevada shrink-0" />
                    <span className="flex-1 flex flex-col gap-2 pt-1">
                      <span className="h-3 w-4/5 rounded bg-elevada" />
                      <span className="h-2.5 w-1/3 rounded bg-elevada" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {avisos?.length === 0 && (
              <div className="px-6 py-10 flex flex-col items-center text-center gap-2">
                <span className="w-14 h-14 mb-1 rounded-full bg-acento/10 border border-acento/25 text-acento flex items-center justify-center shadow-brillo">
                  <Icono icono={BellRing} tamano="enorme" />
                </span>
                <p className="font-titulo text-base font-semibold">Estás al día</p>
                <p className="text-xs text-pendiente max-w-60">
                  Aquí verás cuando te asignen algo, te pidan tu opinión o te lancen un ramazo.
                </p>
              </div>
            )}
            {grupos.map((g) => (
              <section key={g.titulo}>
                <h3 className="sticky top-0 z-10 px-4 pt-3 pb-1.5 text-[11px] font-sans font-semibold uppercase tracking-wider text-pendiente bg-tarjeta/95 backdrop-blur">
                  {g.titulo}
                </h3>
                <ul className="divide-y divide-borde/50">
                  {g.lista.map((a) => {
                    const { texto, detalle } = textoAviso(a)
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => abrirAviso(a)}
                          className={`w-full flex gap-3 px-4 py-3 text-left transition hover:bg-elevada/60 cursor-pointer outline-none focus-visible:bg-elevada/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-acento/60 ${a.leida ? '' : 'bg-acento/[0.05]'}`}
                        >
                          <span className="relative shrink-0 self-start">
                            <Avatar usuario={a.actor ?? undefined} nombre={a.actor?.nombre_visible ?? '?'} />
                            <span className="absolute -bottom-1 -right-1.5">
                              <IconoAviso tipo={a.tipo} tipoRamazo={a.ramazo?.tipo} />
                            </span>
                          </span>
                          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                            <span className={`text-sm break-words ${a.leida ? 'text-texto/70' : 'text-texto font-medium'}`}>
                              {texto}
                            </span>
                            {detalle && (
                              <span className="text-xs text-texto/60 line-clamp-2 whitespace-pre-line">“{detalle}”</span>
                            )}
                            <span className="text-xs text-pendiente truncate">
                              {a.proyecto?.nombre ?? 'Proyecto'} · {haceCuanto(a.creado_en)}
                            </span>
                          </span>
                          {!a.leida && (
                            <span className="w-2 h-2 rounded-full bg-acento shrink-0 mt-1.5 shadow-[0_0_8px_var(--color-acento)]" />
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
          className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] flex gap-3 items-center text-left vidrio border border-acento/40 rounded-tarjeta px-4 py-3 shadow-nivel-3 cursor-pointer hover:border-acento/70 transition origin-top-right animate-entrar"
        >
          <ImagenRamazo tipo={saludo.ramazo?.tipo} tamano="chico" decorativa />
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
          tipo={llegada.tipo}
          desde={llegada.desde}
          hasta={llegada.hasta}
          alTerminar={() => aterrizar(llegada.aviso)}
        />
      )}
    </div>
  )
}
