<template>
  <nut-popup v-model:visible="showVal" :overlay="popupConfig.overlay" :z-index="popupConfig.zIndex" @tap="popupConfig.show = false" >
    <div
      :style="popupConfig.modalStyle"
      class="umy-modal rounded-[16rpx] bg-[var(--bg-color,var(--theme-n-color-2))] w-[670rpx] p-[28rpx]"
    >
      <h3 class="fz-14 text-center text-[var(--head-color,var(--theme-txt-color-3))]">
        {{ popupConfig.title || $t('提醒') }}
      </h3>
      <scroll-view scroll-y class="min-h-[120rpx] max-h-[68vh] pt-[10rpx] fz-12 text-[var(--txt-color,var(--theme-txt-color-2))]">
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
      </scroll-view>

      <div class="f-row f-a-c j-s-e mt-[20rpx] pt-[20rpx] overflow-hidden">
        <div class="flex-1" v-show="popupConfig.showCancel">
          <nut-button
            size="mini"
            block
            type="info"
            custom-color="linear-gradient(to right, var(--cancel-bg-1, var(--theme-color-5)), var(--cancel-bg-2, var(--theme-color-5)))"
            @tap="closeModal('cancel')"
          >
            {{ popupConfig.cancelTetx }}
          </nut-button>
        </div>
        <div v-show="popupConfig.showCancel && popupConfig.showConfirm" class="w-[20rpx] f-s"></div>
        <div class="flex-1" v-show="popupConfig.showConfirm">
          <nut-button
            block
            @tap="closeModal('confirm')"
            size="mini"
            class="text-[#000] height-[68rpx] w-[310rpx]"
            custom-color="linear-gradient(to right, var(--confirm-bg-1,var(--theme-color-1)), var(--confirm-bg-2,var(--theme-color-2)))"
          >
            {{ popupConfig.confirmText }}
          </nut-button>
        </div>
      </div>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
import { t } from '@/i18n';
import { useOther, useWebview } from '@/store';
import { computed, reactive } from 'vue';

const props = defineProps<{ popupName?: string; modalStyle?: PopupModel['modalStyle'] }>();
const mOther = useOther();
const popupName = props.popupName || 'modal_' + Date.now();
const popupConfig = reactive<PopupConfig>({
  show: false,
  title: '',
  message: '',
  overy: false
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
const showModal = ({
  title,
  message,
  confirmText = t('确定'),
  cancelTetx = t('取消'),
  showConfirm = true,
  showCancel = true,
  zIndex = 1000,
  confirmClick = () => {},
  cancelClick = () => {},
  closeClick,
  overlay = true,
  modalStyle = props.modalStyle || {
    '--head-color': '#000',
    '--bg-color': '#eee',
    '--txt-color': '#000',
    '--cancel-bg-1': '#888c9a',
    '--cancel-bg-2': '#4a5354',
    '--confirm-bg-1': '#1bc870',
    '--confirm-bg-2': '#219750'
  }
}: PopupModel) => {
  popupConfig.title = title;
  popupConfig.message = message;
  popupConfig.confirmText = confirmText;
  popupConfig.cancelTetx = cancelTetx;
  popupConfig.showConfirm = showConfirm;
  popupConfig.showCancel = showCancel;
  popupConfig.zIndex = zIndex;
  popupConfig.overlay = overlay;
  popupConfig.zIndex = zIndex;
  popupConfig.modalStyle = modalStyle;
  popupConfig.confirmClick = confirmClick;
  popupConfig.cancelClick = cancelClick;
  popupConfig.closeClick = closeClick;
  mWv.addPop(popupName);
};

const closeModal = (type?: 'cancel' | 'confirm') => {
  if (type === 'confirm') {
    popupConfig.confirmClick && popupConfig.confirmClick();
  } else if (type == 'cancel') {
    popupConfig.cancelClick && popupConfig.cancelClick();
  } else {
    popupConfig.closeClick && popupConfig.closeClick();
  }
  mWv.subPop(popupName);
};
defineExpose({
  showModal
});

if (props.popupName) {
  mOther.bindModel(props.popupName, showModal, closeModal);
}
</script>

<style scoped lang="scss">
.umy-modal {
}
</style>
