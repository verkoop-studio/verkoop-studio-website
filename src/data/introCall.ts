import type { Bi } from './types'

/** What happens in the first call. Shown on /contact and on the booking page. */
export const introCallTitle: Bi<string> = { nl: 'Wat er in het gesprek gebeurt', en: 'What happens in the call' }

export const introCallSteps: Bi<[string, string][]> = {
  nl: [['Jij vertelt', 'Je deelt je doel en wat vandaag vastloopt.'], ['We kijken samen', 'We bespreken de kansen en wat eerst moet.'], ['Je krijgt een voorstel', 'Met de scope en het budget, zwart op wit.']],
  en: [['You tell us', 'You share your goal and what is stuck today.'], ['We look together', 'We discuss the opportunities and what comes first.'], ['You get a proposal', 'With the scope and the budget, in writing.']],
}
