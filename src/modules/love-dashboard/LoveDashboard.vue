<template>
  <LoveRecordsPage />
</template>

<script setup>
import { defineAsyncComponent } from 'vue'

const LoveRecordsPage = defineAsyncComponent(() => (
  import('../love-records/index.js').then((module) => module.LoveRecordsPage)
))
</script>
