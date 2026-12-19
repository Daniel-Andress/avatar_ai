import type { Energy } from '../../../src'
import type { Strings } from '../i18n'

const ENERGIES: readonly Energy[] = ['calm', 'normal', 'lively']

/** The energy choices, labelled in the current language. */
export function energyOptions(t: Strings): { value: Energy; label: string }[] {
  return ENERGIES.map((value) => ({ value, label: t.energy[value] }))
}
