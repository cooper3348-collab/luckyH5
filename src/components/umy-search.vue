<template>
  <nut-searchbar class="umy-search" v-model="val" :class="{ readonly_disabled: disabled || readonly }"
    @change="(val, _e) => $emit('change', val)" @search="(val) => $emit('search', val)" :placeholder="placeholder"
    :clearable="clearable">
    <template #rightin>
      <view class="f-row f-cc px-[16rpx] h-[60rpx]" @click="onIconTap">
        <nut-icon size="24rpx" name="search"></nut-icon>
      </view>
    </template>
  </nut-searchbar>
</template>

<script lang="ts">
import { t } from '@/i18n';
import { defineComponent, ref, watch } from 'vue';

export default defineComponent({
  props: {
    placeholder: {
      type: String,
      default: () => t('请输入内容')
    },
    modelValue: {
      type: String,
      default: ''
    },
    clearable: {
      default: false
    },
    readonly: {
      default: false
    },
    disabled: {
      default: false
    }
  },
  emits: ['change', 'search'],
  setup(props, context) {
    const val = ref('');
    const onIconTap = () => {
      context.emit('search', val.value);
    };
    return {
      val,
      onIconTap,
      clear: () => {
        val.value = '';
      }
    };
  }
});
</script>

<style scoped>
.readonly_disabled {
  pointer-events: none !important;
}
</style>
