<template>
  <umy-theme>
    <view class="f-col over j-s-e h-[var(--layout-page-h)] text-[#000]">
      <Head :title="$t(title)">
        <template #left>
          <view class="w-[90rpx] h-[90rpx] f-row f-cc">
            <nut-icon name="left" @tap="uni.navigateBack()"></nut-icon>
          </view>
        </template>
        <template #right>
          <view class="text-[#3f4451] fz-15 whitespace-nowrap mr-[27rpx] opacity-0 pointer-events-none">{{ t('合营制度') }}
          </view>
        </template>
      </Head>

      <view class="notice-section f-g p-r h-[calc(100%-180rpx)] pb-[20rpx]">
        <scroll-view scroll-y class="h-[100%] w-[100%]">
          <!-- 公告项  -->
          <view class="container">
            <view class="accordion">
              <view class="accordion-item" v-for="(item, index) in state.data" :key="item.Id"
                    :class="{ active: activeIndex === index }">
                <!-- 标题部分 -->
                <view class="accordion-header" @click="toggleAccordion(index, item)">
                  <view class="accordion-title">

                    <view class="fudongf">
                      <view class="chaochus" style=" ">{{ item.Title }}</view>
                      <view class="yanghsi" v-if="item.IsRead == false"></view>
                    </view>
                    <view class="notice-date">{{ item.UpdatedAt }}</view>
                  </view>

                  <view class="accordion-icon" style="width: 40%;">

                    <!-- 使用箭头图标 -->
                    <view style="display: flex;  align-items: center;  justify-content: flex-end;">
                      <view class="arrow-icon"></view>
                    </view>
                  </view>
                </view>

                <!-- 内容部分 -->
                <view class="accordion-content">
                  <view class="content-inner">
                    <!-- 默认状态下显示1行，展开时显示全部 -->
                    <view class="rich-text-container" :class="{ 'expanded': activeIndex === index }">
                      <rich-text class="notice-content-rich break-normal" :nodes="formatRichContent(item.Content)"></rich-text>
                    </view>

                    <!-- 展开/收起提示 -->

                  </view>
                </view>

                <view style="border-bottom: 1rpx solid #f0f0f0;margin: 0rpx 20rpx; "></view>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
      <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4"
                        :items-per-page="20" @change="getCoopSubPage" force-ellipses />
      </view>
    </view>
  </umy-theme>
</template>

<script setup lang="ts">
import Head from './component/head.vue';
import { noticeSetRead, promotContact } from '@/api/announcement_g';
import { getLangApi, t } from '@/i18n';
import { useUser, useConfig } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { h, reactive, ref, watch, computed, onMounted, nextTick, inject, type Ref } from 'vue';
import { imgSrc } from '@/api/axios';
import { goBack, goReplace, goRoute } from '@/utils/route';
import { getNoticeList } from "@/api/user";

const mConfig = useConfig();
const activeIndex = ref<number | null>(null); // 当前展开的索引
const state = reactive({
  columns: [] as any[],
  data: [] as any[],
  total: 0,
  currentPage: 1
});
const title = ref('<t=代理通知');
const toggleAccordion = (index: number, e: any) => {
  if (activeIndex.value === index) {
    // 如果点击的是已展开的项，则收起
    activeIndex.value = null;
  } else {
    // 展开新项
    activeIndex.value = index;
    if (!e.IsRead) {
      e.IsRead = true
      readNotice(e.Id);
    }
  }
}

// 格式化富文本内容
// 格式化富文本内容 - 统一字体和颜色
const formatRichContent = (html: string) => {
  if (!html) return '';

  // 基础样式 - 统一字体大小和颜色
  const baseStyle = 'font-size: 28rpx; color: #646ea3;';

  // 处理富文本，统一添加样式
  let formattedHtml = html
      // 处理图片
      .replace(/<img/g, '<img style="max-width:100%;height:auto;margin:10rpx 0;"')
      // 处理段落 - 添加基础样式
      .replace(/<p/g, `<p style="${baseStyle} margin:10rpx 0;"`)
      // 处理span - 添加基础样式
      .replace(/<span/g, `<span style="${baseStyle}"`)
      // 处理div - 添加基础样式
      .replace(/<div/g, `<div style="${baseStyle}"`)
      // 处理文本节点 - 通过给父元素添加样式来影响文本
      .replace(/<text/g, `<text style="${baseStyle}"`)
      // 处理小标题
      .replace(/<h([1-6])/g, (match, level) => {
        const fontSize = 36 - (level * 2); // h1:34rpx, h2:32rpx...
        return `<h${level} style="font-size: ${fontSize}rpx; color: #646ea3; font-weight: bold; margin:20rpx 0; line-height: 1.6;"`;
      }).replace(/text-wrap-mode:/g, '');
  if (typeof DOMParser === 'undefined') {
    formattedHtml=formattedHtml.replace(/text-wrap-mode:/g, '');
  }

  // 确保所有文本都有基础样式
  // 如果HTML没有包裹在容器中，添加一个带样式的容器
  if (!formattedHtml.includes('style="') && formattedHtml.trim()) {
    formattedHtml = `<div style="${baseStyle}">${formattedHtml}</div>`;
  }

  return formattedHtml;
}

// 复制文本功能
const copyText = (text: string) => {
  uni.setClipboardData({ data: text, showToast: true });
}

function getCoopSubPage(Idx = 1) {
  if (state.currentPage != Idx) {
    state.currentPage = Idx;
  }
  uni.showLoading();
  getNoticeList({
    Typ: 4,
    Idx: state.currentPage,
    Size: 100,
    Lang: getLangApi(),
    IsPop: 0
  })
      .then((res: any) => {
        if (res.status.Code == 'ES_1000') {
          state.data = res.data.Rows || [];
          state.total = res.data.Total || 0;
        }
      })
      .finally(() => {
        uni.hideLoading();
      });
}
onShow(async () => {
  getCoopSubPage(1);
  function_name();
});

function function_name() {
  promotContact().then((res) => {
    if (res.status.Code == 'ES_1000') {
      console.log(res, '22');
      state.columns = res.data;
    }
  });
}

function readNotice(e: number) {
  noticeSetRead(e).then((res) => {
    if (res.status.Code == 'ES_1000') {
      // 标记为已读
    }
  });
}

// 处理咨询按钮点击
const handleConsult = (type: string) => {
  mConfig.setNavName('TABKEFU')
  goReplace({
    url: '/pages/view/index'
  });
}
</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}

.chaochus {

  overflow: hidden;
  /* 隐藏溢出内容 */
  text-overflow: ellipsis;
  /* 显示省略号 */
  white-space: nowrap;
  // white-space: nowrap;
  // /* 2. 超出部分隐藏 */
  // overflow: hidden;
  // /* 3. 显示省略号 */
  // text-overflow: ellipsis;
  // /* 4. 可选：设置宽度 */
  // width: 300rpx;
}

.yanghsi {
  background: #ea0811;
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  margin-left: 20rpx;
}

.page-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.fudongf {
  display: flex;
  align-items: center;
}

.fudong {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 头部样式 */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 30rpx;
  background-color: #fff;
  border-bottom: 1rpx solid #eee;
}

.back-text {
  font-size: 32rpx;
  color: #333;
}

.header-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 联系客服区域 */
.contact-section {
  background-color: #fff;
  padding: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.contact-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.contact-item:last-child {
  border-bottom: none;
}

.contact-left {
  display: flex;
  align-items: center;
}

.contact-icon {
  width: 50rpx;
  height: 50rpx;
  margin-right: 20rpx;
}

.contact-text {
  font-size: 28rpx;
  color: #333;
}

.contact-right {
  display: flex;
  align-items: center;
}

.account-text {
  font-size: 28rpx;
  color: #666;
  margin-right: 20rpx;
}

.consult-btn {
  // padding: 12rpx 14rpx;
}

.btn-text {
  font-size: 24rpx;
  color: #bf66f5;
}

/* 公告区域 */
.notice-section {
  background-color: #fff;
  margin-top: 20rpx;
  // padding: 30rpx;
}

/* 手风琴样式 */
.container {
  // 可以根据需要调整
}

.accordion {
  overflow: hidden;
}

.accordion-item {
  background-color: #fff;
  border-bottom: 1rpx solid #eee;

  &:last-child {
    border-bottom: none;
  }
}

.accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  // padding: 30rpx;
  padding: 0px 30rpx;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-top: 10rpx;

  &:active {
    // background-color: #f8f8f8;
  }
}

.accordion-title {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.notice-date {
  font-size: 26rpx;
  color: #999;
  line-height: 80rpx;
  // text-align: right;
}

/* 箭头图标 - 使用 CSS 绘制 */
.arrow-icon {
  width: 20rpx;
  height: 20rpx;
  border-right: 2rpx solid #666;
  border-bottom: 2rpx solid #666;
  transform: rotate(-45deg);
  /* 右箭头 */
  transition: all 0.3s ease;
}

.accordion-content {
  max-height: 60rpx;
  overflow: hidden;
  transition: max-height 0.3s ease-out;
}

.content-inner {
  padding: 0 30rpx;
  color: #666;
  font-size: 28rpx;
  line-height: 1.6;
  position: relative;
}

/* 富文本容器 - 关键样式 */
.rich-text-container {
  // 默认状态：最多显示1行
  // width: 200rpx;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1; // 显示1行
  line-clamp: 1;

  // 展开状态
  &.expanded {
    width: 100%;
    -webkit-line-clamp: unset; // 取消行数限制
    line-clamp: unset;
    overflow: visible;
    display: block;
  }
}

/* 查看更多提示 */
.expand-tip {
  color: #bf66f5;
  font-size: 26rpx;
  text-align: right;
  padding: 15rpx 0;
  margin-top: 10rpx;
  cursor: pointer;
  border-top: 1rpx dashed #eee;

  &:active {
    opacity: 0.7;
  }
}

/* 激活状态样式 */
.accordion-item.active {
  .accordion-header {
    // background-color: #f8f9fa;
  }

  .accordion-icon {
    .arrow-icon {
      transform: rotate(45deg);
      /* 向下箭头 */
    }
  }

  .accordion-content {
    max-height: 2000rpx;
    /* 设置一个足够大的值，确保内容可以完全展开 */
    transition: max-height 0.3s ease-in;
    padding-bottom: 30rpx;
  }
}

/* 富文本内部样式调整 */
.notice-content-rich {
  :deep(*) {
    // all: revert !important;
  }

  // 然后应用统一样式
  :deep(*) {
    font-size: 28rpx !important;
    color: #646ea3 !important;
    // line-height: 1.6 !important;
    // font-family: inherit !important;
  }

  // 特殊处理行内元素
  :deep(span),
  :deep(font),
  :deep(a),
  :deep(b),
  :deep(i),
  :deep(strong),
  :deep(em) {
    color: #646ea3 !important;
    font-size: 28rpx !important;
  }

  // 处理可能的内联样式
  :deep([style*="color"]) {
    color: #646ea3 !important;
  }

  // :deep(p) {
  //   margin: 10rpx 0;
  //   color: #646ea3;
  // }
  // :deep(span) {
  //   margin: 10rpx 0;
  //   color: #646ea3;
  // }
  // :deep(text) {
  //   margin: 10rpx 0;
  //   color: #646ea3;
  // }

  :deep(img) {
    max-width: 100%;
    height: auto;
    margin: 10rpx 0;
  }
}
</style>
