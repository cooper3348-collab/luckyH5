<template>
  <scroll-view :scroll-y="true" id="main_scroll_box">
    <view class="page-container" v-show="!showActivity" :class="mainAnimClass">
      <!-- banner -->
      <view @tap="toggleActivity()" class="f-col over mb-[20rpx_!important] px-[26rpx] py-[15rpx] bg-[#fff]">
        <umy-img :src="imgSrc(state.Image)" class="w-[100%] rounded-[20rpx] " />
      </view>
      <!-- 联系客服区域 -->
      <view class="contact-section">
        <!-- <view class="section-title">{{$t('联系客服')}}</view> -->

        <!-- QQ 联系 -->
        <view class="contact-item" v-for="(item, index) in state.columns" :key="index">
          <view class="contact-left">
            <image class="contact-icon rounded-full" :src="imgSrc(item.Logo)" mode="aspectFit"></image>
            <text class="contact-text">
              {{ (item.Method == 1 ? $t('联系') : $t('下载')) + item.ShowName }}
            </text>
            <!--            <text class="contact-text" v-if="item.Typ == 2"> {{-->
            <!--                item.Method == 1 ? $t('联系 旺旺') : $t('下载 旺旺')-->
            <!--              }}-->
            <!--            </text>-->
            <!--            <text class="contact-text" v-if="item.Typ == 3"> {{-->
            <!--                item.Method == 1 ? $t('联系 SafeW') : $t('下载 SafeW')-->
            <!--              }}-->
            <!--            </text>-->
            <!--            <text class="contact-text" v-if="item.Typ == 4"> {{-->
            <!--                item.Method == 1 ? $t('联系 嗨信') : $t('下载 嗨信')-->
            <!--              }}-->
            <!--            </text>-->
          </view>
          <view class="contact-right">
            <text class="account-text" v-if="item.Method == 1"> {{ item.Account }}</text>
            <text class="account-text" v-if="item.Method == 2"> {{ item.Address }}</text>

            <!--            <view class="consult-btn">-->
            <!--              <text class="btn-text" @click="handleConsult('')">{{ $t('点击咨询') }}</text>-->
            <!--            </view>-->
            <view class="fudong contact-icon" style="margin-right: 0rpx;">
              <image v-if="item.Method == 1" @click="copyText(item.Account)" class=""
                :src="getImgUrl('/static/venture/fuzhi.png')" style="width: 30rpx; height: 30rpx;" mode="aspectFit">
              </image>
              <image v-if="item.Method == 2" @click="copyText(item.Address)" class=""
                :src="getImgUrl('/static/venture/fuzhi.png')" style="width: 30rpx; height: 30rpx;" mode="aspectFit">
              </image>
            </view>
          </view>
        </view>

      </view>
      <!--  -->
      <nut-cell-group title="">
        <nut-cell :class="(index == items.length - 1) ? '' : 'border-b-1 border-[#ccc6]'" title=""
          v-for="(item, index) in items" :key="index" style="padding: 26rpx" @tap="() => goPage(item.path)" is-link>
          <template #title>
            <div class="flex f-a-c">
              <umy-img :src="'@/static/venture/' + item.icon + '.png'" class="w-[50rpx]" alt="" />

              <div class="ml-[20rpx] fz-14">{{ $t(item.title) }}</div>
              <view class="badge text-[white] rounded-full w-[40rpx] h-[40rpx] fz-12 text-c ml-[10rpx]"
                v-if="item.isNotice && shlinag > 0">{{ shlinag < 99 ? shlinag : 99 }} </view>
            </div>
          </template>
          <template #link>
            <umy-item-right />
          </template>
        </nut-cell>
      </nut-cell-group>

    </view>
    <view v-show="showActivity" :class="actAnimClass">
      <view class="f-col w-[100%] p-[26rpx]" v-if="activityList.length">
        <view v-for="list in activityList" :key="list.Id" @tap.stop="goDetail(list, 0)"
          class="f-col  over mb-[20rpx_!important]">
          <view class="f-col rounded-[20rpx]">
            <image :src="imgSrc(list.Image)" class="w-[100%] h-[299rpx] rounded-[20rpx]" />
            <!--          <view class="w-[100%] h-[299rpx] bg-[white] rounded-[20rpx]" ></view>-->
            <view class="f-row text-[#a859f6] j-s-e fz-12 mt-[16rpx] mb-[20rpx]" v-if="list.RefId != 0">
              <view class="f-row">
                <view class="bg-[#eef0f8] rounded-[8rpx] h-[60rpx] content-center f-row f-a-c px-[23rpx] mr-[22rpx]"
                  @tap.stop="goDetail(list, 1)">{{ $t('活动详情') }}
                </view>
                <view class="bg-[#eef0f8] rounded-[8rpx] h-[60rpx] content-center f-row f-a-c px-[23rpx]"
                  @tap.stop="mUser.showService = true">{{ $t('联系客服') }}
                </view>
              </view>
              <view class=" rounded-[8rpx] h-[60rpx] content-center px-[23rpx] f-row f-a-c text-[white]"
                :class="list.ApplyButton ? 'can' : 'bg-[#eef0f8] text-[#8b38ef] opacity-50'" v-if="!list.IsHideButton"
                @tap.stop="handleSubmit(list)">{{ list.AppliedButton ? $t('已申请') : $t('一键申请') }}
              </view>
            </view>
            <!-- <img src="" /> -->
          </view>
        </view>
      </view>
      <nut-empty v-else :description="$t('没有活动~')"></nut-empty>
    </view>
    <view v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] fixed z-[200] flex items-center justify-center  whitespace-pre-wrap text-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)" v-html="mess">
    </view>
  </scroll-view>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureMy' })
import { noticeSetRead, promotContact, coopIntro, coopHome } from '@/api/announcement_g';
import { getLangApi, t } from '@/i18n';
import { useUser, useConfig } from '@/store';
import { onShow } from '@dcloudio/uni-app';
import { h, reactive, ref, watch, computed, onMounted, nextTick, inject, type Ref } from 'vue';
import { imgSrc } from '@/api/axios';
import { getImgUrl } from '@/utils/staticimg';
import { goBack, goReplace, goRoute } from '@/utils/route';
import { ApplyAvfAwardV2, getActivityListV2, getNoticeList } from "@/api/user";
import { getSpreadMaterialEntryApi } from '@/api/ranking';
import { activityAgentRecCfgApi, virtualOrderIsShowApi } from '@/api/venture';
const emit = defineEmits(['showActivity'])
const mConfig = useConfig();
const activeIndex = ref<number | null>(null); // 当前展开的索引
// const shlinag = inject<Ref<number>>('shlinag');
const shlinag = ref()
const mUser = useUser()
const showActivity = ref(false)
const mainAnimClass = ref('')
const actAnimClass = ref('')
const activityList = ref<IActivityListData[]>([]);
const state = reactive({
  columns: [] as any[],
  data: [] as any[],
  total: 0,
  currentPage: 1,
  Image: '',
});
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
})
const notifications: any[] = [
  4
]
const showMess = ref(false);
const mess = ref("");

function goActivity() {
  mConfig.setNavName("TAB3")
  goBack()
}

const items = ref([
  {
    title: '<t=合营制度',
    icon: 'info',
    path: '/pages/venture/intro',
    id: 'intro'
  },
  {
    title: '<t=通知管理',
    icon: 'message',
    path: '/pages/venture/notice',
    isNotice: true,
    id: 'notice'
  }
])
function goDetail(item: IActivityListData, type: number) {
  item.aTyp = type
  uni.setStorageSync('activity_details', item);
  goRoute('/pages/view/activity/details');
}
function getData() {
  coopHome(notifications).then((res) => {
    if (res.status.Code == 'ES_1000') {
      shlinag.value = res.data.Count
    }
  });
}

function handleSubmit(item: any) {
  if (item.AppliedButton) {
    uni.showToast({
      title: t('请勿重复提交'),
      icon: "none"
    })
    return
  }
  if (!item.ApplyButton) {
    uni.showToast({
      title: t('当前未满足活动领取条件'),
      icon: "none"
    })
    return
  }
  uni.showLoading()
  ApplyAvfAwardV2({ RefId: item.RefId, Typ: item.Typ }).then((res) => {
    if (res?.status?.Code === 'ES_1000') {
      uni.showToast({ title: t('申请成功'), icon: 'none' });
      item.ApplyButton = false
    } else {
      showMess.value = true
      mess.value = res?.status?.Msg
      setTimeout(() => {
        showMess.value = false
        mess.value = ""
      }, 2000)
    }
  });
}
function getActivityData() {
  if (!mUser.isLogin) return;
  getActivityListV2({
    Idx: 1,
    Size: 100,
    IsShowBen: true,
    Currency: mUser.user.Currency,
    Lang: getLangApi()
  }).then((res) => {
    if (res?.status?.Code == 'ES_1000') {
      activityList.value = res.data?.Rows || [];
    }
  })
}

function goPage(page: any) {
  goRoute({
    url: page
  });
}

const toggleAccordion = (index: number, e: any) => {
  if (activeIndex.value === index) {
    // 如果点击的是已展开的项，则收起
    activeIndex.value = null;
  } else {
    // 展开新项
    activeIndex.value = index;
    if (!e.IsRead) {
      e.IsRead = true
      let number = shlinag?.value || 0
      number--
      shlinag.value = number
      console.log(number)
      readNotice(e.Id);
    }
  }
}
function toggleActivity() {
  if (showActivity.value) {
    mainAnimClass.value = 'anim-slide-in-left'
    showActivity.value = false
    setTimeout(() => { mainAnimClass.value = '' }, 300)
  } else {
    actAnimClass.value = 'anim-slide-in-right'
    showActivity.value = true
    setTimeout(() => { actAnimClass.value = '' }, 300)
  }
}
watch(() => showActivity.value, () => {

  emit('showActivity', showActivity.value)
})
watch(() => props.show, (newVal) => {
  if (newVal) {
    actAnimClass.value = 'anim-slide-in-right'
    showActivity.value = true
    setTimeout(() => { actAnimClass.value = '' }, 300)
  } else {
    mainAnimClass.value = 'anim-slide-in-left'
    showActivity.value = false
    setTimeout(() => { mainAnimClass.value = '' }, 300)
  }
})

// 复制文本功能
const copyText = (text: string) => {
  uni.setClipboardData({ data: text, showToast: true });
}

function getCoopIntro() {
  coopIntro().then((res) => {
    if (res.status.Code == 'ES_1000') {
      // console.log(res, '22');
      state.Image = res.data.AdImg;
    }
  });
}

// 固定顺序，避免多个异步入口谁先返回谁排前面导致菜单顺序来回跳动
const ENTRY_ORDER = ['intro', 'bindRecommend', 'virtualRealName', 'notice', 'spread']
function sortItemsByEntryOrder() {
  items.value.sort((a: any, b: any) => {
    const ai = ENTRY_ORDER.indexOf(a.id)
    const bi = ENTRY_ORDER.indexOf(b.id)
    return (ai === -1 ? ENTRY_ORDER.length : ai) - (bi === -1 ? ENTRY_ORDER.length : bi)
  })
}

function getSpreadMaterialEntry() {
  getSpreadMaterialEntryApi().then((res) => {
    if (res.status.Code == 'ES_1000') {
      items.value = items.value.filter((i: any) => i.id !== 'spread')
      if (res.data.CoopStatus) {
        uni.setStorageSync('spreadMaterialTitle', res.data.Name || '<t=热门素材库')
        items.value.push({
          title: res.data.Name || '<t=热门素材库',
          icon: 'spread',
          path: '/pages/venture/spread',
          id: 'spread'
        })
      }
      sortItemsByEntryOrder()
    }
  });
}

function getBindRecommendEntry() {
  activityAgentRecCfgApi().then((res: any) => {
    if (res.status.Code == 'ES_1000') {
      items.value = items.value.filter((i: any) => i.id !== 'bindRecommend')
      if (res.data.Status) {
        items.value.push({
          title: '<t=绑定推荐',
          icon: 'recommend',
          path: '/pages/venture/bindRecommend',
          id: 'bindRecommend'
        })
      }
      sortItemsByEntryOrder()
    }
  });
}

function getVirtualRealNameEntry() {
  virtualOrderIsShowApi().then((res: any) => {
    if (res.status.Code == 'ES_1000') {
      items.value = items.value.filter((i: any) => i.id !== 'virtualRealName')
      if (res.data.IsShow) {
        items.value.push({
          title: '<t=虚拟实名',
          icon: 'real',
          path: '/pages/venture/virtualRealName',
          id: 'virtualRealName'
        })
      }
      sortItemsByEntryOrder()
    }
  });
}

function getCoopSubPage(Idx = 1) {
  if (state.currentPage != Idx) {
    state.currentPage = Idx;
  }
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
  getCoopIntro()
  getData()
  getActivityData()
  getSpreadMaterialEntry()
  getBindRecommendEntry()
  getVirtualRealNameEntry()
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
  // min-height: 100vh;
  // background-color: #f5f5f5;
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
  padding: 26rpx;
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

.orange .contact-text {
  color: #7c7c7c !important;
}

.contact-right {
  display: flex;
  align-items: center;
}

.account-text {
  font-size: 24rpx;
  color: #666;
  margin-right: 20rpx;
}

.orange .account-text {
  color: #7c7c7c !important;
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

.badge {
  background: linear-gradient(315deg, rgb(234, 8, 17) 0%, rgb(234, 8, 17) 100%);
}

.can {
  background-image: linear-gradient(to top, #8b38ef, #cf81ff);
}

/* 橙色主题覆盖 */
.orange .text-\[\#a859f6\] {
  color: #ff4e00 !important;
}

.orange .text-\[\#8b38ef\] {
  color: #fc5800 !important;
}

.orange .can {
  background-image: linear-gradient(to top, #fc6b1f, #ffb37a);
}

/* showActivity 切换动画 */
@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.anim-slide-in-right {
  animation: slideInRight 0.25s ease both;
}

.anim-slide-in-left {
  animation: slideInLeft 0.25s ease both;
}
</style>
