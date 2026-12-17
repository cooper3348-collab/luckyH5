<script setup lang="ts">
import { t } from '@/i18n'
import { electricHead } from '@/pages/view/heads'
import {nextTick, onMounted, ref} from 'vue'
import dayjs from 'dayjs'
import { useUser } from '@/store'
import html2canvas from 'html2canvas'
import {isIOSDevice} from "@/utils/device";
import {imgSrc} from "@/api/axios";
import {rpxToPx} from "@/utils/rpxtopx";
import {useTheme} from "@/store/data/theme";
const theme = useTheme()
const canvasWidth =ref(0)
const canvasHeight = ref(0)
const sysInfo = uni.getSystemInfoSync()
const mUser = useUser()
const h5SaveModalVisible = ref(false)
const h5SaveImgSrc = ref('')
const canvasReWidth=ref()
const canvasReHeight=ref()
// ---------------- 浏览器信息 ----------------
let browserVersion = ''
if (typeof navigator !== 'undefined') {
  const ua = navigator.userAgent
  if (/Chrome\/([\d.]+)/.test(ua)) browserVersion = `Chrome ${RegExp.$1}`
  else if (/Safari\/([\d.]+)/.test(ua) && !/Chrome/.test(ua)) browserVersion = `Safari ${RegExp.$1}`
  else if (/Firefox\/([\d.]+)/.test(ua)) browserVersion = `Firefox ${RegExp.$1}`
  else if (/Edg\/([\d.]+)/.test(ua)) browserVersion = `Edge ${RegExp.$1}`
  else if (/MSIE ([\d.]+)/.test(ua)) browserVersion = `IE ${RegExp.$1}`
  else browserVersion = t('未知浏览器')
}

// ---------------- 系统版本 ----------------
let systemVersion = ''
if (sysInfo.platform === 'ios') {
  systemVersion = `iOS ${sysInfo.system.replace('iOS ', '')}`
} else if (sysInfo.platform === 'android') {
  systemVersion = `Android ${sysInfo.system.replace('Android ', '')}`
} else {
  systemVersion = sysInfo.system || t('未知系统')
}

// ---------------- 列表数据 ----------------
const list = ref([
  { name: t('会员账号'), value: mUser.user.Account },
  { name: t('会员UID'), value: mUser.user.Id },
  { name: t('登录端口'), value: sysInfo.platform },
  { name: t('登录IP'), value: mUser.user.LastLoginIp },
  { name: t('手机系统版本'), value: systemVersion },

  // #ifndef APP-PLUS
  { name: t('当前浏览器版本'), value: browserVersion },
  // #endif

  { name: t('APP当前版本'), value: sysInfo.appWgtVersion || sysInfo.appVersion },
  { name: t('当前时间'), value: dayjs().format('YYYY-MM-DD HH:mm:ss') }
])
function drawDeviceInfoCard(
    ctx: UniNamespace.CanvasContext,
    list: { name: string; value: string }[],
    width: number
) {
  let y = rpxToPx(26)

  // 背景
  ctx.setFillStyle('#f6f6f6')
  ctx.fillRect(0, 0, width, canvasHeight.value)

  list.forEach((item, index) => {
    // 白色卡片
    ctx.setFillStyle('#ffffff')
    ctx.fillRect(20, y, width - 40, rpxToPx(100))
    // 左侧 name
    ctx.setFillStyle('#424653')
    ctx.setFontSize(rpxToPx(28))
    ctx.setTextAlign('left')
    ctx.fillText(item.name, 40, y + rpxToPx(60))
    if(item.value!=undefined){
      // 右侧 value（右对齐）
      ctx.setFillStyle(theme.getTheme === 'orange' ? '#fc5800' : '#7e88ad')
      ctx.setFontSize(rpxToPx(26))
      ctx.setTextAlign('right')
      ctx.fillText(item.value, width - 40, y + rpxToPx(60))
    }



    y +=  rpxToPx(120)
  })
}

// ---------------- 截图保存逻辑 ----------------
const captureAndSave = async () => {
  uni.showLoading()
  saveImage()
}

onMounted(()=>{
  nextTick(()=>{
    setTimeout(()=>{
      uni.createSelectorQuery()
          .select("#captureBox")
          .boundingClientRect(rect => {
            canvasWidth.value = rect.width
            canvasHeight.value = rect.height+rpxToPx(50)
            console.log(123123123,canvasHeight.value, canvasWidth.value )
          }).exec()
    },500)
  })
})
function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
async function saveImage(){
  try {
    canvasReWidth.value = canvasWidth.value
    canvasReHeight.value = canvasHeight.value
    // 🔥 关键：等 canvas DOM 真正更新
    await nextTick()
    await sleep(1000)
    await drawToCanvas({
      width: canvasWidth.value,
      height: canvasHeight.value,
      toastText: t('图片已下载')
    })
  } catch (e) {
    console.error(e)
    uni.showToast({ title: t('截图异常'), icon: 'none' })
  }
}

function waitRender(done: () => void) {
  setTimeout(() => {
    setTimeout(() => {
      setTimeout(done, 0)
    }, 0)
  }, 0)
}

/**
 * 通用 canvas 绘制 + 保存
 */
async function drawToCanvas(options: {
  width: number       // canvas 宽度
  height: number      // canvas 高度
  toastText: string   // 保存成功提示
}) {
  const { width, height,  toastText } = options
  const realWidth = width * uni.getSystemInfoSync().pixelRatio
  const realHeight = height * uni.getSystemInfoSync().pixelRatio
  const ctx = uni.createCanvasContext('shareCanvas')
  try {
    drawDeviceInfoCard(ctx, list.value, width)
    ctx.draw(false, () => {
      waitRender(() => {
        uni.canvasToTempFilePath({
          canvasId: 'shareCanvas',
          x: 0,
          y: 0,
          width,
          height,
          destWidth: realWidth,
          destHeight: realHeight,
          quality: 1,
          success(res) {
            saveTempImage(res.tempFilePath, toastText)
          },
          fail(err) {
            console.error('canvas 导出失败', err)
          },
          complete() {
            uni.hideLoading()
          }
        })
      })
    })
  } catch (err) {
    console.error('drawToCanvas error', err)
    uni.showToast({ title: '图片生成失败', icon: 'none' })
  }
}
function saveTempImage(tempFilePath: string, toastText: string) {
  // #ifdef APP-PLUS
  uni.saveImageToPhotosAlbum({
    filePath: tempFilePath,
    success: () => uni.showToast({ title: toastText, icon: 'none' }),
    fail: err => console.error('保存失败', err)
  })
  // #endif

  // #ifdef H5
  // Android / PC 直接下载
  if(isIOSDevice()){
    h5SaveImgSrc.value=tempFilePath
    h5SaveModalVisible.value=true
  }else{
    const a = document.createElement('a')
    a.href = tempFilePath
    a.download = 'image.png'
    a.click()
    uni.showToast({ title: toastText, icon: 'none' })
  }
  // #endif
}

</script>

<template>
  <view class="f-col h-[100%]">
    <electricHead :title="$t('设备信息')" bar-class="!bg-[white]">
      <template #right>
        <view class="fz-14 pr-[4rpx] text-[#424653]" @tap="captureAndSave">{{ $t('截图保存') }}</view>
      </template>
    </electricHead>

    <!-- ✅ 截图区域 -->
    <view id="captureBox" class="f-col mt-[12rpx] fz-14 bg-[#f6f6f6] p-[26rpx] rounded-[12rpx]">
      <view
          v-for="(item, index) in list"
          :key="index"
          class="f-row f-a-c j-s-e p-[30rpx] bg-[white] rounded-[8rpx] mb-[10rpx]"
          :class="index != list.length - 1 ? 'border-1 border-[#e1e1e178]' : ''"
      >
        <view class="text-[#424653] font-[700]">{{ item.name }}</view>
        <view class="text-[#7e88ad] break-all text-right ml-[20rpx]">{{ item.value }}</view>
      </view>
    </view>
  </view>
  <canvas
      canvas-id="shareCanvas"
      :style="{width: canvasReWidth  + 'px', height: canvasReHeight  + 'px', position:'absolute', top:'-3000px', left:'-3000px'}"
      :width="canvasReWidth "
      :height="canvasReHeight "
  />
  <!-- H5 iOS 长按保存 -->
  <nut-popup
      v-model:visible="h5SaveModalVisible"
      pop-class="!bg-[white] rounded-[20rpx] p-[20rpx] f-col f-a-c"
      position="center"
      :z-index="5000">
    <view class="f-col w-[640rpx]">
      <view class="fz-14 mb-[20rpx] text-center">{{t('长按图片保存到相册')}}</view>
      <!-- 关键：必须是原生 img -->
      <img
          :src="h5SaveImgSrc"
          class="save-img w-[640rpx]"
          draggable="false"
      />
      <view class="fz-16 text-[#353639] text-center" @tap="h5SaveModalVisible=false">{{t('关闭')}}</view>
    </view>
  </nut-popup>

</template>

<style lang="scss" scoped>
#captureBox {
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}
.save-img {

  /* ⭐ iOS 长按必备 */
  -webkit-touch-callout: default;
  -webkit-user-select: none;
}
.orange .text-\[\#7e88ad\] {
  color: #fc5800 !important;
}
</style>
