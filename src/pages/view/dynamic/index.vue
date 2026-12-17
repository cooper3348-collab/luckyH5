<template>
  <back-page :title="theme.isElectricFamily ? undefined : $t('活动')" class="h-[var(--layout-view-h)]"
    classMain="bg-[#f4f6fa]" :left-back="false">
    <view class="f-col w-[100%] px-[28rpx]  pb-[20rpx] ">
      <!-- {{ lists }} -->
      <view class="f-row j-s-e px-[26rpx] h-[96rpx] over j-s-e bg-[#fff] my-[10rpx] f-a-c rounded-[20rpx]"
        v-for="value in lists" :key="value.id" @tap="value.onclick">
        <view class="f-row f-a-c">
          <umy-img :src="value.icon" class="f-s w-[42rpx] h-[42rpx]" />

          <nut-badge :value="officialDynamicCnt" :max="99" custom-color="red" top="50%" right="-15rpx"
            v-if="value.id == 'dynamic'">
            <view class="px-[10rpx] text-discover-entry text-[#1F0F04]"> {{ $t(value.name) }} </view>
          </nut-badge>

          <nut-badge :value="stageDynamicCnt" :max="99" custom-color="red" top="50%" right="-15rpx"
            v-else-if="value.id == 'bigStage'">
            <view class="px-[10rpx] text-discover-entry text-[#1F0F04]"> {{ mConfing.getSys('STAGE_NAME') }} </view>
          </nut-badge>
          <nut-badge :value="noticeUnreadCnt" :max="99" custom-color="red" top="50%" right="-15rpx"
            v-else-if="value.id == 'notice'">
            <view class="px-[10rpx] text-discover-entry text-[#1F0F04]"> {{ $t(value.name) }} </view>
          </nut-badge>
          <nut-badge :max="99" custom-color="red" top="50%" right="-15rpx" v-else>
            <view class="px-[10rpx] text-discover-entry text-[#1F0F04]"> {{ $t(value.name) }} </view>
          </nut-badge>
        </view>
        <view class="f-s flex f-a-c" v-if="value.id == 'dynamic' || value.id == 'bigStage'">
          <image
            v-if="(value.id == 'dynamic' && officialDynamicCnt > 0 || value.id == 'bigStage' && stageDynamicCnt > 0) && value.image"
            :src="imgSrc(value.image)" mode="aspectFill" class="w-[55rpx] h-[55rpx] mr-[10rpx]"
            style="border-radius: 10rpx"></image>
          <umy-item-right />
        </view>
        <view class="f-s flex f-a-c" v-else>
          <umy-item-right />
        </view>
      </view>
    </view>
  </back-page>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { dreamFundEntry } from '@/api/dreamFund';
import { useConfig, useTheme, useUser } from '@/store';
import { defineComponent, ref, watch, onUnmounted } from 'vue';
import BackPage from '../back-page.vue';
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';
import { getStageInfoApi } from '@/api/bigStage';
import { homeImage, getActivityRankEntryApi, getActivityRchgEntryApi, getSpreadMaterialEntryApi } from '@/api/ranking';
import { endorsementEntryApi, endorsementInfoApi } from '@/api/venture';
import { onMounted, reactive } from 'vue';
import { onShow } from "@dcloudio/uni-app";
export default defineComponent({
  components: { BackPage },
  setup() {
    const mConfing = useConfig();
    const mUser = useUser();
    const theme = useTheme();
    const officialDynamicCnt = ref(0)
    const stageDynamicCnt = ref(0)
    const noticeUnreadCnt = ref(0)
    const endorsementShow = ref(false)
    const spreadMaterialShow = ref(false)
    const lists = ref([
      {
        name: '<t=官方动态',
        onclick() {
          // mConfing.setNavName('TAB1');
          goRoute('/pages/view/dynamic/officialNews');
        },
        icon: 'src/static/electric_purple/dongt.png',
        id: 'dynamic',
        image: ''
      },

      {
        name: '<t=大舞台',
        onclick() {
          // mConfing.setNavName('TAB1');
          goRoute('/pages/bigStage/bigStateIndex');
        },
        icon: 'src/static/electric_purple/signal-2.png',
        id: 'bigStage',
        image: ''
      },
      // {
      //   name: '<t=聊天室',
      //   onclick() {
      //     mConfing.setNavName('TAB1');
      //   },
      //   icon: 'src/static/electric_purple/chat.svg',
      //   id: 'chat'
      // },
      // {
      //   name: '<t=优惠大厅',
      //   onclick() {
      //     goRoute('/pages/view/dynamic/activity');
      //   },
      //   icon: 'src/static/electric_purple/youhui.png',
      //   id: '/pages/view/dynamic/activity'
      // },
      {
        name: '<t=平台公告',
        onclick() {
          goRoute('/pages/me/menu?name=message&title=' + t('消息列表') + '&typ=3');
        },
        icon: 'src/static/electric_purple/gonggao.png',
        id: 'notice'
      },
      {
        name: '<t=红包大厅',
        onclick() {
          mConfing.showRedPacket = true
        },
        icon: 'src/static/electric_purple/hongbao.png',
        id: 'redPacket'
      }
    ]);
    watch(() => mConfing.StageInfo.StageDynamicCnt, () => {
      stageDynamicCnt.value = mConfing.StageInfo.StageDynamicCnt || 0;
    })
    watch(() => mConfing.StageInfo.OfficialDynamicCnt, () => {
      officialDynamicCnt.value = mConfing.StageInfo.OfficialDynamicCnt || 0;
    })
    watch(() => mConfing.NoticeUnreadCnt, () => {
      noticeUnreadCnt.value = mConfing.NoticeUnreadCnt || 0;
    })
    const getStageInfo = () => {
      mConfing.fetchStageInfo(true).then((res) => {
        officialDynamicCnt.value = mConfing.StageInfo.OfficialDynamicCnt || 0;
        lists.value[0].image = mConfing.StageInfo.OfficialDynamicHead || '';
        stageDynamicCnt.value = mConfing.StageInfo.StageDynamicCnt || 0;
        lists.value[1].image = mConfing.StageInfo.StageDynamicHead || '';
        console.log(stageDynamicCnt.value)
      })
    };
    const getNoticeUnread = () => {
      mConfing.fetchNoticeUnreadCnt(true).then(() => {
        noticeUnreadCnt.value = mConfing.NoticeUnreadCnt || 0;
      })
    };
    const getShow = () => {
      Promise.all([
        homeImage(),
        endorsementEntryApi().catch(() => null),
        endorsementInfoApi().catch(() => null),
        getActivityRankEntryApi().catch(() => null),
        getActivityRchgEntryApi().catch(() => null),
        getSpreadMaterialEntryApi().catch(() => null),
        dreamFundEntry().catch(() => null)
      ]).then(([homeRes, endorseRes, infoRes, activityRankRes, activityRchgRes, spreadMaterialRes, dreamRes]) => {
        endorsementShow.value = endorseRes?.data?.IsShow
        spreadMaterialShow.value = spreadMaterialRes?.data?.Status
        const spreadTitle = spreadMaterialRes?.data?.Name || '<t=热门素材库'
        const endorTitle = endorseRes?.data?.Title || '<t=全民代言费'
        const pageTyp = infoRes?.data?.PageTyp ?? 0
        // 缓存三个入口的原始数据/标题，供对应页面直接读取，避免重复请求或依赖 URL 传参
        if (activityRankRes) uni.setStorageSync('activityRankEntry', activityRankRes.data)
        if (activityRchgRes) uni.setStorageSync('activityRchgEntry', activityRchgRes.data)
        if (spreadMaterialRes?.data) uni.setStorageSync('spreadMaterialTitle', spreadTitle)
        lists.value = lists.value.filter(item => item.id !== 'ranking' && item.id !== 'agentFee' && item.id !== 'activityRank' && item.id !== 'activityRchg' && item.id !== 'spread' && item.id !== 'dreamFund') // 按ID清除动态项，避免位置硬编码导致重复
        if (homeRes.data?.EntrySwitch) {
          lists.value.splice(3, 0, {
            name: '<t=排行榜',
            onclick() {
              goRoute('/pages/ranking/index');
            },
            icon: 'src/static/electric_purple/ranking.png',
            id: 'ranking'
          })
        }
        if (activityRankRes?.data?.Status) {
          const activityRankTitle = activityRankRes.data.Name || '<t=拉新活动'
          lists.value.push({
            name: activityRankTitle,
            onclick() {
              goRoute('/pages/ranking/activityRank', { tab: 'rank' });
            },
            icon: 'src/static/electric_purple/activity_rank.png',
            id: 'activityRank'
          })
        }
        if (activityRchgRes?.data?.Status) {
          const activityRchgTitle = activityRchgRes.data.Name || '<t=充值返利'
          lists.value.push({
            name: activityRchgTitle,
            onclick() {
              goRoute('/pages/ranking/activityRank', { tab: 'rchg' });
            },
            icon: 'src/static/electric_purple/activity_recharge.png',
            id: 'activityRchg'
          })
        }
        if (endorsementShow.value) {
          lists.value.push({
            name: endorTitle,
            onclick() {
              goRoute(pageTyp == 1 ? '/pages/venture/agentFee' : '/pages/venture/agentIntro');
            },
            icon: 'src/static/electric_purple/dailian.png',
            id: 'agentFee'
          })
        }
        // 入口显示与标题由后端按商户配置及会员资格判定，不在前端硬编码等级。
        if (dreamRes?.data?.IsShow) {
          lists.value.push({
            name: dreamRes.data.Title || '<t=全民筑梦基金',
            onclick() {
              goRoute('/pages/venture/dreamFund');
            },
            icon: 'src/static/electric_purple/dailian.png',
            id: 'dreamFund'
          })
        }
        if (spreadMaterialShow.value) {
          lists.value.push({
            name: spreadTitle,
            onclick() {
              goRoute('/pages/venture/spread');
            },
            icon: 'src/static/electric_purple/spread.png',
            id: 'spread'
          })
        }
      })
    }
    // #ifdef H5
    // 与 APP 分支对齐：H5 的“发现”页现在也是懒挂载（首次切到 TABFAXIAN 才创建组件），
    // 而下方 watch(isNavName) 是在本次状态变更之后才注册的、不会触发，需在挂载时补调一次
    getStageInfo()
    getNoticeUnread()
    getShow()
    // #endif
    // #ifndef H5
    // 组件挂载时机可能晚于宿主页面首次 onShow（受 hasNetWorkPerMission 延迟挂载影响），需在挂载时补调一次
    getStageInfo()
    getNoticeUnread()
    getShow()
    onShow(() => {
      getStageInfo()
      getNoticeUnread()
      getShow()
    })
    // #endif
    // 登录状态变化（如未登录进入页面后完成登录，未离开/切换Tab）时兜底刷新
    watch(() => mUser.user.Id, () => {
      if (mUser.isLogin) {
        getStageInfo()
        getNoticeUnread()
        getShow()
      }
    })
    // #ifdef H5
    watch(() => mConfing.isNavName, (val) => {
      if (val === 'TABFAXIAN') { getStageInfo(); getNoticeUnread(); getShow() }
    });
    // H5：从子页面返回时 isNavName 不变，watch 不触发，通过全局事件刷新
    const onNavReshow = ({ }: {}) => {
      if (mConfing.isNavName === 'TABFAXIAN') { getStageInfo(); getNoticeUnread(); getShow() }
    };
    uni.$on('navTabReshow', onNavReshow);
    onUnmounted(() => {
      uni.$off('navTabReshow', onNavReshow);
    });
    // #endif

    return {
      imgSrc,
      officialDynamicCnt,
      stageDynamicCnt,
      noticeUnreadCnt,
      lists,
      theme,
      mConfing
    };
  }
});
</script>

<style lang="scss" scoped>
:deep(.nut-badge__content) {

  padding-top: 2rpx !important;
  padding-bottom: 2rpx !important;
  width: 36rpx !important;
  height: 36rpx !important;
  font-size: 24rpx !important;
}

:deep(.nut-badge__content--sup) {
  padding: unset !important;
  display: flex;
  align-items: center;
  justify-content: center;
}

.orange .text-\[\#1F0F04\] {
  color: #1D2548 !important;
}
</style>
