<template>
  <nut-popup
    v-model:visible="showVal"
    :close-on-click-overlay="!popupConfig.closeable"
    :closeable="popupConfig.closeable"
    overlay
    :z-index="popupConfig.zIndex"
    @tap="popupConfig.show = false"
  >
    <div class="f-col f-a-c w-[100%]">
      <div class="min-h-[120rpx]">
        <template v-if="typeof popupConfig.message === 'function'">
          <component :is="popupConfig.message()" />
        </template>
        <template v-else-if="typeof popupConfig.message === 'object'">
          <component :is="popupConfig.message" />
        </template>
        <template v-else>
          <div class="f-row f-cc">
            {{ popupConfig.message || $t('展示内容') }}
          </div>
        </template>
      </div>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import { useOther, useWebview } from '@/store';
import { computed, reactive } from 'vue';

const props = defineProps<{ popupName?: string }>();
const mOther = useOther();
const popupName = props.popupName || 'pop_' + Date.now();
const popupConfig = reactive<PopupConfigPage>({
  show: false,
  message: ''
});
const mWv = useWebview();
const showVal = computed({
  get: () => mWv.getPop(popupName),
  set: (bool) => {
    if (bool) {
      mWv.addPop(popupName);
    } else {
      closeModal();
    }
  }
});
const showModal = ({ message, zIndex = 1000, closeClick, closeable = true }: PopupModelPage) => {
  popupConfig.message = message;
  popupConfig.zIndex = zIndex;
  popupConfig.closeClick = closeClick;
  popupConfig.closeable = closeable;
  mWv.addPop(popupName);
};
const closeModal = () => {
  popupConfig.closeClick?.();
  mWv.subPop(popupName);
};
defineExpose({
  showModal
});

if (props.popupName) {
  mOther.bindPop(props.popupName, showModal, closeModal);
}
</script>

<style scoped lang="scss"></style>
