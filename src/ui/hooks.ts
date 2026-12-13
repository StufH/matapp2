import { useLiveQuery } from 'dexie-react-hooks'
import type { Settings } from '../core/types'
import { getSettings } from '../db/settings'

export function useSettings(): Settings | undefined {
  return useLiveQuery(getSettings, [])
}
