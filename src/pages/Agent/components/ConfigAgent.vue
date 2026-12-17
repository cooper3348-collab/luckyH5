<template>
  <div class="w-[100%] f-row mb-[12rpx]" v-show="mShow">
    <div
      v-for="data in UserAgentLevelState"
      class="w-[200rpx] p-[8rpx] fz-14 mr-[8rpx] rounded-[12rpx] f-row f-cc state_box"
      @tap.stop="StateFun(data.value)"
      :class="{ isSel: data.value == UserAgentLevel }"
      :key="data.value"
    >
      {{ $t(data.text) }}
    </div>
  </div>
</template>

<script lang="ts">
import { useConfig } from '@/store';
import { computed, defineComponent, ref } from 'vue';

export default defineComponent({
  emits: ['userAgentLevel'],
  setup(_, cxt) {
    const UserAgentLevelState = [
      { text: '全部', value: 0 },
      { text: '直属', value: 1 },
      { text: '合营', value: 2 }
    ];
    const UserAgentLevel = ref(1);
    const mConfig = useConfig();
    mConfig.apiConfig('AGENT_MODE').then(() => {
      UserAgentLevel.value = mConfig.apiAdd['AGENT_MODE'] == 2 ? 0 : 1;
      cxt.emit('userAgentLevel', UserAgentLevel.value);
    });

    return {
      UserAgentLevelState,
      UserAgentLevel,
      mShow: computed(() => mConfig.apiAdd['AGENT_MODE'] == 2),
      StateFun(d: number) {
        UserAgentLevel.value = d;
        cxt.emit('userAgentLevel', UserAgentLevel.value);
      }
    };
  }
});
</script>

<style lang="scss" scoped>
.state_box {
  background-color: #dddd;
  &.isSel {
    background-color: var(--theme-color, #0c186c);
    color: #fff;
  }
}
</style>
