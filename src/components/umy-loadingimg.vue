<template>
  <div
      class="umy-image"
      :class="{ 'is-loading': loading, 'is-error': error }"
  >
    <template v-if="!error">
      <img
          :src="src"
          :style="fit"
          loading="lazy"
          @load="handleLoad"
          @error="handleError"
      />
      <div v-if="loading" class="umy-image__loading f-j-c">
        <slot name="loading">
        </slot>
      </div>
    </template>

    <template v-else>
      <div class="umy-image__error">
        <slot name="error">

        </slot>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  src: String,
  fit: { type: String, default: 'cover' },
  width: { type: String, default: 'auto' },
  height: { type: String, default: 'auto' },
  background: { type: String, default: 'transparent' }
})

const loading = ref(true)
const error = ref(false)

const handleLoad = () => {
  loading.value = false
  error.value = false
}

const handleError = () => {
  loading.value = false
  error.value = true
}

watch(
    () => props.src,
    () => {
      if(props.src===''){
        loading.value = false
        error.value = true
      }else{
        loading.value = true
        error.value = false
      }

    }
)
</script>

<style scoped>
.umy-image {
  position: relative;
  overflow: hidden;
}

.umy-image img {
  width: 100%;
  height: 100%;
  display: block;
}

.umy-image__loading,
.umy-image__error {
  display: flex;
  width: 100%;
  height: 100%;
}
</style>
