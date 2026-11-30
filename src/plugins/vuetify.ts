/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Composables
import { createVuetify } from 'vuetify'
// Styles
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  theme: {
    defaultTheme: 'system',
    // Generates warning-lighten-1/2 (used for the mock-test toolbar in quiz.vue)
    variations: {
      colors: ['warning'],
      lighten: 2,
      darken: 0,
    },
  },
})
