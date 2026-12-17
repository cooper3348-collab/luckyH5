<template>
  <!-- 无限代模式：多方案手风琴 -->
  <template v-if="promoCfg?.InfiniteMode === 1">
    <view class="f-col f-cc w-[100%]">
      <view v-for="item in promoList" :key="item.Id" class="promo-card w-[100%] mb-[20rpx]">
        <view class="f-row f-a-c j-s-e promo-header px-[26rpx] py-[24rpx]" @tap.stop="toggleExpand(item)">
          <view class="f-row f-a-c j-s-e">
            <view class="w-[6rpx] h-[40rpx] bg-[#7934D9]"></view>
            <text class="fz-15 font-[600] ml-[20rpx] promo-name">{{ item.Name }}</text>

          </view>
          <view class="f-row f-a-c">
            <text v-if="promoCfg?.AllowLook" class="fz-15 mx-[20rpx] text-[var(--theme-color)]"
              @tap.stop="goLook(item)">{{ $t('查看') }}</text>
            <text v-if="promoCfg?.AllowModify" class="fz-15 mx-[20rpx] text-[var(--theme-color)]"
              @tap.stop="goEdit(item)">{{ $t('编辑方案') }}</text>
            <nut-icon name="triangle-down" size="28rpx" v-if="expandedId !== item.Id" />
            <nut-icon name="triangle-up" size="28rpx" v-else />
          </view>

        </view>
        <view v-if="expandedId === item.Id" class="f-col f-cc">
          <view class="p-r w-[100%] f-col min-h-[400rpx]" id="captureBox">
            <umy-img :src="imgSrc(detailData.AppBackground)" class="w-[100%]"
              v-if="detailData.AppBackground != '' && detailData.AppBackground != '-1'" />
            <umy-img src="@/static/venture/fx.png" class="w-[100%]" v-else-if="detailData.AppBackground == ''" />
            <view id="qrBox" class="p-a w-[280rpx] h-[280rpx] p-a left-[18rpx] top-[190rpx] ">
              <umy-qr size="280rpx" id="qr_01" canvasTime="share_qr" :value="item.LongLink" ref="qrRef" />
            </view>
          </view>
          <view class="input-box">
            <input class="input" v-model="item.LongLink" disabled />
            <view class="btn" @tap.stop="copy(item.LongLink)">{{ $t('复制') }}</view>
          </view>
          <view class="f-row j-s-e mt-[46rpx] btn-line px-[26rpx] w-[100%]">
            <view class="btn" @tap="startSave">{{ $t('保存图片') }}</view>
            <view class="btn" @tap="saveIMG">{{ $t('保存二维码') }}</view>
            <view class="btn apply-link-btn" :class="{ readonly: item.ShortStatus !== 0 && item.ShortStatus !== 3 }"
              @click.stop="applyShortLink(item)">{{ $t('申请短链接') }}</view>
          </view>
          <view v-if="item.ShortLink" class="input-box" style="margin-top: 40rpx;">
            <input class="input" v-model="item.ShortLink" disabled />
            <view class="btn" @tap.stop="copy(item.ShortLink)">{{ $t('复制') }}</view>
          </view>
        </view>
      </view>
    </view>
  </template>
  <!-- 普通合营模式：旧版单方案 -->
  <template v-else>
    <view class="f-col f-cc">
      <view class="p-r w-[100%] f-col min-h-[400rpx]" id="captureBox">
        <umy-img :src="imgSrc(detailData.AppBackground)" class="w-[100%]"
          v-if="detailData.AppBackground != '' && detailData.AppBackground != '-1'" />
        <umy-img src="@/static/venture/fx.png" class="w-[100%]" v-else-if="detailData.AppBackground == ''" />
        <view id="qrBox" class="p-a w-[280rpx] h-[280rpx] p-a left-[18rpx] top-[190rpx] ">
          <umy-qr size="280rpx" id="qr_01" canvasTime="share_qr" :value="shortLinkOps.LongLink" ref="qrRef" />
        </view>
      </view>
      <view class="input-box">
        <input class="input" v-model="shortLinkOps.LongLink" disabled />
        <view class="btn" @tap.stop="copy(shortLinkOps.LongLink)">{{ $t('复制') }}</view>
      </view>
      <view class="f-row j-s-e mt-[46rpx] btn-line px-[26rpx] w-[100%]">
        <view class="btn" @tap="startSave">{{ $t('保存图片') }}</view>
        <view class="btn" @tap="saveIMG">{{ $t('保存二维码') }}</view>
        <view class="btn apply-link-btn" :class="{ readonly: shortLinkOps.Status !== 0 && shortLinkOps.Status !== 3 }"
          @click.stop="applyShortLinkLegacy">{{ $t('申请短链接') }}</view>
      </view>
      <view v-if="shortLinkOps.Link" class="input-box" style="margin-top: 40rpx;">
        <input class="input" v-model="shortLinkOps.Link" disabled />
        <view class="btn" @tap.stop="copy(shortLinkOps.Link)">{{ $t('复制') }}</view>
      </view>
    </view>
  </template>
  <canvas canvas-id="shareCanvas"
    :style="{ width: canvasReWidth + 'px', height: canvasReHeight + 'px', position: 'absolute', top: '-3000px', left: '-3000px' }"
    :width="canvasReWidth" :height="canvasReHeight" />
  <!-- H5 iOS 长按保存 -->
  <nut-popup v-model:visible="h5SaveModalVisible" pop-class="!bg-[white] rounded-[20rpx] p-[20rpx] f-col f-a-c"
    position="center" :z-index="5000">
    <view class="f-col w-[640rpx]">
      <view class="fz-14 mb-[20rpx] text-center">{{ t('长按图片保存到相册') }}</view>
      <!-- 关键：必须是原生 img -->
      <img :src="h5SaveImgSrc" class="save-img w-[640rpx]" draggable="false" />
      <view class="fz-16 text-[#353639] text-center" @tap="h5SaveModalVisible = false">{{ t('关闭') }}</view>
    </view>
  </nut-popup>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureShare' })
import { baseUrl } from '@/api/axios';
import { coopIntro } from '@/api/coop';
import { t } from '@/i18n';
import { useConfig, useUser } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import QueryString from 'qs';
import { imgSrc } from '@/api/axios';
import { computed, nextTick, onMounted, ref, inject, watch, type Ref } from 'vue';
import { getUserInviteInfo, invitationRcdTotal } from "@/api/user";
import { getShortLinkApi, applyShortLinkApi, coopRebatePromoListApi, type ICoopRebatePromoItem, type ICoopRebatePromoCfg } from "@/api/venture";
import { rpxToPx } from "@/utils/rpxtopx";
import { isIOSDevice } from "@/utils/device";
import { getImgUrl } from "@/utils/staticimg";
const userStore = useUser();
const config = useConfig()
const canvasWidth = ref(0)
const canvasHeight = ref(0)
const size = rpxToPx(280)
const canvasReWidth = ref()
const canvasReHeight = ref()
const qrRef = ref<any>(null)
const h5SaveModalVisible = ref(false)
const h5SaveImgSrc = ref('')
const detailData = ref({
  AgentSpreadCode: '',
  AppURL: '',
  AppBackground: '-1'
});
const navCode = inject<Ref<string>>('navCode')!;
const headTitle = inject<Ref<string>>('headTitle')!;
const promoCfg = inject<Ref<ICoopRebatePromoCfg>>('promoCfg');
const promoList = ref<ICoopRebatePromoItem[]>([]);
const expandedId = ref<number>();
const shortLinkOps = ref<any>({});
const copy = (text: string) => {
  uni.setClipboardData({
    data: text, showToast: false, success: function () {
      uni.showToast({
        title: t('内容已经复制')
      })
    }
  });
};
function fetchPromoList() {
  coopRebatePromoListApi().then((res) => {
    promoList.value = res.data.List;
    if (!promoList.value.find(p => p.Id === expandedId.value)) {
      const def = promoList.value.find(p => p.IsDefault === 1);
      expandedId.value = def ? def.Id : promoList.value[0]?.Id;
    }
  });
}
function toggleExpand(item: ICoopRebatePromoItem) {
  expandedId.value = expandedId.value === item.Id ? undefined : item.Id;
}
function goEdit(item: ICoopRebatePromoItem) {
  uni.setStorageSync('coopRebatePromoEdit', item);
  uni.setStorageSync('coopRebatePromoMode', 'edit');
  navCode.value = 'coopRebatePromo';
  headTitle.value = '<t=方案信息';
}
function goLook(item: ICoopRebatePromoItem) {
  uni.setStorageSync('coopRebatePromoEdit', item);
  uni.setStorageSync('coopRebatePromoMode', 'look');
  navCode.value = 'coopRebatePromo';
  headTitle.value = '<t=方案信息';
}
const getShortLink = () => {
  getShortLinkApi().then((res) => {
    shortLinkOps.value = res.data;
  });
};
const applyShortLinkLegacy = () => {
  if (shortLinkOps.value.Status === 0 || shortLinkOps.value.Status === 3) {
    applyShortLinkApi().then((res) => {
      if (res.status.Code === "ES_1000") {
        uni.showToast({ title: t('申请成功，等待审核'), icon: 'success' });
        getShortLink();
      }
    });
  } else if (shortLinkOps.value.Status === 1) {
    uni.showToast({ title: t('已申请，审核中'), icon: 'none' });
  } else if (shortLinkOps.value.Status === 2) {
    uni.showToast({ title: t('短链使用中'), icon: 'none' });
  } else if (shortLinkOps.value.Status === 4) {
    uni.showToast({ title: t('短链已失效，请联系客服'), icon: 'none' });
  }

};
watch(navCode, (val) => {
  if (val === 'share') {
    if (promoCfg?.value?.InfiniteMode === 1) {
      fetchPromoList();
    } else {
      getShortLink();
    }
  }
});
watch(() => promoCfg?.value, (cfg) => {
  if (!cfg) return;
  if (cfg.InfiniteMode === 1) {
    fetchPromoList();
  } else {
    getShortLink();
  }
}, { immediate: true });
onMounted(() => {
  getUserInviteInfo({}).then((res) => {
    detailData.value = res.data;

  });
});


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
                  resolve(res.tempFilePath)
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
        // 这里能保证 draw 已经完成
        uni.canvasToTempFilePath({
          canvasId: 'shareCanvas',
          x: 0,
          y: 0,
          width,
          height,
          quality: 1,
          destWidth: realWidth,
          destHeight: realHeight,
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

// qrRef 在无限代手风琴模式下（v-for）拿到的是实例数组，普通合营模式下是单个实例，统一取出真实实例
function getQrInstance(): any {
  const v = qrRef.value as any;
  return Array.isArray(v) ? v[0] : v;
}

const captureAndSave = async () => {
  try {
    const qrPath = await getQrInstance().toTempFilePath()

    const bgSrc = detailData.value.AppBackground != "" ? imgSrc(detailData.value.AppBackground) : getImgUrl('/static/venture/fx.png')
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
      qrSize: size,
      qrX: rpxToPx(18),
      qrY: rpxToPx(190),
      toastText: t('图片已下载')
    })
  } catch (e) {
    console.error(e)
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
      console.log(rect)
      captureAndSave()
    }).exec()
}
const saveIMG = async () => {
  try {
    // 获取二维码本地路径
    const qrRes = await getQrInstance().toTempFilePath()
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
};


const textToCopy = computed(() => {
  const destination = {
    name: 'register',
    query: { agentUid: userStore.user.Id }
  };
  if (config.isShareUrl) {
    // 获取准备跳转的完整路径
    return baseUrl + '/#/' + destination.name + '?' + QueryString.stringify(destination.query);
  } else {
    // 获取准备跳转的完整路径
    return baseUrl + '/#/';
  }
  // if (detailData.value.AppURL == '') {
  // } else {
  //   return detailData.value.AppURL + '/' + destination.name + '?' + QueryString.stringify(destination.query);
  // }
});
const applyShortLink = (item: ICoopRebatePromoItem) => {
  if (item.ShortStatus === 0 || item.ShortStatus === 3) {
    applyShortLinkApi({ PromoId: item.Id }).then((res) => {
      if (res.status.Code === "ES_1000") {
        uni.showToast({ title: t('申请成功，等待审核'), icon: 'success' });
        fetchPromoList();
      }
    });
  } else if (item.ShortStatus === 1) {
    uni.showToast({ title: t('已申请，审核中'), icon: 'none' });
  } else if (item.ShortStatus === 2) {
    uni.showToast({ title: t('短链使用中'), icon: 'none' });
  } else if (item.ShortStatus === 4) {
    uni.showToast({ title: t('短链已失效，请联系客服'), icon: 'none' });
  }

};
</script>

<style lang="scss" scoped>
.promo-card {


  &+.promo-card {
    margin-top: 6rpx;
  }
}

.promo-header {
  background: #fff;
}

.btn {
  padding: 19rpx 20rpx;
  min-width: 160rpx;
  text-align: center;
  border-radius: 12rpx;
  font-size: 24rpx;
  line-height: 28rpx;
  background-image: linear-gradient(to top, #a954ed, #752be2, #ac2ef2);
  color: #fff;
}

.input-box {
  width: 698rpx;
  border: 1px solid #9331f8;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  padding: 0 0 0 20rpx;
  margin-top: 30rpx;


  .input {
    border: 0;
    flex: 1;
    font-size: 24rpx !important;
  }

  .btn {
    margin-left: 20rpx;
    padding: 19rpx 30rpx;
  }
}

.btn-line {
  .btn.readonly {
    background: #feebfe;
    color: #9830ec;
  }
}

.save-img {

  /* ⭐ iOS 长按必备 */
  -webkit-touch-callout: default;
  -webkit-user-select: none;
}

.orange .bg-\[\#7934D9\] {
  background-color: #fc5800 !important;
}

.orange .btn {
  background-image: linear-gradient(to top, #fe7e03, #dd520a, #fd8301) !important;
}

.orange .input-box {
  border-color: #fc5800 !important;
  background: #fdf8f1 !important;
}

.orange .promo-name {
  color: #363636 !important;
}


.orange .input-box :deep(.uni-input-input) {
  color: #4d4b4e !important;
}

.orange .btn-line .apply-link-btn.readonly {
  background-image: none !important;
  background-color: #fdf8f1 !important;
  box-shadow: 0px 8rpx 21rpx 0 rgba(137, 136, 136, 0.23);
  color: #de5309 !important;
}

.apply-link-btn {
  padding: 19rpx 20rpx;
}
</style>
