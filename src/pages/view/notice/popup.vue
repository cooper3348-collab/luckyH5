<template>
  <umy-popup :modelValue="mConfig.homeNotice" @update:modelValue="(bool) => bool ? undefined : clickClose()"
    :show-closes="false" :overlay-close="true" popupClass="">
    <template v-if="!mTheme.isElectricFamily">
      <view class="relative w-[620rpx]">
        <nut-swiper :init-page="state.page" @change="
          (number) => {
            selectIndex = number;
          }
        " ref="swipe">
          <nut-swiper-item v-for="(item, index) in mConfig.notices" :key="index" class="w-[620rpx]"
            :id="`popup-item-${index}`">
            <view class="relative p-[60rpx]"
              :class="[item.IsPopBg ? 'bg-[linear-gradient(rgb(255,255,255)0%,rgb(235,243,255)100%)] rounded-[24rpx] popup_notice ' : '']">
              <view class="fz-24 pt-[20rpx]" v-if="item.IsPopBg">{{ $t('网站公告') }}</view>
              <view class="fz-18 pt-[24rpx] pb-[30rpx]" v-if="item.IsPopBg">{{ item.Title }}</view>
              <!--<view class="fz-14" v-html="item.Content"></view>-->
              <scroll-view scroll-y class="max-h-[600rpx] overflow-y-auto">
                <rich-text v-if="isActiveNotice(index)" :nodes="getParsedNoticeContent(item, index)"></rich-text>
              </scroll-view>
              <image v-if="item.IsPopBg" src="@/static/home/notice_bg.png"
                class="w-[252rpx] h-[184rpx] absolute right-[48rpx] top-[4rpx]" />
            </view>
          </nut-swiper-item>
        </nut-swiper>
        <view
          class="bg-[var(--theme-n-color-3,#ffffff)] rounded-b-[24rpx] w-[620rpx] ml10 overflow-x-auto f-row px-[10rpx] pt-[10rpx] p-a bottom-[0] scrollBOX">
          <view v-for="(item, index) in mConfig.notices" class="whitespace-nowrap mx-[3px] scrollBOX fz-14"
            :class="[selectIndex == index ? 'text-[var(--theme-color,#0c186c)]' : '']" :key="index"
            :id="'tab-title-' + index" @tap="
              swipe.to(index);
            selectIndex = index;
            ">
            {{ item.Title }}
          </view>
        </view>
        <view class="f-row f-cc absolute right-[-20rpx] top-[-20rpx]">
          <image @tap="clickClose" src="@/static/light_green/svg/close.svg" class="w-[52rpx] h-[52rpx]" />
        </view>
      </view>
      <view class="f-row f-cc mt-[40rpx]">
        <nut-checkbox class="Check_Box" v-model="mConfig.popupToday" icon-name="checklist"
          icon-active-name="checklist">{{
            $t('今日不再显示')
          }}</nut-checkbox>
      </view>
    </template>
    <template v-else>

      <view class="w-[620rpx] ">
        <nut-swiper :init-page="state.page" :height="swiperHeight" @tap="clickClose" @change="
          (number) => {
            selectIndex = number;
          }" ref="swipe">
          <nut-swiper-item v-for="(item, index) in mConfig.notices" :key="index"
            class="w-[620rpx]  mx-[20rpx] f-a-c f-row f-cc" :id="`popup-item-${index}`">
            <view class="relative f-a-c f-col w-[100%]"
              :class="[item.IsPopBg ? 'noticeBg rounded-[24rpx] popup_notice ' : '']"
              :style="item.IsPopBg ? { backgroundImage: `url(${getImgUrl('/static/notice/notice_bg.png')})` } : {}">
              <image class=" w-[333rpx] mx-[auto] mt-[-30rpx]" mode="widthFix"
                :src="getImgUrl('/static/notice/notice_top.png')" />
              <UmyImg class="h-[57rpx] !max-w-[300rpx] mt-[10rpx]" :src="imgSrc(mConfig.getSys('LOGO_CONFIG'))" />
              <view class="fz-18 pt-[24rpx] pb-[30rpx]  px-[60rpx] text-[#070c24]" v-if="item.IsPopBg">{{ item.Title }}
              </view>
              <!--<view class="fz-14" v-html="item.Content"></view>-->
              <scroll-view scroll-y class="scroll h-[600rpx] overflow-y-auto  px-[60rpx]">
                <rich-text v-if="isActiveNotice(index)" :nodes="getParsedNoticeContent(item, index)"></rich-text>
              </scroll-view>
              <view
                class="bg-[#6d37dd]  w-[530rpx] mx-[auto] text-[white] fz-15 py-[20rpx] f-a-c f-col mt-[40rpx] mb-[76rpx] rounded-[24rpx]"
                @tap.stop="clickNext">{{ $t('我知道了') }}</view>

            </view>
          </nut-swiper-item>
        </nut-swiper>
      </view>
    </template>
  </umy-popup>
</template>
<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'notice-popup'
});
</script>

<script setup lang="ts">
import { useConfig, useTheme } from '@/store';
import { nextTick, reactive, ref, watch } from 'vue';
import dayjs from 'dayjs';
import { imgSrc } from "@/api/axios";
import { getImgUrl } from "@/utils/staticimg";
const mConfig = useConfig();
type NoticeItem = (typeof mConfig.notices)[number];
const selectIndex = ref(0);
const swipe = ref<{ to: (index: number) => void; resize?: () => void } | null>(null);
const state = reactive({
  page: 0,
  list: []
});
const mTheme = useTheme();
const parsedNoticeContent = ref<Record<string, string>>({});
// 弹窗卡片内容全部以 rpx 布局（总高约 1200rpx），swiper 高度必须同样按 rpx 换算成 px，
// 否则在较宽设备（如 430px 的 14 Pro Max）上内容超出固定高度被 overflow:hidden 裁切
const SWIPER_HEIGHT_RPX = 1220;
const swiperHeight = ref(uni.upx2px(SWIPER_HEIGHT_RPX));

const DANGEROUS_TAGS = new Set(['script', 'iframe', 'object', 'embed', 'link', 'meta', 'base', 'form']);
const URL_ATTRS = new Set(['src', 'href', 'xlink:href', 'formaction', 'poster']);

function isSafeUrl(rawUrl: string) {
  const url = (rawUrl || '').trim();
  if (!url) {
    return true;
  }
  if (url.startsWith('#') || url.startsWith('/')) {
    return true;
  }
  if (/^(\.\/|\.\.\/)/.test(url)) {
    return true;
  }
  if (/^data:image\//i.test(url)) {
    return true;
  }

  try {
    const parsedUrl = new URL(url, window.location.origin);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsedUrl.protocol);
  } catch (_error) {
    return false;
  }
}

function sanitizeNoticeHtml(html: string) {
  const normalizedHtml = (html || '')
    .replace(/src=([\'\"])(\/file)*\/v1\/download\//g, (_match: string, quote: string) => `src=${quote}${imgSrc('', true)}v1/download/`)
    .replace(/text-wrap-mode:/g, '');

  if (typeof document === 'undefined') {
    return normalizedHtml
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<\/?(iframe|object|embed|link|meta|base|form)[^>]*>/gi, '')
      .replace(/\son[a-z]+=([\'\"]).*?\1/gi, '')
      .replace(/\s(href|src|xlink:href|formaction|poster)=([\'\"])(javascript:|data:text\/html)/gi, ' $1=$2');
  }

  const container = document.createElement('div');
  container.innerHTML = normalizedHtml;

  const elements = container.querySelectorAll('*');
  elements.forEach((element) => {
    const tagName = element.tagName.toLowerCase();
    if (DANGEROUS_TAGS.has(tagName)) {
      element.remove();
      return;
    }

    Array.from(element.attributes).forEach((attribute) => {
      const attrName = attribute.name.toLowerCase();
      const attrValue = attribute.value || '';

      if (attrName.startsWith('on')) {
        element.removeAttribute(attribute.name);
        return;
      }

      if (URL_ATTRS.has(attrName) && !isSafeUrl(attrValue)) {
        element.removeAttribute(attribute.name);
        return;
      }

      if (attrName === 'style') {
        const cleanedStyle = attrValue
          .replace(/expression\s*\([^)]*\)/gi, '')
          .replace(/url\s*\(\s*['\"]?javascript:[^)]*\)/gi, '');

        if (cleanedStyle.trim()) {
          element.setAttribute('style', cleanedStyle);
        } else {
          element.removeAttribute(attribute.name);
        }
      }
    });
  });

  return container.innerHTML;
}

function cleanHtml(html: string) {
  if (!html) return '';
  return sanitizeNoticeHtml(html);
}
function clickClose() {
  mConfig.homeNotice = false;
  if (mConfig.popupToday) {
    uni.setStorageSync('popup_Date', dayjs().format('YYYY-MM-DD 23:59:59')); //今日不在展示
  } else {
    const date = Math.min(Date.now() + 2 * 60 * 60 * 1000, new Date(dayjs().format('YYYY-MM-DD 23:59:59')).getTime());
    // 两小时内不在展示
    uni.setStorageSync('popup_Date', dayjs(date).format('YYYY-MM-DD HH:mm:ss'));
  }
}

function getNoticeCacheKey(item: NoticeItem, index: number) {
  return `${item.Id || 'notice'}-${index}`;
}

function getParsedNoticeContent(item: NoticeItem, index: number) {
  const key = getNoticeCacheKey(item, index);
  if (parsedNoticeContent.value[key] == undefined) {
    parsedNoticeContent.value[key] = cleanHtml(item.Content);
  }
  return parsedNoticeContent.value[key];
}

function isActiveNotice(index: number) {
  return selectIndex.value === index;
}

function preloadActiveNotice() {
  const activeNotice = mConfig.notices[selectIndex.value];
  if (!activeNotice) {
    return;
  }
  getParsedNoticeContent(activeNotice, selectIndex.value);
}

function clickNext() {
  console.log(mConfig.notices.length, selectIndex.value, mConfig.notices[selectIndex.value])
  let temp = selectIndex.value
  if (temp > 0) {
    if (temp >= mConfig.notices.length) {
      temp = 0
    }
    mConfig.notices.splice(selectIndex.value, 1);
    if (temp >= mConfig.notices.length) {
      temp = 0

    }
    swipe.value?.to(temp)
    selectIndex.value = temp
  } else {
    mConfig.notices.splice(temp, 1);
  }

  if (mConfig.notices.length <= 0) {
    clickClose()
  }
}

watch(
  () => mConfig.notices,
  () => {
    parsedNoticeContent.value = {};
    if (selectIndex.value >= mConfig.notices.length) {
      selectIndex.value = 0;
    }
    void nextTick(() => {
      preloadActiveNotice();
    });
  },
  { deep: false }
);

watch(
  () => selectIndex.value,
  () => {
    void nextTick(() => {
      preloadActiveNotice();
    });
  }
);

watch(
  () => mConfig.homeNotice,
  (visible) => {
    if (!visible) {
      return;
    }
    swiperHeight.value = uni.upx2px(SWIPER_HEIGHT_RPX);
    void nextTick(() => {
      preloadActiveNotice();
    });
  }
);
</script>

<style scoped>
:deep(.nut-swiper) {
  height: unset !important;
}

:deep(.nut-checkbox__label) {
  color: #fff;
}

:deep(.uni-scroll-view img) {
  max-width: 460rpx;
}

.scroll {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
}

:deep(.nut-swiper-inner) {
  align-items: center;
}

.noticeBg {
  background-repeat: no-repeat;
  background-size: 100% 100%;
}

.orange .bg-\[\#6d37dd\] {
  background-color: #e27409 !important;
}
</style>
