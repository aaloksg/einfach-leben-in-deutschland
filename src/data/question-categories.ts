import type { QuestionCategory } from '../../types/question-answer-key'

// Vuetify colours for the category chips.
// Green and red are deliberately avoided because the quiz uses them to mark correct/wrong answers.
export const QUESTION_CATEGORY_COLORS: Record<QuestionCategory, string> = {
  // Neutral grey-blue: almost every question is "general", so this chip should not draw attention.
  general: 'blue-grey',
  // Purple: stands out from the neutral "general" chip so the few state questions are easy to spot.
  state: 'deep-purple',
  // Indigo: dark, formal blue associated with institutions, government and official documents.
  politics: 'indigo',
  // Brown: sepia/archive tones that evoke old photographs and historical records.
  history: 'brown',
  // Orange: warm colour for everyday life, family, work and community.
  society: 'orange-darken-2',
  // Cyan: a hue none of the other chips use, so this cross-cutting topic is easy to spot
  // next to whichever topic chip (politics/history/society) it is paired with.
  jewishLife: 'cyan-darken-3',
}
