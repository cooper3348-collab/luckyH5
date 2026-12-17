<template>
  <umy-theme>
    <div class="f-col chatHome">
      <div class="f-row f-a-c j-s-e borr6 bsall p10">
        <!-- <Avatar /> -->
        <umy-img :src="mUser.getUserImg" class="w-[88rpx] h-[88rpx]" />
        <div class="f-col f-g ml10">
          <b class="fz15"> {{ info.AgentAccount || '——' }}</b>
          <span class="fz13">{{ $t('邮箱:') }} {{ info.Email || '-' }}</span>
        </div>
        <nut-icon name="arrow" />
      </div>
      <div class="f-row f-s w_100 mt10 f-w j-s-e">
        <div class="f-col m3 borr6 bsall w_48 p10 textc" @touchend="routerPush({ url: '/pages/agent/agent-order', query: { time: 1 } })">
          <b class="fz15">{{ $t('今日推广订单') }}</b>
          <span class="fz14" v-numfmt="info.TodayOrder"></span>
        </div>
        <div class="f-col m3 borr6 bsall w_48 p10 textc" @touchend="routerPush({ url: '/pages/agent/agent-order', query: { time: 2 } })">
          <b class="fz15">{{ $t('当月推广订单') }}</b>
          <span class="fz14" v-numfmt="info.MonthOrder"></span>
        </div>
        <div class="f-col m3 borr6 bsall w_48 p10 textc" @touchend="routerPush({ url: '/pages/agent/agent-list', query: { time: 1 } })">
          <b class="fz15">{{ $t('今日新增玩家') }}</b>
          <span class="fz14" v-numfmt="info.TodayUser"></span>
        </div>
        <div class="f-col m3 borr6 bsall w_48 p10 textc" @touchend="routerPush({ url: '/pages/agent/agent-list' })">
          <b class="fz15">{{ $t('累计玩家') }}</b>
          <span class="fz14" v-numfmt="info.MonthUser"></span>
        </div>
      </div>
      <div class="mt20 mb100 p2">
        <nut-cell
          class="p15 pl8 pr8 bsall cellback"
          @tap.stop="routerPush({ url: '/pages/agent/' + item.route, query: { code: item.code } })"
          v-for="(item, index) in items"
          :key="index"
        >
          <template #title>
            <div class="f-row">
              <umy-img :src="item?.icon" />
              <div class="ml-2">{{ $t(item.title) }}</div>
            </div>
          </template>
          <nut-icon name="arrow" size="14" />
        </nut-cell>

        <div class="line1 mt20">
          <div class="item1" style="background: rgb(246, 190, 70)" @tap="copy(textToCopy)">
            <div class="icon">
              <nut-icon name="link" />
            </div>
            <div>{{ $t('复制链接') }}</div>
          </div>
          <div class="item1" style="background: rgb(226, 139, 119)" @tap="showEWM">
            <div class="icon">
              <nut-icon name="list" />
            </div>
            <div>{{ $t('面对面扫码') }}</div>
          </div>
        </div>
      </div>
    </div>
    <nut-button type="primary" @tap.stop="goHome" class="w_100">{{ $t('返回首页') }}</nut-button>
    <!-- <van-sticky :offset-bottom="60" position="bottom">
    </van-sticky> -->
  </umy-theme>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
// import incon from '@/assets/images/icons/me/info.svg';
// import trade from '@/assets/images/icons/me/trade.svg';
// import favorite from '@/assets/images/icons/me/favorite.svg';
import { agentInfo } from '@/api/agent';
// import copy from '@/utils/copy';
import Qrcode from 'qrcode.vue';
import { useOther, useUser } from '@/store';
// import { showDialog } from 'vant';
import { h } from 'vue';
import { goRoute } from '@/utils/route';
import UmyQr from '@/components/umy-qr.vue';
import { t } from '@/i18n';
import { baseUrl } from '@/api/axios';

const copy = (data: string) => {
  uni.setClipboardData({ data, showToast: !0 });
};
const mOther = useOther();
// trade
// info
const info = ref<OAgentInfo>({} as OAgentInfo);
const items = [
  // { title: '已复核记录', icon: favorite, route: 'agent-result', code: 2 },
  { title: '可结算记录', icon: 'src/static/lottery/me/info.svg', route: 'agent-result', code: 2 },
  { title: '已结算记录', icon: 'src/static/lottery/me/trade.svg', route: 'agent-result', code: 4 }
];
function goHome() {
  uni.reLaunch({
    url: '/pages/view/index'
  });
}
function showEWM() {
  mOther.openModel('themeModal', {
    title: t('面对面扫码'),
    message: h(UmyQr, { size: '336rpx', value: textToCopy.value })
  });
  // showDialog({
  //   width: 'fit-content',
  //   closeOnClickOverlay: true,
  //   showConfirmButton: false,
  //   message: () => h(Qrcode, { size: 168, level: 'H', value: textToCopy.value })
  // });
}
agentInfo().then((x) => {
  if (x?.status?.Code === 'ES_1000') {
    info.value = x.data;
  }
});
const mUser = useUser();
const textToCopy = computed(() => {
  return baseUrl + '/#/?code=' + mUser.user.AgentSpreadCode;
});
const routerPush = goRoute;
</script>

<style lang="scss" scoped>
.dark {
  .chatHome {
    background-color: #202125;
    color: #fff;
    .bsall {
      box-shadow: 0.053333rem 0.053333rem 0.16rem 0 rgba(255, 255, 255, 0.1), -2rpx -2rpx 0.08rem 0 rgba(255, 255, 255, 0.1);
    }
    .cellback {
      --van-cell-background: #202125;
      color: #fff;
      img {
        filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
      }
    }
  }
}
.dark_green {
  .chatHome {
    background-color: #202125;
    color: #fff;
    .bsall {
      box-shadow: 0.053333rem 0.053333rem 0.16rem 0 rgba(255, 255, 255, 0.1), -2rpx -2rpx 0.08rem 0 rgba(255, 255, 255, 0.1);
    }
    .cellback {
      --van-cell-background: #202125;
      color: #fff;
      img {
        filter: invert(97%) sepia(75%) saturate(7287%) hue-rotate(13deg) brightness(99%) contrast(106%);
      }
    }
  }
}
.bsall {
  box-shadow: 0.053333rem 0.053333rem 0.16rem 0 rgba(0, 0, 0, 0.1), -2rpx -2rpx 0.08rem 0 rgba(0, 0, 0, 0.05);
}
.line1 {
  display: flex;
  .item1 {
    width: 150rpx;
    height: 150rpx;
    border-radius: 16rpx;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-right: 16rpx;
    font-size: 24rpx;

    .icon {
      font-size: 44rpx;
    }
  }
}
</style>
