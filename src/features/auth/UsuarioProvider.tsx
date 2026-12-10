import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { UsuarioContext } from './UsuarioContext'
import { obtenerUsuario } from './usuarios'
import type { Usuario } from '../../types/db'

type Props = {
  idUsuario: string
  children: ReactNode
}

export default function UsuarioProvider({ idUsuario, children }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)

  const recargar = useCallback(async () => {
    setUsuario(await obtenerUsuario(idUsuario))
  }, [idUsuario])

  useEffect(() => {
    let activo = true
    obtenerUsuario(idUsuario)
      .then((datos) => activo && setUsuario(datos))
      .catch(() => activo && setUsuario(null))
    return () => {
      activo = false
    }
  }, [idUsuario])

  return <UsuarioContext.Provider value={{ usuario, recargar }}>{children}</UsuarioContext.Provider>
}
