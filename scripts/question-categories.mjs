// Category assignment for every question in the catalogue.
// Used by generate-data.mjs and generate-state-data.mjs so regenerated data keeps its categories.
//
// The official catalogue is ordered roughly by topic (following the modules of the
// Orientierungskurs curriculum), so most questions are categorised by number range.
// TOPIC_OVERRIDES fixes questions that sit inside a block but belong to another topic.
// JEWISH_LIFE_TOPICS lists the questions on Jewish life and antisemitism, which are spread
// across the catalogue, together with the topic(s) they also belong to (empty = none).

const GENERAL_TOPIC_RANGES = [
  { start: 1, end: 150, topics: ['politics'] }, // Grundgesetz, Staat, Verfassungsorgane, Wahlen, Justiz
  { start: 151, end: 220, topics: ['history'] }, // NS-Zeit, Nachkriegszeit, DDR, Wiedervereinigung
  { start: 221, end: 240, topics: ['politics'] }, // Deutschland in Europa
  { start: 241, end: 300, topics: ['society'] }, // Familie, Bildung, Arbeit, Religion, Migration
]

const TOPIC_OVERRIDES = {
  // Economic system / national symbols inside the history block
  171: ['politics'],
  212: ['politics'],
  213: ['politics'],
  214: ['politics'],
  216: ['politics'],
  // Historical questions inside the Europe block
  228: ['history'],
  235: ['politics', 'history'],
  237: ['politics', 'history'],
  239: ['politics', 'history'],
  240: ['history'],
}

const JEWISH_LIFE_TOPICS = {
  59: ['history'], // first Jewish community in today's Germany
  66: [], // cities with the largest Jewish communities
  96: ['politics', 'history'], // punishment for Holocaust denial
  111: ['politics'], // prohibited acts relating to Israel
  118: [], // Makkabi sports clubs
  149: ['society'], // example of antisemitic behaviour
  163: ['history'], // year synagogues were destroyed
  164: ['history'], // 9 November 1938
  181: ['history'], // Willy Brandt's Kniefall in the Warsaw Ghetto
  182: [], // name of the Jewish house of prayer
  184: ['history'], // legal basis for founding Israel
  206: ['history'], // Stolpersteine
  220: ['history'], // 27 January remembrance day
  288: ['history'], // Germany's responsibility for Israel
}

/** @returns {Array<'general' | 'state' | 'politics' | 'history' | 'society' | 'jewishLife'>} */
export function categoriesFor(questionNumber) {
  if (questionNumber > 300) {
    // State questions cover the state's symbols, parliament and government.
    return ['state', 'politics']
  }

  const jewishLifeTopics = JEWISH_LIFE_TOPICS[questionNumber]
  if (jewishLifeTopics) return ['general', ...jewishLifeTopics, 'jewishLife']

  const override = TOPIC_OVERRIDES[questionNumber]
  if (override) return ['general', ...override]

  const range = GENERAL_TOPIC_RANGES.find((r) => questionNumber >= r.start && questionNumber <= r.end)
  return ['general', ...(range ? range.topics : [])]
}
