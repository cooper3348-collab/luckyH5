<template>
  <div :class="['nut-loading', `nut-loading--${type}`]" :style="{ color }" role="alert" aria-live="polite">
    <nut-icon name="loading" />
    <slot />
  </div>
</template>

<script setup lang="ts">
const props = defineProps({
  size: {
    type: [Number, String],
    default: 30
  },
  type: {
    type: String,
    default: 'spinner' // spinner 或 circular
  },
  color: {
    type: String,
    default: '#1989fa'
  }
});
</script>

<style scoped></style>
