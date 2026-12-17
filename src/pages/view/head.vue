<template>
  <component :is="showDef ? 'def' : mTheme.getTheme" v-bind="props"/>
</template>

<script lang="ts">
import { useTheme } from '@/store';
import {defineComponent, ref, computed, provide} from 'vue';
import { mHeadDoms } from './heads/index';

export default defineComponent({
  components: { ...mHeadDoms },
  props: {
    showClose: {
      type: Boolean,
      default: false,
    },
  },
  setup(props, context) {
    const mTheme = useTheme();
    const keys = Object.keys(mHeadDoms);


    return { mTheme, showDef: !keys.includes(mTheme.getTheme),props };
  }
});
</script>

<style scoped lang="scss">
.listimg {
  transition: all 0.2s;
}
.showLift {
  transform: rotateZ(180deg);
}
</style>
