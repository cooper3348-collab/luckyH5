<template>
  <umy-click-captcha
      v-if="isClick"
      :modelValue="modelValue"
      :ID="ID"
      @update:modelValue="(v) => emit('update:modelValue', v)"
      @update:ID="(v) => emit('update:ID', v)"
      @success="(d) => emit('success', d)"
      @netError="emit('netError')"
  />
  <nut-popup
      v-else
      v-model:visible="popupVisible"
      position="center"
      overlay-class="nested-popup"
      @close="close"
  >
    <view class="captcha-box">

      <!-- 标题和关闭 -->
      <view class="f-row j-s-e border-b-1 border-[#e7e7e7] py-[20rpx] px-[40rpx]">
        <view class="title">{{ $t('请完成安全验证') }}</view>
        <uni-icons type="closeempty" size="20" @tap="close"/>
      </view>

      <!-- 图片区域 -->
      <view class="img-area mx-[20rpx] mt-[20rpx]  f-row">
        <image :src="bgImg" class="bg rounded-[8rpx]" mode="widthFix"/>
        <image :src="cutImg"
               class="cut"
               mode="widthFix"
               :style="{
          left: cutX + 'px' ,
          top: cutT+ 'px',
          width:cutW+'px',
        }"
        />
        <view class="tools">
          <uni-icons type="refreshempty" class="tool" @tap="refresh()"/>
        </view>
      </view>

      <!-- 滑块区域 -->
      <view class="slider-area px-[20rpx] py-[24rpx]">
        <view class="slider-track">
          <view class="tip p-a left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 fz-14 z-[1]">
            {{ $t('向右拖动滑块完成拼图') }}
          </view>
          <view class="slider-progress z-[2] p-a" :style="progressStyle"/>
          <!-- #ifdef APP -->
          <view class="slider-handle z-[2]"
                @touchstart.stop.prevent="startDrag"
                @touchmove.stop.prevent="onDrag"
                @touchend.stop.prevent="endDrag"
                :style="handleStyle">
            <uni-icons type="arrow-right" size="24" color="#4a9af4"  class="!text-[#4a9af4]"></uni-icons>
          </view>
          <!-- #endif -->

          <!-- #ifdef H5  -->
          <view class="slider-handle z-[2]"
                @touchstart.stop.prevent="startDrag"
                @mousedown.stop.prevent="startDrag"
                :style="handleStyle">
            <uni-icons type="arrow-right" size="24" color="" class="!text-[#4a9af4]"></uni-icons>
<!--            <text class="handle-text">></text>-->
          </view>
          <!-- #endif -->
        </view>
      </view>

    </view>
  </nut-popup>
</template>

<script setup>
import { ref, computed, watch,onMounted } from "vue"
import { puzzle } from "@/api/user"
import { rpxToPx } from "@/utils/rpxtopx"
import { useConfig } from "@/store"
import UmyClickCaptcha from "@/components/umy-clickCaptcha.vue"

const isClick = computed(() => useConfig().showClickCaptcha)

const props = defineProps({
  modelValue: Boolean,
  ID: String,
})
const emit = defineEmits(["update:modelValue", "success","update:ID","netError"])

// 控制弹窗显示
const popupVisible = computed({
  get: () => {
    return props.modelValue
  },
  set: (v) => {
    console.log(123123123)
    emit("update:modelValue", v)
  }
})

// 图片和滑块数据
const bgImg = ref("")
const cutImg = ref("")
const key = ref('')
const cutX = ref(0)
const cutT = ref(0)
const cutW = ref(0)
const max = ref(0)
const rate = ref(1)

const loadFailed = ref(false)

// 获取验证码数据；预取失败不提示，弹窗打开后的失败才通知外部
function getData(notify = true) {
  puzzle().then((res) => {
    console.log(res)
    if (!res?.status?.Code || res.status.Code === 'ES_9999') {
      loadFailed.value = true
      if (notify) emit('netError')
      return
    }
    loadFailed.value = false
    bgImg.value = `data:image/png;base64,${res.data.BackgroudImg}`
    cutImg.value = `data:image/png;base64,${res.data.BlockImg}`
    max.value = rpxToPx(560)
    console.log(max.value,res)
    rate.value = max.value / res.data.BgWidth
    cutT.value = rate.value * res.data.Y
    cutW.value = rate.value * res.data.BkWidth
    key.value = res.data.CaptchaKey
    max.value = max.value - cutW.value
    console.log(max.value,rate.value)
    emit('update:ID', res.data.CaptchaKey || '');
  })
}
onMounted(() => {
  if (!isClick.value) getData(false)
})
watch(
    () => props.modelValue,
    (v) => {
      if (v && !isClick.value && loadFailed.value) refresh()
    }
)
// 拖动逻辑
let isDragging = false
let startX = 0

function startDrag(e) {
  // #ifdef APP
  startX = e.touches[0].clientX
  // #endif

  // #ifdef H5
  e.preventDefault()
  isDragging = true
  if (e.type === 'touchstart') {
    startX = e.touches[0].clientX
    document.addEventListener('touchmove', onDrag, { passive: false })
    document.addEventListener('touchend', endDrag)
  } else if (e.type === 'mousedown') {
    startX = e.clientX
    document.addEventListener('mousemove', onDrag)
    document.addEventListener('mouseup', endDrag)
  }
  // #endif
}

function onDrag(e) {
  // #ifdef H5
  if (!isDragging) return
  e.preventDefault()
  let clientX = 0
  if (e.type.startsWith('touch')) {
    clientX = e.touches[0].clientX
  } else {
    clientX = e.clientX
  }
  let offset = clientX - startX
  if (offset < 0) offset = 0
  if (offset > max.value) offset = max.value
  cutX.value = offset
  // #endif

  // #ifdef APP
  let offset = e.touches[0].clientX - startX
  if (offset < 0) offset = 0
  if (offset > max.value) offset =  max.value
  cutX.value = offset
  // #endif
}

function endDrag(e) {
  // #ifdef H5
  if (!isDragging) return
  isDragging = false
  if (e.type === 'mouseup') {
    document.removeEventListener('mousemove', onDrag)
    document.removeEventListener('mouseup', endDrag)
  } else if (e.type === 'touchend') {
    document.removeEventListener('touchmove', onDrag)
    document.removeEventListener('touchend', endDrag)
  }
  // #endif
  emit("success", { x: cutX.value / rate.value, y: parseInt(cutT.value / rate.value) })
}

// 刷新
function refresh() {
  cutX.value = 0
  getData(!!props.modelValue)
}

// 关闭
function close() {
  cutX.value = 0
  popupVisible.value = false
}

// 监听外部 ID 变化，自动刷新
watch(
    () => props.ID,
    (newVal) => {
      if (!newVal && !isClick.value) refresh()
    }
)

// 样式绑定
const progressStyle = computed(() => ({ width: cutX.value + "px" }))
const handleStyle = computed(() => ({ left: cutX.value + "px" }))
</script>

<style scoped>
.captcha-box {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  width: 600rpx;
}

.title {
  font-size: 32rpx;
  text-align: center;
  font-weight: 600;
}

.img-area {
  width: 560rpx;
  border-radius: 8rpx;
  overflow: hidden;
  position: relative;
}

.bg {
  width: 100%;
  height: 100%;
}

.cut {
  position: absolute;
}

.tools {
  display: flex;
  gap: 20rpx;
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
}

.tool {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, .8);
  display: flex;
  justify-content: center;
  align-items: center;
}

.slider-track {
  width: 100%;
  height: 80rpx;
  background: #f5f5f5;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  position: relative;
  box-sizing: border-box;
}

.slider-progress {
  height: 100%;
  background: rgba(193, 214, 249, 0.6);
  border-radius: 6rpx 0 0 6rpx;
}

.slider-handle {
  width: 100rpx;
  height: 100%;
  background: #fff;
  border: 2rpx solid #d0d0d0;
  border-radius: 6rpx;
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  user-select: none;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.12);
  box-sizing: border-box;
}

:deep(.uni-icons) {
  color: #4a9af4 !important;

}

.tip {
  text-align: center;
  color: #999;
  white-space: nowrap;
}
</style>
