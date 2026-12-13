import { libraryRecipes } from '../../data/library'
import { updateSettings } from '../../db/settings'
import { BackupSection } from '../components/BackupSection'
import { NumberField } from '../components/NumberField'
import { ScreenHead } from '../components/ScreenHead'
import { SlotEditor } from '../components/SlotEditor'
import { Stepper } from '../components/Stepper'
import { useSettings } from '../hooks'

export const ATTRIBUTION = 'Næringsdata: Matvaretabellen, Mattilsynet (www.matvaretabellen.no)'

export function SettingsScreen() {
  const settings = useSettings()
  if (!settings) return <main className="screen" />

  return (
    <main className="screen">
      <ScreenHead title="Innstillinger" />

      <section className="panel stack">
        <h2 className="panel-title">Mål per dag</h2>
        <NumberField
          label="Proteinmål"
          unit="g"
          value={settings.proteinGoal}
          min={30}
          max={400}
          onSave={(v) => v != null && updateSettings({ proteinGoal: v })}
        />
        <NumberField
          label="Kalorimål"
          unit="kcal"
          value={settings.kcalGoal}
          min={800}
          max={6000}
          allowEmpty
          hint="La feltet stå tomt hvis du ikke vil ha et kalorimål."
          onSave={(v) => updateSettings({ kcalGoal: v })}
        />
      </section>

      <section className="panel stack">
        <h2 className="panel-title">Husstand</h2>
        <div className="row-between">
          <span>Antall personer det lages mat til</span>
          <Stepper
            label="Husstand"
            value={settings.householdSize}
            step={1}
            min={1}
            max={12}
            onChange={(householdSize) => updateSettings({ householdSize })}
          />
        </div>
        <p className="muted small">Bare din egen porsjon teller mot proteinmålet. Handlelisten tar med alle porsjonene.</p>
      </section>

      <h2 className="section-title">Dagsmal</h2>
      <p className="muted small">Måltidene hver dag starter med. Du kan endre enkeltdager fra ukeplanen.</p>
      <SlotEditor slots={settings.slots} onChange={(slots) => updateSettings({ slots })} />

      <h2 className="section-title">Sikkerhetskopi</h2>
      <BackupSection />

      <h2 className="section-title">Om</h2>
      <section className="panel stack small">
        <p>{libraryRecipes.length} oppskrifter i biblioteket. Alle data lagres bare på denne telefonen.</p>
        <p>{ATTRIBUTION}</p>
      </section>
    </main>
  )
}
