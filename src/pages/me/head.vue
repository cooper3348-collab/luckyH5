<template>
  <component :is="showDef ? 'def' : mTheme.getTheme" />
</template>

<script lang="ts">
import { useTheme } from '@/store';
import { defineComponent } from 'vue';

export default defineComponent({
  components: {},
  setup(props, context) {
    const mTheme = useTheme();


    return { mTheme, showDef: false };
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
