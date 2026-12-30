import type { ReactNode } from 'react'

export default function AccionesModal({ children }: { children: ReactNode }) {
  return <div className="flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end pt-1">{children}</div>
}
