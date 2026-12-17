<template>
  <view :style="{ '--umy-barbg': backgroundColor }"></view>
</template>
<script lang="ts">
import { defineComponent } from "vue";
export default defineComponent({
  props: { backgroundColor: { type: String, default: "var(--theme-color)" } },
  setup() {},
});
</script>

<style lang="scss" scoped>
view {
  z-index: 99999;
  height: var(--umy-bar-top);
  position: relative;
  display: flex;
  &::after {
    content: "";
    background: inherit;
    z-index: 99999;
    display: flex;
    top: 0;
    width: 100%;
    height: var(--umy-bar-top);

    position: fixed;
    background: var(--umy-barbg);
  }
}
</style>
