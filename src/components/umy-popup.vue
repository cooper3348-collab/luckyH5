<template>
  <nut-popup :visible="modelValue" @update:visible="(bool) => $emit('update:modelValue', bool)" overlay :close-on-click-overlay="overlayClose" :pop-class="popupParentClass" >
    <div class="umy-popup f-col f-a-c">
      <div class="w-[100%] p-[30rpx_30rpx_22rpx] reading-[24rpx]" :class="popupClass">
        <slot>
          <div class="h-[200rpx]">展示</div>
        </slot>
      </div>
      <div class="f-row f-cc pt-[20rpx]" v-if="showCloses">
        <image @tap="closePopup" src="@/static/light_green/svg/close.svg" class="w-[52rpx] h-[52rpx]" />
      </div>
    </div>
  </nut-popup>
</template>

<script lang="ts" setup>
defineProps({
  popupClass: {
    type: String,
    default: 'bg-[#fff]'
  },
  popupParentClass: {
    type: String,
    default: ''
  },
  overlayClose: {
    type: Boolean,
    default: false
  },
  showCloses: {
    type: Boolean,
    default: true
  },
  modelValue: {
    type: Boolean,
    required: true
  }
});
const emit = defineEmits(['update:modelValue', 'close']);

const closePopup = () => {
  emit('update:modelValue', false);
  emit('close');
};
</script>

<style scoped lang="scss">
.umy-popup {
}
:deep(.service) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
