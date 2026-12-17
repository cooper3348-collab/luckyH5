<template>
  <view class="f-col f-a-c">
    <umy-img src="@/static/electric_purple/yaoqingb.jpeg" class="w-[750rpx] f-col" v-if="haveData && image == ''" />
    <umy-img :src="imgSrc(image)" class="w-[750rpx] f-col" v-else-if="haveData" />
    <view class="mt-[102rpx] bottom fz-16 text-[#f5f7fc] mb-[144rpx] px-[88rpx]  h-[71rpx] f-col f-cc rounded-[10rpx]"
      @tap.stop="clickGoShare" v-if="!showUser">{{ $t('立即邀请') }}
    </view>
    <view class="mt-[120rpx] f-row  mb-[144rpx] px-[45rpx] w-[100%]" v-else>
      <view class="mt-[60rpx] bottom fz-16 text-[#f5f7fc] h-[71rpx] f-col f-cc rounded-[10rpx] flex-1"
        @tap.stop="clickGoShare">
        {{ $t('立即邀请') }}
      </view>
      <view class="f-col flex-1">
        <view class="w-[140rpx] ml-[auto] p-r f-col">
          <umy-img src="@/static/electric_purple/support_invite_bg.png" class="w-[140rpx]" />
          <view class="p-a top-[5rpx] left-0 w-[100%] text-c f-c text-[white] z-[2] fz-12">
            {{ $t('专属彩金') }}
          </view>
        </view>
        <view class="ml-[24rpx] bottom fz-16 text-[#f5f7fc]  h-[71rpx] f-col f-cc rounded-[10rpx] "
          @tap.stop="goSupport">{{ $t('好友扶持') }}
        </view>
      </view>
    </view>
  </view>
  <canvas canvas-id="shareCanvas"
    :style="{ width: canvasReWidth + 'px', height: canvasReHeight + 'px', position: 'absolute', top: '-3000px', left: '-3000px' }"
    :width="canvasReWidth" :height="canvasReHeight" />
  <nut-popup v-model:visible="popupIndex" @close="popupIndex = false"
    pop-class="!bg-[unset] h-[100vh] f-col f-j-c f-a-c " position="bottom" :z-index="4001">
    <view id="captureBox" class="p-r mb-[120rpx] f-col">
      <umy-img src="@/static/electric_purple/share_top_bg.jpeg" class="w-[700rpx]" v-if="QrImage == ''" />
      <umy-img :src="imgSrc(QrImage)" class="w-[700rpx]" />
      <view id="qrBox" class="p-a bottom-[42rpx] left-[460rpx]">
        <umy-qr :value="detailData.InviteUrl" size="200rpx" ref="qrRef" />
      </view>
    </view>

    <view class="bg-[white] rounded-[20rpx_20rpx_0_0]  w-full p-a bottom-[0] f-col  !pb-[var(--umy-nav-bottom)]">
      <view class="f-row mt-[25rpx] fz-12 text-[#353639]">
        <view class="f-col ml-[34rpx] f-a-c" @tap.stop="saveLink">
          <umy-img src="@/static/electric_purple/share_save_link.png" class="w-[80rpx]" />
          <view class="mt-[28rpx]">{{ $t('保存链接') }}</view>
        </view>
        <view class="f-col ml-[69rpx] f-a-c" @tap.stop="startSave">
          <umy-img src="@/static/electric_purple/share_save_photo.png" class="w-[80rpx]" />
          <view class="mt-[28rpx]">{{ $t('保存图片') }}</view>
        </view>
        <view class="f-col ml-[69rpx] f-a-c" @tap.stop="captureAndSave('qr')">
          <umy-img src="@/static/electric_purple/share_save_code.png" class="w-[80rpx]" />
          <view class="mt-[28rpx]">{{ $t('保存二维码') }}</view>
        </view>
      </view>
      <view class="w-full h-[16rpx] bg-[#F4F5FB] mt-[32rpx] " />
      <view class="text-[#353639] fz-15 py-[28rpx] text-center" @tap.stop="popupIndex = false">{{ $t('取消') }}</view>
    </view>
  </nut-popup>
  <!-- H5 iOS 长按保存 -->
  <nut-popup v-model:visible="h5SaveModalVisible" pop-class="!bg-[white] rounded-[20rpx] p-[20rpx] f-col f-a-c"
    position="center" :z-index="5000">
    <view class="f-col w-[640rpx]">
      <view class="fz-14 mb-[20rpx] text-center">{{ t('长按图片保存到相册') }}</view>
      <!-- 关键：必须是原生 img -->
      <img :src="h5SaveImgSrc" class="save-img w-[640rpx]" draggable="false" />
      <view class="fz-16 text-[#353639] text-center mt-[20rpx]" @tap="h5SaveModalVisible = false">{{ t('关闭') }}</view>
    </view>
  </nut-popup>
</template>

<script setup lang="ts">
import { t } from '@/i18n'
import { onShow } from '@dcloudio/uni-app';
import { computed, nextTick, ref, watch } from 'vue';
import { baseUrl, imgSrc } from "@/api/axios";
import QueryString from "qs";
import { getUserInviteInfo, invitePlanCfgInfo } from "@/api/user";
import html2canvas from 'html2canvas'
import { useConfig, useUser } from "@/store";
import { coopSupportInfo } from "@/api/coop";
import UQRCode from "uqrcodejs";
import { rpxToPx } from "@/utils/rpxtopx";
import { isIOSDevice } from "@/utils/device";
const popupIndex = ref(false);
const haveData = ref(false)
const image = ref('')
const qrRef = ref(null)
const QrImage = ref('')
const showUser = ref(false)
const size = rpxToPx(200)
const emits = defineEmits(['show']);
const h5SaveModalVisible = ref(false)
const h5SaveImgSrc = ref('')
const detailData = ref({
  Level1Count: 0, // 一级会员数量
  Level1Kickback: '', // 一级会员佣金
  Level2Count: 0, // 二级会员数量
  Level2Kickback: '', // 二级会员佣金
  SpreadCode: '',
  AppURL: ''
});

function getHome() {
  getUserInviteInfo({}).then((res) => {
    detailData.value = res.data;
  });
  invitePlanCfgInfo().then((res) => {
    haveData.value = true
    image.value = res.Image
    QrImage.value = res.QrImage
  })
  coopSupportInfo().then((res) => {
    showUser.value = res.UserSupportInfo?.HighSupportInfo?.IsShow || res.UserSupportInfo?.NormalSupportInfo?.IsShow
    res.agnet = false
    uni.setStorageSync('support', res)
  })
}
const canvasWidth = ref(0)
const canvasHeight = ref(0)
const canvasReWidth = ref()
const canvasReHeight = ref()
const copy = (data: string) => {
  uni.setClipboardData({
    data, showToast: false, success: function () {
      uni.showToast({
        title: t('内容已经复制')
      })
    }
  });
};
function clickGoShare() {
  popupIndex.value = true
  nextTick(() => {
    setTimeout(() => {
      uni.createSelectorQuery()
        .select("#captureBox")
        .boundingClientRect(rect => {
          canvasWidth.value = rect.width
          canvasHeight.value = rect.height
        }).exec()
    }, 500)
  })
}
function saveLink() {
  copy(detailData.value.InviteUrl);
  popupIndex.value = false
}
function goSupport() {
  uni.navigateTo({
    url: `/pages/me/menu?name=support&title=` + t('扶持计划')
  });
}
onShow(getHome);

function waitRender(done: () => void) {
  setTimeout(() => {
    setTimeout(() => {
      setTimeout(done, 0)
    }, 0)
  }, 0)
}
function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}
/**
 * 获取可用于 canvas 绘制的本地路径
 * 网络图片自动下载，本地图片自动 getImageInfo
 */
async function getCanvasImagePath(url: string, isBg: boolean): Promise<string> {
  // 网络图片：下载
  if (url.startsWith('http')) {
    return new Promise((resolve, reject) => {
      uni.downloadFile({
        url,
        success: res => {
          if (res.statusCode === 200) {
            if (isBg) {
              uni.getImageInfo({
                src: res.tempFilePath,
                success: function (image) {
                  console.log(canvasWidth.value, canvasHeight.value);
                  canvasHeight.value = image.height * canvasWidth.value / image.width
                  console.log(canvasWidth.value, canvasHeight.value);
                  console.log(image.width, image.height);
                  nextTick(() => {
                    setTimeout(() => {
                      resolve(res.tempFilePath)
                    }, 1000)
                  })


                }
              });
            } else {
              resolve(res.tempFilePath)
            }
          } else {
            reject(new Error('下载图片失败: ' + res.statusCode))
          }
        },
        fail: err => reject(err)
      })
    })
  }

  // 本地图片：getImageInfo 获取真实路径
  return new Promise((resolve, reject) => {
    uni.getImageInfo({
      src: url,
      success: res => resolve(res.path),
      fail: err => reject(err)
    })
  })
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
  if (isIOSDevice()) {
    h5SaveImgSrc.value = tempFilePath
    h5SaveModalVisible.value = true
  } else {
    const a = document.createElement('a')
    a.href = tempFilePath
    a.download = 'image.png'
    a.click()
    uni.showToast({ title: toastText, icon: 'none' })
  }
  // #endif
}


/**
 * 通用 canvas 绘制 + 保存
 */
async function drawToCanvas(options: {
  bgSrc: string       // 背景图 URL 或本地路径
  qrSrc: string       // 二维码 URL 或本地路径
  width: number       // canvas 宽度
  height: number      // canvas 高度
  qrSize: number      // 二维码尺寸
  qrX: number         // 二维码绘制 x
  qrY: number         // 二维码绘制 y
  toastText: string   // 保存成功提示
}) {
  const { bgSrc, qrSrc, width, height, qrSize, qrX, qrY, toastText } = options
  const realWidth = width * uni.getSystemInfoSync().pixelRatio
  const realHeight = height * uni.getSystemInfoSync().pixelRatio
  const ctx = uni.createCanvasContext('shareCanvas')

  try {
    // 1️⃣ 获取可绘制路径
    let localQr = ""
    if (qrSrc != "") {
      localQr = await getCanvasImagePath(qrSrc, false)
    }
    // 2️⃣ 绘制
    ctx.drawImage(bgSrc, 0, 0, width, height)
    if (localQr != "") {
      ctx.drawImage(localQr, qrX, qrY, qrSize, qrSize)
    }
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


async function saveImage() {
  try {
    const qrPath = await qrRef.value.toTempFilePath()
    // 🔥 关键：等 canvas DOM 真正更新

    const bgSrc = QrImage.value != "" ? imgSrc(QrImage.value) : '/static/electric_purple/share_top_bg.jpeg'
    const localBg = await getCanvasImagePath(bgSrc, true)
    canvasReWidth.value = canvasWidth.value
    canvasReHeight.value = canvasHeight.value
    await nextTick()
    await sleep(1000)
    // 保存整张海报
    await drawToCanvas({
      bgSrc: localBg,
      qrSrc: qrPath.tempFilePath,
      width: canvasWidth.value,
      height: canvasHeight.value,
      qrSize: rpxToPx(200),
      qrX: rpxToPx(460),
      qrY: canvasHeight.value - rpxToPx(244),
      toastText: t('图片已下载')
    })
  } catch (e) {
    console.error(e)
    uni.showToast({ title: t('截图异常'), icon: 'none' })
  }
}

async function saveImagCode() {
  try {
    // 获取二维码本地路径
    const qrRes = await qrRef.value.toTempFilePath()
    // 设置 canvas 尺寸
    canvasReWidth.value = size
    canvasReHeight.value = size
    await nextTick()
    await sleep(1000)
    const localBg = await getCanvasImagePath(qrRes.tempFilePath, false)
    await drawToCanvas({
      bgSrc: localBg,
      qrSrc: "",
      width: size,
      height: size,
      qrSize: size,
      qrX: 0,
      qrY: 0,
      toastText: t('二维码已下载')
    })
  } catch (err) {
    console.error(err)
    uni.showToast({ title: t('截图异常'), icon: 'none' })
  }
}
const startSave = async () => {
  uni.showLoading()
  uni.createSelectorQuery()
    .select("#captureBox")
    .boundingClientRect(rect => {
      canvasWidth.value = rect.width
      canvasHeight.value = rect.height
      captureAndSave('all')
    }).exec()
}
// ---------------- 截图保存逻辑 ----------------
const captureAndSave = async (mode = 'all') => {
  // mode = 'all' 保存整个区域
  // mode = 'qr'  只保存二维码部分
  await uni.showLoading()
  if (mode == "all") {
    await saveImage()
  } else {
    await saveImagCode()
  }
  popupIndex.value = false
}

watch(() => popupIndex.value, () => {
  emits('showList', popupIndex.value)
})

</script>

<style lang="scss" scoped>
.bottom {
  background-image: linear-gradient(to top, #be7efd, #9d45f6, #af4cfb), linear-gradient(to top, #9231f5, #9231f5);
}

.orange .bottom {
  background-image: linear-gradient(to top, #ffb37a, #ff8a3d, #fc6b1f), linear-gradient(to top, #fc5800, #fc5800);
}

.app_h {
  // #ifdef APP
  height: unset !important;
  // #endif
}

.save-img {

  /* ⭐ iOS 长按必备 */
  -webkit-touch-callout: default;
  -webkit-user-select: none;
}
</style>
