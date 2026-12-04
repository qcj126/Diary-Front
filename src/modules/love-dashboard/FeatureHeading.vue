<template>
  <header class="feature-heading">
    <p>{{ code }}</p>
    <h2>{{ title }}</h2>
    <span>{{ description }}</span>
  </header>
</template>

<script setup>
defineProps({
  code: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
})
</script>
