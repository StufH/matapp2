import { useEffect, useId, useState } from 'react'
import { backupFileName, exportBackup, importBackup, parseBackup } from '../../db/backup'

type Status = { kind: 'ok' | 'error'; text: string } | null

export function BackupSection() {
  const inputId = useId()
  const [status, setStatus] = useState<Status>(null)
  const [busy, setBusy] = useState(false)
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted, () => setPersisted(null))
  }, [])

  async function makeBackup() {
    setBusy(true)
    setStatus(null)
    try {
      const text = JSON.stringify(await exportBackup())
      const file = new File([text], backupFileName(new Date()), { type: 'application/json' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Matapp-sikkerhetskopi' })
          setStatus({ kind: 'ok', text: 'Sikkerhetskopien er laget.' })
          return
        } catch (e) {
          if ((e as Error).name === 'AbortError') return
        }
      }
      const url = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      setStatus({ kind: 'ok', text: 'Sikkerhetskopien er lastet ned.' })
    } catch {
      setStatus({ kind: 'error', text: 'Kunne ikke lage sikkerhetskopi.' })
    } finally {
      setBusy(false)
    }
  }

  async function restore(file: File | undefined) {
    if (!file) return
    setStatus(null)
    let backup
    try {
      backup = parseBackup(await file.text())
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message })
      return
    }
    if (!window.confirm('Dette erstatter alt i appen. Fortsette?')) return
    setBusy(true)
    try {
      await importBackup(backup)
      setStatus({ kind: 'ok', text: 'Gjenopprettet' })
    } catch {
      setStatus({ kind: 'error', text: 'Gjenopprettingen feilet. Ingenting er endret.' })
    } finally {
      setBusy(false)
    }
  }

  async function askPersist() {
    const ok = await navigator.storage?.persist?.()
    setPersisted(Boolean(ok))
  }

  return (
    <section className="panel stack">
      <p className="small muted">
        Alt du lager ligger bare på denne telefonen. Ta en sikkerhetskopi av og til, og lagre den i Filer eller iCloud.
      </p>
      <div className="button-row">
        <button type="button" className="btn btn-primary" onClick={makeBackup} disabled={busy}>
          Lag sikkerhetskopi
        </button>
        <input
          id={inputId}
          className="sr-only"
          type="file"
          accept="application/json,.json"
          onChange={(e) => {
            restore(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <label htmlFor={inputId} className="btn">
          Gjenopprett
        </label>
      </div>
      {status ? (
        <p className={status.kind === 'error' ? 'notice error' : 'notice'} role="status">
          {status.text}
        </p>
      ) : null}
      <div className="row-between small">
        <span>{persisted == null ? 'Lagring: ukjent' : persisted ? 'Lagring: varig' : 'Lagring: kan slettes av systemet'}</span>
        {persisted === false ? (
          <button type="button" className="btn btn-quiet" onClick={askPersist}>
            Be om varig lagring
          </button>
        ) : null}
      </div>
    </section>
  )
}
