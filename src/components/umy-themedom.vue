<template>
  <component :is="doms[showDef ? 'def' : mTheme.getTheme]" />
</template>

<script lang="ts">
import { useTheme } from '@/store';
import { defineComponent } from 'vue';

export default defineComponent({
  props: {
    doms: {
      type: Object,
      required: true
    }
  },
  setup(props, context) {
    const mTheme = useTheme();
    const keys = Object.keys(props.doms);
    return { mTheme, showDef: !keys.includes(mTheme.getTheme) };
  }
});
</script>

<style scoped lang="scss"></style>
