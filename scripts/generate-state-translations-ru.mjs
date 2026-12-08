// Generates src/locales/ru-state.ts (Russian translations of the 160 state-specific
// questions) from scripts/output/state-questions-raw.json. The state questions follow
// ten fixed templates per state, so they are translated rule-based here, mirroring
// scripts/generate-state-translations.mjs (EN).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

const RAW_PATH = path.join(__dirname, 'output/state-questions-raw.json')
const OUT_PATH = path.join(root, 'src/locales/ru-state.ts')

const STATE_NAMES_RU = {
  'Baden-Württemberg': 'Баден-Вюртемберг',
  Bayern: 'Бавария',
  Berlin: 'Берлин',
  Brandenburg: 'Бранденбург',
  Bremen: 'Бремен',
  Hamburg: 'Гамбург',
  Hessen: 'Гессен',
  'Mecklenburg-Vorpommern': 'Мекленбург-Передняя Померания',
  Niedersachsen: 'Нижняя Саксония',
  'Nordrhein-Westfalen': 'Северный Рейн-Вестфалия',
  'Rheinland-Pfalz': 'Рейнланд-Пфальц',
  Saarland: 'Саар',
  Sachsen: 'Саксония',
  'Sachsen-Anhalt': 'Саксония-Анхальт',
  'Schleswig-Holstein': 'Шлезвиг-Гольштейн',
  Thüringen: 'Тюрингия'
}

// Locative ("в ...") forms of the state names, used where the German says "in <state>".
const STATE_NAMES_RU_LOCATIVE = {
  'Baden-Württemberg': 'в Баден-Вюртемберге',
  Bayern: 'в Баварии',
  Berlin: 'в Берлине',
  Brandenburg: 'в Бранденбурге',
  Bremen: 'в Бремене',
  Hamburg: 'в Гамбурге',
  Hessen: 'в Гессене',
  'Mecklenburg-Vorpommern': 'в Мекленбурге-Передней Померании',
  Niedersachsen: 'в Нижней Саксонии',
  'Nordrhein-Westfalen': 'в Северном Рейне-Вестфалии',
  'Rheinland-Pfalz': 'в Рейнланд-Пфальце',
  Saarland: 'в Сааре',
  Sachsen: 'в Саксонии',
  'Sachsen-Anhalt': 'в Саксонии-Анхальт',
  'Schleswig-Holstein': 'в Шлезвиг-Гольштейне',
  Thüringen: 'в Тюрингии'
}

// Genitive ("... Баварии") forms, used for "flag of", "capital of", "head of government of".
const STATE_NAMES_RU_GENITIVE = {
  'Baden-Württemberg': 'Баден-Вюртемберга',
  Bayern: 'Баварии',
  Berlin: 'Берлина',
  Brandenburg: 'Бранденбурга',
  Bremen: 'Бремена',
  Hamburg: 'Гамбурга',
  Hessen: 'Гессена',
  'Mecklenburg-Vorpommern': 'Мекленбурга-Передней Померании',
  Niedersachsen: 'Нижней Саксонии',
  'Nordrhein-Westfalen': 'Северного Рейна-Вестфалии',
  'Rheinland-Pfalz': 'Рейнланд-Пфальца',
  Saarland: 'Саара',
  Sachsen: 'Саксонии',
  'Sachsen-Anhalt': 'Саксонии-Анхальт',
  'Schleswig-Holstein': 'Шлезвиг-Гольштейна',
  Thüringen: 'Тюрингии'
}

// Fixed answer options (exact match after whitespace cleanup).
const OPTION_MAP = {
  'Bild 1': 'Изображение 1',
  'Bild 2': 'Изображение 2',
  'Bild 3': 'Изображение 3',
  'Bild 4': 'Изображение 4',
  'beim Ordnungsamt der Gemeinde': 'в ведомстве общественного порядка (Ordnungsamt) муниципалитета',
  'bei der Verbraucherzentrale': 'в центре защиты прав потребителей (Verbraucherzentrale)',
  'bei der Landeszentrale für politische Bildung':
    'в Земельном центре политического образования (Landeszentrale für politische Bildung)',
  'beim / bei der Landesbeauftragten für politische Bildung':
    'у земельного уполномоченного по политическому образованию (Landesbeauftragte/r für politische Bildung)',
  'bei den Kirchen': 'в церквях',
  'Erste Ministerin/Erster Minister': 'Первый министр',
  'Premierministerin/Premierminister': 'Премьер-министр',
  'Bürgermeisterin/Bürgermeister': 'Бургомистр',
  'Erste Bürgermeisterin/Erster Bürgermeister': 'Первый бургомистр',
  'Ministerpräsidentin/Ministerpräsident': 'Министр-президент (Ministerpräsident)',
  'Finanzministerin/Finanzminister': 'Министр финансов',
  'Justizministerin/Justizminister': 'Министр юстиции',
  'Innenministerin/Innenminister': 'Министр внутренних дел',
  'Außenministerin/Außenminister': 'Министр иностранных дел',
  'Oberbürgermeisterin/Oberbürgermeister': 'Обер-бургомистр',
  'Präsidentin/Präsident des Senates': 'Президент сената',
  'Präsidentin/Präsident des Senats': 'Президент сената',
  'Regierende Bürgermeisterin/Regierender Bürgermeister': 'Правящий бургомистр',
  'Regierende Senatorin/Regierender Senator': 'Правящий сенатор',
  'Finanzsenatorin/Finanzsenator': 'Сенатор по финансам',
  'Innensenatorin/Innensenator': 'Сенатор по внутренним делам',
  'Senatorin/Senator für Außenbeziehungen': 'Сенатор по внешним связям',
  'Justizsenatorin/Justizsenator': 'Сенатор по юстиции',
  'Senatorin/Senator für Finanzen': 'Сенатор по финансам',
  'Senatorin/Senator für Inneres': 'Сенатор по внутренним делам',
  'Senatorin/Senator für Justiz': 'Сенатор по юстиции',
  'blau-weiß-rot': 'синий-белый-красный',
  'schwarz-gold': 'чёрный-золотой',
  'weiß-blau': 'белый-синий',
  'grün-weiß-rot': 'зелёный-белый-красный',
  'weiß-rot': 'белый-красный',
  'schwarz-gelb': 'чёрный-жёлтый',
  'rot-weiß': 'красный-белый',
  'schwarz-rot-gold': 'чёрный-красный-золотой',
  'rot-weiß-schwarz': 'красный-белый-чёрный',
  'blau-weiß': 'синий-белый',
  'schwarz-weiß': 'чёрный-белый',
  'blau-weiß-gelb-rot': 'синий-белый-жёлтый-красный',
  'weiß-grün': 'белый-зелёный',
  'gelb-schwarz': 'жёлтый-чёрный',
  // State names offered as answer options ("Welches Bundesland ist ...?", city-state questions).
  Berlin: 'Берлин',
  Saarland: 'Саар (Saarland)',
  Brandenburg: 'Бранденбург',
  Hessen: 'Гессен',
  Bremen: 'Бремен',
  Hamburg: 'Гамбург',
  Sachsen: 'Саксония (Sachsen)',
  Bayern: 'Бавария (Bayern)',
  Thüringen: 'Тюрингия (Thüringen)',
  München: 'Мюнхен (München)',
  Frankfurt: 'Франкфурт (Frankfurt)',
  Erfurt: 'Эрфурт (Erfurt)'
}

// City names used in "Die Landeshauptstadt von ... heißt ..." answers (German text ends with a period).
const CITY_MAP = {
  Heidelberg: 'Гейдельберг',
  Stuttgart: 'Штутгарт',
  Karlsruhe: 'Карлсруэ',
  Mannheim: 'Мангейм',
  Ingolstadt: 'Ингольштадт',
  Regensburg: 'Регенсбург',
  Nürnberg: 'Нюрнберг',
  München: 'Мюнхен',
  Potsdam: 'Потсдам',
  Cottbus: 'Котбус',
  Brandenburg: 'Бранденбург',
  'Frankfurt/Oder': 'Франкфурт-на-Одере',
  Kassel: 'Кассель',
  Darmstadt: 'Дармштадт',
  Frankfurt: 'Франкфурт',
  Wiesbaden: 'Висбаден',
  Greifswald: 'Грайфсвальд',
  Schwerin: 'Шверин',
  Rostock: 'Росток',
  Wismar: 'Висмар',
  Hannover: 'Ганновер',
  Braunschweig: 'Брауншвейг',
  Wolfsburg: 'Вольфсбург',
  Osnabrück: 'Оснабрюк',
  Köln: 'Кёльн',
  Bonn: 'Бонн',
  Düsseldorf: 'Дюссельдорф',
  Dortmund: 'Дортмунд',
  Mainz: 'Майнц',
  Kaiserslautern: 'Кайзерслаутерн',
  Ludwigshafen: 'Людвигсхафен',
  Koblenz: 'Кобленц',
  Neunkirchen: 'Нойнкирхен',
  Homburg: 'Хомбург',
  Saarbrücken: 'Саарбрюккен',
  Völklingen: 'Фёльклинген',
  Leipzig: 'Лейпциг',
  Dresden: 'Дрезден',
  Chemnitz: 'Хемниц',
  Zwickau: 'Цвиккау',
  Halle: 'Галле',
  Dessau: 'Дессау',
  Magdeburg: 'Магдебург',
  Wittenberg: 'Виттенберг',
  Husum: 'Хузум',
  Flensburg: 'Фленсбург',
  Lübeck: 'Любек',
  Kiel: 'Киль',
  Eisenach: 'Айзенах',
  Erfurt: 'Эрфурт',
  Gera: 'Гера',
  Jena: 'Йена'
}

function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/B\s+ild/g, 'Bild')
    .trim()
}

function translateQuestion(question, stateLabel, localQuestionNumber) {
  const nom = STATE_NAMES_RU[stateLabel] ?? stateLabel
  const loc = STATE_NAMES_RU_LOCATIVE[stateLabel] ?? `в ${stateLabel}`
  const gen = STATE_NAMES_RU_GENITIVE[stateLabel] ?? stateLabel
  const q = cleanText(question)

  if (localQuestionNumber === 1) {
    if (q.includes('Freien und Hansestadt')) {
      return `Какой герб принадлежит Вольному и ганзейскому городу ${nom}?`
    }
    if (q.includes('Freien Hansestadt')) {
      return `Какой герб принадлежит Вольному ганзейскому городу ${nom}?`
    }
    if (q.includes('Freistaat')) {
      return `Какой герб принадлежит Свободному государству (Freistaat) ${nom}?`
    }
    return `Какой герб принадлежит федеральной земле ${nom}?`
  }

  if (localQuestionNumber === 2) {
    if (q.includes('Bezirk von Berlin')) return 'Какой из них является округом (Bezirk) Берлина?'
    if (q.includes('Bezirk von Hamburg')) return 'Какой из них является округом (Bezirk) Гамбурга?'
    if (q.includes('Stadtteil von Bremen')) return 'Какой из них является районом (Stadtteil) Бремена?'
    return `Какой из них является районом (Landkreis) ${loc}?`
  }

  if (localQuestionNumber === 3) {
    if (q.includes('Landesparlament')) {
      return `На сколько лет избирается земельный парламент (Landesparlament) ${loc}?`
    }
    return `На сколько лет избирается ландтаг (Landtag) ${loc}?`
  }

  if (localQuestionNumber === 4) {
    if (q.includes('Wahl der Bezirksverordnetenversammlung')) {
      return 'С какого возраста можно голосовать на коммунальных выборах в Берлине (выборы в окружное собрание депутатов)?'
    }
    if (q.includes('Wahl der Bezirksversammlungen')) {
      return 'С какого возраста можно голосовать на коммунальных выборах в Гамбурге (выборы в окружные собрания)?'
    }
    if (q.includes('Wahlen zur Bürgerschaft')) {
      return 'С какого возраста можно голосовать в Бремене на выборах в Бюргершафт (Bürgerschaft, ландтаг)?'
    }
    return `С какого возраста можно голосовать на коммунальных выборах ${loc}?`
  }

  if (localQuestionNumber === 5) {
    return `Какие цвета у флага ${gen}?`
  }

  if (localQuestionNumber === 6) {
    return `Где ${loc} можно получить информацию о политических темах?`
  }

  if (localQuestionNumber === 7) {
    if (q === 'Welches Bundesland ist ein Stadtstaat?') return 'Какая федеральная земля является городом-государством?'
    if (q === 'Was ist ein deutscher Stadtstaat?') return 'Что является немецким городом-государством?'
    return `Столица ${gen} называется ...`
  }

  if (localQuestionNumber === 8) {
    return `Какая федеральная земля — это ${nom}?`
  }

  if (localQuestionNumber === 9) {
    if (q.includes('Stadtstaates')) {
      return `Как называется глава правительства города-государства ${nom}?`
    }
    return `Как называется глава правительства ${gen}?`
  }

  if (localQuestionNumber === 10) {
    if (q.includes('Senatorin/welchen Senator')) {
      return `Какого сенатора нет ${loc}?`
    }
    return `Какого министра нет ${loc}?`
  }

  return q
}

function translateOption(option) {
  const cleaned = cleanText(option)
  if (OPTION_MAP[cleaned]) return OPTION_MAP[cleaned]

  // City answers ("Stuttgart.") keep the German spelling in parentheses so the
  // learner still recognises the option on the actual exam sheet.
  const withoutPeriod = cleaned.replace(/\.$/, '')
  if (cleaned.endsWith('.') && CITY_MAP[withoutPeriod]) {
    return `${CITY_MAP[withoutPeriod]} (${withoutPeriod}).`
  }

  // Numbers and German district names (Landkreise) are left unchanged.
  return cleaned
}

function main() {
  const raw = JSON.parse(fs.readFileSync(RAW_PATH, 'utf8'))

  const questions = {}
  for (const q of raw.questions) {
    questions[`question_${q.questionNumber}`] = {
      question: translateQuestion(q.question, q.stateLabel, q.localQuestionNumber),
      answer_a: translateOption(q.options[0]),
      answer_b: translateOption(q.options[1]),
      answer_c: translateOption(q.options[2]),
      answer_d: translateOption(q.options[3])
    }
  }

  const content =
    `// Auto-generated by scripts/generate-state-translations-ru.mjs from scripts/output/state-questions-raw.json.\n` +
    `export default ${JSON.stringify({ questions }, null, 2)}\n`

  fs.writeFileSync(OUT_PATH, content)
  console.log(`Wrote state RU translations to ${path.relative(root, OUT_PATH)}`)
}

main()
