<script setup lang="ts">
import {computed, ref} from 'vue';
import { useUser } from '@/store';
import {imgSrc} from "@/api/axios";
import UmyLoadingimg from "@/components/umy-loadingimg.vue";
const userStore = useUser();
const show=ref(true)
interface Props {
  width?: string;
  fontSize?: string;
  user?: {
    Account: string;
    Head: string;
  };
}

const props = withDefaults(defineProps<Props>(), {
  width: '30px',
  fontSize: '14px'
});

// const getHead = (src: string) => {
//   return new URL(`../../assets/images/head/${src}.png`, import.meta.url).href;
// };

const user = computed(() => props?.user ?? userStore.user);
</script>

<template>
  <umy-loadingimg class="av_img" :style="{ height: width, width,borderRadius: '50%' }" :src="imgSrc(user.Head)"  v-if="user.Head">
    <template #error>
      <div  class="av_img rounded-full" :style="{ height: width, width,borderRadius: '50%'  }" :class="['head_' + user.Head]"></div>
    </template>
  </umy-loadingimg>

  <nut-avatar v-else shape="round"   class="content-center avatar">{{ user?.Account?.substring(0, 1).toUpperCase() }}</nut-avatar>
</template>

<style lang="scss" scoped>
.av_img {
  max-width: inherit;
  // border-radius: 80px;
  // overflow: hidden;
}
.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 100%;
  background-color: var(--theme-color, #0c186c) !important;
  color: white !important;
  font-weight: bolder;
}
</style>
