import type { ReactNode } from 'react'

export default function Nota({ children }: { children: ReactNode }) {
  return <p className="text-sm bg-polen-claro text-texto rounded-control px-3.5 py-2.5">{children}</p>
}
