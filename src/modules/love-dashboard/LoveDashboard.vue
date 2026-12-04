<template>
  <CoupleSpaceHome v-if="space === 'couple'" @exit-couple="space = 'personal'" />
  <UnboundLoveHome v-else :relationship-bound="relationshipBound" @enter-couple="space = 'couple'" />
</template>

<script setup>
import { ref } from 'vue'
import CoupleSpaceHome from './CoupleSpaceHome.vue'
import UnboundLoveHome from './UnboundLoveHome.vue'

const previewMode = new URLSearchParams(window.location.search).get('preview')
const relationshipBound = ref(previewMode === 'couple')
const space = ref(previewMode === 'couple' ? 'couple' : 'personal')
</script>
