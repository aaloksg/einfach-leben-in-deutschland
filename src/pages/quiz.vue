<template>
  <div
    class="d-flex flex-column"
    style="height: 100vh; height: 100dvh"
  >
    <v-toolbar
      :color="toolbarColor"
      density="comfortable"
    >
      <!-- <v-btn -->
      <!--   :disabled="!canGoPrev(100)" -->
      <!--   icon="mdi-chevron-triple-left" -->
      <!--   @click="goPrev(100)" -->
      <!-- /> -->
      <!-- <v-btn -->
      <!--   :disabled="!canGoPrev(20)" -->
      <!--   icon="mdi-chevron-double-left" -->
      <!--   @click="goPrev(20)" -->
      <!-- /> -->
      <v-btn
        :disabled="!canGoPrev(1)"
        icon="mdi-chevron-left"
        @click="goPrev(1)"
      />

      <v-autocomplete
        ref="questionAutocomplete"
        v-model="currentQuestionNumber"
        density="compact"
        hide-details
        item-title="label"
        item-value="value"
        :items="questionSelectItems"
        @click="selectQuestionText"
        @update:model-value="blurQuestionAutocomplete"
        style="max-width: 240px"
        variant="solo-filled"
      />

      <v-spacer />

      <v-btn
        :disabled="!canGoNext(1)"
        icon="mdi-chevron-right"
        @click="goNext(1)"
      />
      <!-- <v-btn -->
      <!--   :disabled="!canGoNext(20)" -->
      <!--   icon="mdi-chevron-double-right" -->
      <!--   @click="goNext(20)" -->
      <!-- /> -->
      <!-- <v-btn -->
      <!--   :disabled="!canGoNext(100)" -->
      <!--   icon="mdi-chevron-triple-right" -->
      <!--   @click="goNext(100)" -->
      <!-- /> -->
    </v-toolbar>

    <!-- Only this section scrolls; the toolbars above and below stay fixed. -->
    <div
      class="flex-grow-1 position-relative"
      style="min-height: 0"
    >
      <div class="h-100 overflow-y-auto">
        <v-container style="max-width: 700px">
          <v-chip
            v-if="isOverview"
            class="mb-4"
            color="secondary"
            variant="flat"
          >
            Übersichtsmodus
          </v-chip>

          <v-chip
            v-if="isMockTest"
            class="mb-4 ml-2"
            color="warning-lighten-1"
            variant="flat"
          >
            Mock-Test
          </v-chip>

          <v-img
            v-if="currentEntry.questionImage"
            class="mb-4 mx-auto"
            max-width="500"
            :src="imageUrl"
          />

          <div class="d-flex align-start mb-1">
            <div class="text-h6 flex-grow-1">{{ currentEntry.question }}</div>

            <v-btn
              v-if="!isMockInProgress"
              icon="mdi-translate"
              size="small"
              variant="text"
              @click="showQuestionTranslation = !showQuestionTranslation"
            />
          </div>

          <div
            v-if="!isMockInProgress"
            class="d-flex flex-wrap ga-1 mb-3"
          >
            <v-chip
              v-for="category in currentEntry.categories"
              :key="category"
              :color="QUESTION_CATEGORY_COLORS[category]"
              label
              size="x-small"
              variant="tonal"
            >
              {{ de.categories[category] }}
              <v-tooltip
                activator="parent"
                location="bottom"
                open-on-click
              >
                {{ translatedCategory(category) }}
              </v-tooltip>
            </v-chip>
          </div>

          <v-alert
            v-if="showQuestionTranslation && !isMockInProgress"
            class="mb-4"
            density="compact"
            type="info"
            variant="tonal"
          >
            {{ translatedQuestion }}
          </v-alert>

          <v-radio-group
            hide-details
            :model-value="selectedAnswer"
            @update:model-value="onSelect"
          >
            <div
              v-for="letter in letters"
              :key="letter"
              class="mb-1"
            >
              <div
                class="d-flex align-center pa-2 rounded"
                :class="optionClass(letter)"
              >
                <v-radio
                  :disabled="isOverview"
                  :label="currentEntry.answerOptions[letter].text"
                  :value="letter"
                />

                <v-btn
                  v-if="!isMockInProgress"
                  icon="mdi-translate"
                  size="small"
                  variant="text"
                  @click="shownAnswerTranslations[letter] = !shownAnswerTranslations[letter]"
                />
              </div>

              <v-alert
                v-if="shownAnswerTranslations[letter] && !isMockInProgress"
                class="mb-2 ml-8"
                density="compact"
                type="info"
                variant="tonal"
              >
                {{ translatedAnswer(letter) }}
              </v-alert>
            </div>
          </v-radio-group>
        </v-container>
      </div>

      <v-overlay
        class="align-center justify-center"
        contained
        :model-value="isAutoAdvancing"
        persistent
      >
        <v-progress-circular
          color="warning"
          indeterminate
          size="64"
        />
      </v-overlay>
    </div>

    <v-toolbar
      v-if="showMockTimerBar"
      class="px-4"
      color="warning-lighten-1"
      density="comfortable"
    >
      <div class="d-flex align-center w-100 ga-2">
        <div class="d-flex flex-column flex-grow-1 align-center mr-4">
          <div class="text-body-2 font-weight-medium mb-1">{{ mockAnsweredCount }} / {{ mockTotalCount }}</div>
          <v-progress-linear
            color="success"
            height="8"
            :model-value="mockProgressPercent"
            rounded
          />
        </div>

        <div class="text-body-1 font-weight-bold mr-4">{{ formattedMockRemaining }}</div>

        <v-btn
          color="error"
          variant="flat"
          @click="finishMockTest"
        >
          Test beenden
        </v-btn>
      </div>
    </v-toolbar>
    <v-toolbar density="comfortable">
      <div class="d-flex justify-center w-100">
        <v-btn 
          v-for="number in visibleQuestionNumbers"
          style="min-width: 32px; padding-inline: 6px;"
          :variant="number === currentQuestionNumber ? 'flat' : 'text'"
          :color="number === currentQuestionNumber ? 'primary' : undefined"
          @click="currentQuestionNumber = number"
        >
          {{ number }}
        </v-btn>
      </div>
    </v-toolbar>
    <v-toolbar density="comfortable">
      <!-- <v-btn -->
      <!--   :disabled="!canGoPrev" -->
      <!--   @click="goPrev" -->
      <!-- > -->
      <!--   Zurück -->
      <!-- </v-btn> -->

      <v-btn
        :disabled="!canGoPrev(100)"
        icon="mdi-chevron-triple-left"
        @click="goPrev(100)"
      />
      <v-btn
        :disabled="!canGoPrev(20)"
        icon="mdi-chevron-double-left"
        @click="goPrev(20)"
      />
      <v-btn
        :disabled="!canGoPrev(1)"
        icon="mdi-chevron-left"
        @click="goPrev(1)"
      />
      <v-spacer />

      <v-btn
        icon="mdi-home"
        @click="goHome"
      />

      <v-spacer />

      <!-- <v-btn -->
      <!--   :disabled="!canGoNext(1)" -->
      <!--   @click="goNext(1)" -->
      <!-- > -->
      <!--   Weiter -->
      <!-- </v-btn> -->

      <v-btn
        :disabled="!canGoNext(1)"
        icon="mdi-chevron-right"
        @click="goNext(1)"
      />
      <v-btn
        :disabled="!canGoNext(20)"
        icon="mdi-chevron-double-right"
        @click="goNext(20)"
      />
      <v-btn
        :disabled="!canGoNext(100)"
        icon="mdi-chevron-triple-right"
        @click="goNext(100)"
      />
    </v-toolbar>
  </div>
</template>

<script lang="ts" setup>
import type { AnswerValue, QuestionCategory } from '../../types/question-answer-key'
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import questionAnswerKey from '@/data/question-answer-key'
import { QUESTION_CATEGORY_COLORS } from '@/data/question-categories'
import de from '@/locales/de'
import en from '@/locales/en'
import ru from '@/locales/ru'
import { useLebenStatusStore } from '@/stores/leben-status'
import type { VAutocomplete } from 'vuetify/components'

const letters: AnswerValue[] = ['a', 'b', 'c', 'd']

const localeMessages: Record<string, typeof de> = { de, en, ru }

const route = useRoute()
const router = useRouter()
const store = useLebenStatusStore()
const questionAutocomplete = ref<InstanceType<typeof VAutocomplete> | null>(null)
let timerInterval: ReturnType<typeof setInterval> | undefined

const isOverview = computed(() => route.query.mode === 'overview')
const isMockTest = computed(() => route.query.test === 'mock' || route.query.source === 'mock')
const isMockInProgress = computed(() => isMockTest.value && !isOverview.value)
// Matches the mode chips below: lighter warning for mock tests (incl. mock review), secondary for overview.
// The lighter shade also separates it from the darker warning timer bar underneath.
const toolbarColor = computed(() => {
  if (isMockTest.value) return 'warning'
  if (isOverview.value) return 'secondary'
  return 'primary'
})
const reportId = computed(() => (typeof route.query.report === 'string' ? route.query.report : ''))
const overviewMockReport = computed(() => (reportId.value ? store.getMockReport(reportId.value) : undefined))

const activeMockQuestionNumbers = computed(() => store.activeMockTest?.questionNumbers ?? [])
const overviewMockQuestionNumbers = computed(() => {
  const report = overviewMockReport.value
  if (!report) return []

  const answeredSet = new Set(report.results.answeredQuestions.map((a) => a.questionNumber))
  return report.questionNumbers.filter((n) => answeredSet.has(n))
})

const navigableQuestionNumbers = computed(() => {
  if (isMockTest.value && !isOverview.value) return activeMockQuestionNumbers.value
  if (isMockTest.value && isOverview.value) return overviewMockQuestionNumbers.value
  if (isOverview.value) return store.answeredQuestionNumbers
  return store.practiceQuestionNumbers
})

const currentQuestionNumber = computed<number>({
  get: () => {
    const n = Number(route.query.q)
    if (!Number.isInteger(n)) return navigableQuestionNumbers.value[0] ?? 1
    if (!navigableQuestionNumbers.value.includes(n)) return navigableQuestionNumbers.value[0] ?? 1
    return n
  },
  set: (value: number) => {
    router.replace({ path: '/quiz', query: { ...route.query, q: value } })
  }
})

const currentEntry = computed(() => questionAnswerKey.questions[currentQuestionNumber.value - 1])

const questionSelectItems = computed(() => {
  if (isMockInProgress.value) {
    // Show index-based numbering for mock test
    return navigableQuestionNumbers.value.map((n, index) => ({ label: `Frage ${index + 1}`, value: n }))
  }
  if (isMockTest.value && isOverview.value) {
    // Mock test overview shows both index and actual question number
    const order = overviewMockReport.value?.questionNumbers ?? []
    return navigableQuestionNumbers.value.map((n) => ({ label: `Frage ${order.indexOf(n) + 1} (Nr. ${n})`, value: n }))
  }
  return navigableQuestionNumbers.value.map((n) => ({ label: `Frage ${n}`, value: n }))
})

const selectQuestionText = (event: MouseEvent) => {
  const { controlRef } = questionAutocomplete.value || {}
  if (controlRef instanceof HTMLInputElement) {
    controlRef.select()
    return
  }

  if (event.target instanceof HTMLInputElement) {
    event.target.select()
  }
}

const blurQuestionAutocomplete = () => {
  setTimeout(() => questionAutocomplete.value?.controlRef?.blur?.())
}

const pagesAround = 5

const visibleQuestionNumbers = computed(() => {
  const index = currentIndexInNavigable.value
  if (index < 0) {
    return []
  } else {
    const start = Math.max(0, index - pagesAround)
    const end = Math.min(navigableQuestionNumbers.value.length, index + pagesAround + 1)
    return navigableQuestionNumbers.value.slice(start, end)
  }
})

const currentIndexInNavigable = computed(() => navigableQuestionNumbers.value.indexOf(currentQuestionNumber.value))
function canGoPrev(n: number) {
  return currentIndexInNavigable.value -n >= 0;
} 
function canGoNext(n: number) {
  return currentIndexInNavigable.value !== -1 && currentIndexInNavigable.value < navigableQuestionNumbers.value.length - n;
} 
function goPrev(n: number) {
  if (canGoPrev(n)) currentQuestionNumber.value = navigableQuestionNumbers.value[currentIndexInNavigable.value - n]
}
function goNext(n: number) {
  if (canGoNext(n)) currentQuestionNumber.value = navigableQuestionNumbers.value[currentIndexInNavigable.value + n]
}
function goHome() {
  if (isMockInProgress.value) {
    store.pauseMockTestTimer()
  }
  router.push('/')
}

const selectedAnswer = computed(() => {
  if (isMockTest.value && isOverview.value) {
    return store.getMockAnswer(currentQuestionNumber.value, reportId.value)
  }
  if (isMockTest.value) {
    return store.getMockAnswer(currentQuestionNumber.value)
  }
  return store.getAnswer(currentQuestionNumber.value)
})

function onSelect(value: unknown) {
  if (isOverview.value) return
  if (isMockTest.value) {
    store.answerMockQuestion(currentQuestionNumber.value, value as AnswerValue)
    scheduleAutoAdvance()
    return
  }
  store.answerQuestion(currentQuestionNumber.value, value as AnswerValue)
}

// Mock test: after answering, show a loader for a moment and then move to the next question.
const AUTO_ADVANCE_DELAY_MS = 500
const isAutoAdvancing = ref(false)
let autoAdvanceTimeout: ReturnType<typeof setTimeout> | undefined

function cancelAutoAdvance() {
  if (autoAdvanceTimeout) clearTimeout(autoAdvanceTimeout)
  autoAdvanceTimeout = undefined
  isAutoAdvancing.value = false
}

function scheduleAutoAdvance() {
  cancelAutoAdvance()
  if (!canGoNext(1)) return

  isAutoAdvancing.value = true
  autoAdvanceTimeout = setTimeout(() => {
    cancelAutoAdvance()
    goNext(1)
  }, AUTO_ADVANCE_DELAY_MS)
}

function optionClass(letter: AnswerValue) {
  if (isMockTest.value && !isOverview.value) {
    return letter === selectedAnswer.value ? 'bg-blue-lighten-5' : ''
  }

  const expectedAnswer = currentEntry.value.answer
  if (!expectedAnswer) {
    return letter === selectedAnswer.value ? 'bg-blue-lighten-5' : ''
  }

  if (isOverview.value) {
    if (letter === expectedAnswer) return 'bg-green-lighten-4'
    if (letter === selectedAnswer.value) return 'bg-red-lighten-4'
    return ''
  }
  if (letter === selectedAnswer.value) {
    return selectedAnswer.value === expectedAnswer ? 'bg-green-lighten-4' : 'bg-red-lighten-4'
  }
  return ''
}

const imageUrl = computed(() => {
  const image = currentEntry.value.questionImage
  if (!image) return ''

  const resolved = currentQuestionNumber.value > 300 && !image.startsWith('states/') ? `states/${image}` : image
  return `${import.meta.env.BASE_URL}questions/${resolved}`
})

const showQuestionTranslation = ref(false)
const shownAnswerTranslations = reactive<Record<AnswerValue, boolean>>({ a: false, b: false, c: false, d: false })

watch(currentQuestionNumber, () => {
  cancelAutoAdvance()
  showQuestionTranslation.value = false
  for (const letter of letters) shownAnswerTranslations[letter] = false
})

const translatedEntry = computed(() => {
  const messages = localeMessages[store.targetLanguage] ?? en
  return messages.questions[`question_${currentQuestionNumber.value}` as keyof typeof messages.questions]
})
const translatedQuestion = computed(() => translatedEntry.value?.question ?? '')
function translatedAnswer(letter: AnswerValue) {
  return translatedEntry.value?.[`answer_${letter}`] ?? ''
}
const translatedCategory = (category: QuestionCategory) => {
  const messages = localeMessages[store.targetLanguage] ?? en
  return messages.categories[category]
}

const showMockTimerBar = computed(() => isMockTest.value && !isOverview.value && Boolean(store.activeMockTest))
const mockRemainingSeconds = computed(() => store.activeMockTest?.remainingSeconds ?? 0)
const mockAnsweredCount = computed(() => store.activeMockTest?.results.answeredQuestions.length ?? 0)
const mockTotalCount = computed(() => store.activeMockTest?.questionNumbers.length ?? 0)
const mockProgressPercent = computed(() => {
  if (mockTotalCount.value === 0) return 0
  return (mockAnsweredCount.value / mockTotalCount.value) * 100
})

const formattedMockRemaining = computed(() => {
  const total = Math.max(0, mockRemainingSeconds.value)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

function finishMockTest() {
  const active = store.activeMockTest
  if (!active) return

  const isComplete = active.results.answeredQuestions.length >= active.questionNumbers.length
  store.finishMockTest(isComplete)
  router.push('/mock-reports')
}

watch(
  () => [isMockTest.value, isOverview.value] as const,
  ([mockMode, overview]) => {
    if (!mockMode || overview) return
    store.resumeMockTestTimer()
  },
  { immediate: true }
)

watch(
  () => store.activeMockTest?.isInProgress,
  (inProgress) => {
    if (isMockTest.value && !isOverview.value && inProgress === false) {
      router.push('/mock-reports')
    }
  }
)

onMounted(() => {
  timerInterval = setInterval(() => {
    if (isMockTest.value && !isOverview.value) {
      store.syncMockTestTimer()
    }
  }, 1000)
})

onBeforeUnmount(() => {
  if (timerInterval) clearInterval(timerInterval)
  cancelAutoAdvance()
})
</script>
