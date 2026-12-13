/** Normaliserer tekst for søk: små bokstaver (norsk), uten mellomrom i endene. */
export function normalize(s: string): string {
  return s.toLocaleLowerCase('nb').trim()
}
