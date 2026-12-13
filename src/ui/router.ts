import { useSyncExternalStore } from 'react'

export type RouteName = 'uke' | 'bibliotek' | 'oppskrift' | 'handleliste' | 'innstillinger'

export type Route = { name: RouteName; params: { id?: string }; query: Record<string, string> }

type RouteInput = Pick<Route, 'name'> & Partial<Route>

const NAMES: readonly RouteName[] = ['uke', 'bibliotek', 'oppskrift', 'handleliste', 'innstillinger']

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '')
  const [path, search = ''] = raw.split('?', 2)
  const [name, id] = path.split('/')
  if (!(NAMES as readonly string[]).includes(name)) return { name: 'uke', params: {}, query: {} }
  const query = Object.fromEntries(new URLSearchParams(search))
  return { name: name as RouteName, params: id ? { id: decodeURIComponent(id) } : {}, query }
}

export function toHash(r: RouteInput): string {
  let hash = `#/${r.name}`
  if (r.params?.id) hash += `/${encodeURIComponent(r.params.id)}`
  const search = new URLSearchParams(r.query ?? {}).toString()
  return search ? `${hash}?${search}` : hash
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

const getHash = () => window.location.hash

let cached: { hash: string; route: Route } | null = null

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  if (!cached || cached.hash !== hash) cached = { hash, route: parseHash(hash) }
  return cached.route
}

export function navigate(r: RouteInput): void {
  window.location.hash = toHash(r)
}
