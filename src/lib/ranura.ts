import { createContext, useContext } from 'react'

export const RanuraContext = createContext<HTMLElement | null>(null)

export function useRanura() {
  return useContext(RanuraContext)
}
