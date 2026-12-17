<template>
  <view class="date-filters f-col" :class="showQuick ? 'pl-[26rpx] pr-[26rpx]' : ' '">
    <scroll-view scroll-x :scroll-into-view="'date_' + goId" scroll-with-animation :show-scrollbar="false"
      v-if="showQuick">
      <view class="f-row f-a-c h-[100%] ml-[-5rpx]">
        <view class="date-item text-n" v-for="item in selList" :key="item.id" :class="{
          active:
            modelValue.map((k) => formatDateTime(new Date(k))?.slice(0, 10)).join('/') ===
            item
              .value()
              .map((k) => formatDateTime(new Date(k))?.slice(0, 10))
              .join('/')
        }" :id="'date_' +
          item
            .value()
            .map((k) => formatDateTime(new Date(k))?.slice(0, 10))
            .join('/')
            .replace(/\/|\-/g, '')
          " @tap="$emit('update:modelValue', item.value())">
          {{ $t(item.text) }}
        </view>
      </view>
    </scroll-view>
    <view class="f-row f-a-c f-s  w-[100%]" :class="showQuick ? ' pt-[20rpx]' : 'f-j-c onlyDate'">
      <uni-data-select v-if="showTimeType" v-model="timeType" :clear="false" class="!h-[78rpx] mr-[10rpx] " :localdata="[
        { value: 0, text: $t('注册时间') },
        { value: 1, text: $t('统计时间') },
      ]"></uni-data-select>
      <uni-datetime-picker v-model="date" type="daterange" start="2020-01-01" @change="change" @show="showDate(true)"
        @maskClick="showDate(false)" :placeholder="$t('请选择日期')" :end="formatDateTime(new Date()).slice(0, 10)" />
    </view>
  </view>
</template>

<script lang="ts">
import { t } from '@/i18n';
import { formatDateTime, shortcuts } from '@/utils/time';
import { computed, defineComponent, watch, type PropType, ref, onMounted, nextTick } from 'vue';
export default defineComponent({
  props: {
    modelValue: {
      type: Array as PropType<Array<string | Date>>,
      default: []
    },
    showQuick: {
      type: Boolean,
      default: true
    },
    showTimeType: {
      type: Boolean,
      default: false
    },
    sel: {
      type: Number,
      default: -1
    },
    title: {
      type: String,
      default() {
        return t('自选日期');
      }
    }
  },
  emits: ['update:modelValue', 'update:timeType', 'change', 'show'],
  setup(props, context) {
    const selList = shortcuts(['day', 'yesterday', 'last7Days', 'last30Days']);
    const visible = ref(false)
    const date = ref([] as any)
    const timeType = ref(0)
    onMounted(() => {
      nextTick(() => {
        if (props.sel != -1) {
          context.emit('update:modelValue', selList[props.sel].value());
        }
      })
    })
    const goId = computed(() => {
      return selList[
        Math.max(
          0,
          selList.findIndex(
            (x) =>
              x
                .value()
                .map((k) => formatDateTime(new Date(k))?.slice(0, 10))
                .join('/') == props.modelValue.map((k) => formatDateTime(new Date(k))?.slice(0, 10)).join('/')
          ) - 1
        )
      ]
        .value()
        .map((k) => formatDateTime(new Date(k))?.slice(0, 10))
        .join('/')
        .replace(/\/|\-/g, '');
    });

    watch(
      () => props.modelValue,
      (newVal) => {
        date.value = newVal
        context.emit('change', newVal);
      }, { immediate: true }
    );
    watch(
      () => timeType.value,
      (newVal) => {
        context.emit('update:timeType', newVal);
      }, { immediate: true }
    );
    return {
      formatDateTime,
      selList,
      goId,
      date,
      timeType,
      visible,
      showDate(e) {
        context.emit('show', e);
      },
      change(val: any) {
        context.emit('show', false);
        context.emit('update:modelValue', val);
      }
    };
  }
});
</script>

<style scoped lang="scss">
.date-filters {
  display: flex;
  justify-content: space-around;
  background-color: #fff;
  // padding: 20rpx;
  border-radius: 8rpx;

  .date-item {
    font-size: 26rpx;
    color: #666;
    padding: 0 10rpx;
    position: relative;

    &.active {
      color: var(--theme-color); // 假设蓝色为选中颜色
      font-weight: bold;

      &::after {
        content: '';
        position: absolute;
        bottom: -15rpx; // 根据实际调整
        left: 50%;
        transform: translateX(-50%);
        width: 50rpx;
        height: 6rpx;
        background-color: var(--theme-color);
        border-radius: 3rpx;
      }
    }

    &.custom-date {
      display: flex;
      font-size: 24rpx;
      align-items: center;

      .arrow-down {
        width: 0;
        height: 0;
        border-left: 8rpx solid transparent;
        border-right: 8rpx solid transparent;
        border-top: 8rpx solid #666;
        margin-left: 10rpx;
      }
    }
  }
}

.onlyDate {
  :deep(.uni-date) {
    width: unset;
    flex: unset;
  }
}

:deep(.nut-popup) {
  --nut-white: white;
}

:deep(.nut-calendar__popup) {
  padding-bottom: var(--umy-nav-bottom)
}

:deep(.uni-date__x-input) {
  white-space: nowrap
}

/* 让 uni-datetime-picker 的移动端日历真正居底，并适配安全区 */
:deep(.uni-calendar__mask) {
  position: fixed !important;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

:deep(.uni-calendar--fixed) {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  padding-bottom: var(--umy-nav-bottom);
}

.orange .date-filters :deep(.uni-datetime-picker--btn) {
  background-color: #fc5800 !important;
}

.orange .date-filters :deep(.uni-calendar-item--after-checked) {
  background-color: #fc5800 !important;
}

.orange .date-filters :deep(.uni-calendar-item--before-checked) {
  background-color: #fc5800 !important;
}
</style>
