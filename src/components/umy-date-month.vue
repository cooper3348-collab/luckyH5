<template>
  <view class="container">
    <!-- 操作按钮 -->
    <view class="footer f-row j-s-e mx-[36rpx] my-[20rpx]">
      <view class="btn cancel" @click="onCancel">
        {{ $t('取消') }}
      </view>
      <view class="btn confirm" @click="onConfirm">
        {{ $t('确认') }}
      </view>
    </view>

    <!-- 年月选择 -->
    <picker-view
        class="picker-view"
        :value="pickerIndex"
        @change="onPickerChange"
    >
      <picker-view-column>
        <view class="item" v-for="y in years" :key="y">
          {{ y + $t('年') }}
        </view>
      </picker-view-column>

      <picker-view-column>
        <view class="item" v-for="m in months" :key="m">
          {{ m + $t('月') }}
        </view>
      </picker-view-column>
    </picker-view>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'

/**
 * ======================
 * Props / Emits
 * ======================
 */
const props = defineProps({
  /** v-model：Date */
  modelValue: {
    type: Date,
    default: null
  },

  /** 最小日期（默认今天 -10 年） */
  minDate: {
    type: Date,
    default: () => {
      const d = new Date()
      d.setFullYear(d.getFullYear() - 10)
      return d
    }
  },

  /** 最大日期（默认今天 +10 年） */
  maxDate: {
    type: Date,
    default: () => {
      const d = new Date()
      d.setFullYear(d.getFullYear() + 10)
      return d
    }
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

/**
 * ======================
 * 内部状态
 * ======================
 */
const years = ref([])
const months = ref([])

const pickerIndex = ref([0, 0])
const selectedYear = ref(0)
const selectedMonth = ref(0)

const minYear = ref(0)
const minMonth = ref(0)
const maxYear = ref(0)
const maxMonth = ref(0)

/**
 * ======================
 * 工具函数
 * ======================
 */
const getMonthsByYear = (year) => {
  if (year === minYear.value && year === maxYear.value) {
    console.log(123123)
    return Array.from(
        { length: maxMonth.value - minMonth.value + 1 },
        (_, i) => minMonth.value + i
    )
  }

  if (year === minYear.value) {
    return Array.from(
        { length: 12 - minMonth.value + 1 },
        (_, i) => minMonth.value + i
    )
  }

  if (year === maxYear.value) {
    return Array.from(
        { length: maxMonth.value },
        (_, i) => i + 1
    )
  }

  return Array.from({ length: 12 }, (_, i) => i + 1)
}

/**
 * ======================
 * 核心重建函数（唯一入口）
 * ======================
 */
const rebuildByRange = (targetDate) => {
  minYear.value = props.minDate.getFullYear()
  minMonth.value = props.minDate.getMonth() + 1
  maxYear.value = props.maxDate.getFullYear()
  maxMonth.value = props.maxDate.getMonth() + 1

  // 年份列表
  years.value = []
  for (let y = minYear.value; y <= maxYear.value; y++) {
    years.value.push(y)
  }

  // 目标年月
  const base = targetDate ?? new Date()
  let year = base.getFullYear()
  let month = base.getMonth() + 1

  // 年兜底
  if (year < minYear.value) year = minYear.value
  if (year > maxYear.value) year = maxYear.value

  // 月兜底
  months.value = getMonthsByYear(year)
  if (!months.value.includes(month)) {
    month = months.value[0]
  }

  selectedYear.value = year
  selectedMonth.value = month

  pickerIndex.value = [
    years.value.indexOf(year),
    months.value.indexOf(month)
  ]
}

/**
 * ======================
 * Watch
 * ======================
 */
watch(
    () => [props.minDate, props.maxDate, props.modelValue],
    () => {
      rebuildByRange(props.modelValue)
    },
    { immediate: true }
)

/**
 * ======================
 * Picker 滚动
 * ======================
 */
const onPickerChange = (e) => {
  let [yearIndex, monthIndex] = e.detail.value
  const year = years.value[yearIndex]

  const newMonths = getMonthsByYear(year)
  months.value = newMonths

  if (monthIndex >= newMonths.length) {
    monthIndex = newMonths.length - 1
  }

  pickerIndex.value = [yearIndex, monthIndex]
  selectedYear.value = year
  selectedMonth.value = newMonths[monthIndex]
}

/**
 * ======================
 * 操作
 * ======================
 */
const onConfirm = () => {
  const date = new Date(selectedYear.value, selectedMonth.value - 1, 1)
  emit('update:modelValue', date)
  emit('confirm', date)
}

const onCancel = () => {
  emit('cancel')
}
</script>

<style scoped>
.container {
  background: #fff;
}

.picker-view {
  height: 400rpx;
}

.item {
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 30rpx;
}

:deep(.uni-picker-view-indicator) {
  height: 80rpx;
}

.cancel {
  color: #999;
}

.confirm {
  color: #2979ff;
  font-weight: 500;
}
</style>
