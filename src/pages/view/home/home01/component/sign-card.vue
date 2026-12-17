<template>
  <component :is="showDef ? 'def' : mTheme.getTheme" />
</template>

<script lang="ts">
import { useTheme } from '@/store';
import { defineComponent } from 'vue';
import { mThemeDoms } from './sign-theme/index';

export default defineComponent({
  components: { ...mThemeDoms },
  setup(props, context) {
    const mTheme = useTheme();
    const keys = Object.keys(mThemeDoms);
    return { mTheme, showDef: !keys.includes(mTheme.getTheme) };
  }
});
</script>

<style scoped lang="scss"></style>
