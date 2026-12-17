<template>
  <img
    v-show="show"
    :src="getImgUrl(src,defaultImg)"
    loading="lazy"
    @error="show = false"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { getImgUrl } from '@/utils/staticimg';

defineProps({
  src: {
    type: String,
    default: ''
  },
  defaultImg:{
    type:String
  },
});
const show = ref(true);
</script>
