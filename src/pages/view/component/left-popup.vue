<template>
  <div class="bg-[#fff] f-col j-s-e">
    <view class="f-row j-s-e f-a-c w-[100%] p-[20rpx]">
      <umy-lang />
      <!--      <div>-->
      <!--        <div class="w-[42rpx] h-[42rpx] text-[#a0acc9] f-row f-cc rounded-[30rpx] bg-[#f1f1f1]">-->
      <!--          <image-->
      <!--            class="w-[36rpx] h-[36rpx]"-->
      <!--            src="/static/light_green/svg/search.svg"-->
      <!--            @tap="-->
      <!--              goRoute({-->
      <!--                url: '/pages/view/gameDetails',-->
      <!--                query: {-->
      <!--                  ShowName: $t('搜索')-->
      <!--                }-->
      <!--              }),-->
      <!--                $emit('close')-->
      <!--            "-->
      <!--          />-->
      <!--        </div>-->
      <!--      </div>-->
    </view>
    <view class="h-[100rpx] f-row f-a-c j-auto pl-[20prx] pr-[20rpx]">
      <view
        class="f-row f-cc flex-1 last:border-l-1 last:border-[#eee]"
        v-for="item in right"
        @tap="goRoute(item.h5tab.url + $t(item.name)), $emit('close')"
        :key="item.name"
      >
        <view class="bg-size-[100%_100%] w-[70rpx] h-[70rpx]" :class="'otehrbg-' + item.id"></view>
        <span class="fz-13 pl-[20rpx]">{{ $t(item.name) }}</span>
      </view>
    </view>
    <view class="f-col">
      <view class="h-[20rpx] bg-[#eee] w-[100%]"></view>
      <view class="f-row f-a-c j-s-e pr-[30rpx] border-b border-[#ebebeb]" @tap.stop="showTopDetail = !showTopDetail">
        <view class="fz-14 text-[#333] ml-[30rpx] mt-[26rpx] mb-[26rpx]">
          {{ $t('娱乐城') }}
        </view>
        <nut-icon name="rect-down" v-if="showTopDetail" />
        <nut-icon name="rect-up" v-else />
      </view>
      <div v-show="showTopDetail">
        <view
          v-for="list in citys.RealList.filter((x) => x.Code != 'SPORT')"
          :id="list.Code"
          class="fz-14 f-row f-a-c text-[#333] pl-[30rpx] pt-[20rpx] pb-[20rpx]"
          @tap="upCaty(list)"
          :key="list.Id"
        >
          <view class="w-[40rpx] h-[40rpx]" :class="['hometab-bg-' + list.Code.toLocaleUpperCase()]" />
          <view class="f-row ml-[10rpx]">
            {{ list.ShowName }}
          </view>

          <view class="bg-[#f5f5f5] rounded-[20rpx] ml-auto mr-[30rpx] pl-[6rpx] pr-[6rpx] pt-[8rpx] pb-[8rpx]">
            {{ list.PlatList.length }}
          </view>
        </view>
      </div>
    </view>
    <view class="f-col">
      <view class="h-[20rpx] bg-[#eee] w-[100%]"></view>
      <view class="f-row f-a-c j-s-e pr-[30rpx] border-b border-[#ebebeb]" @tap.stop="showMidDetail = !showMidDetail">
        <view class="fz-14 text-[#333] ml-[30rpx] mt-[26rpx] mb-[26rpx]">
          {{ $t('体育') }}
        </view>
        <nut-icon name="rect-down" v-if="showMidDetail" />
        <nut-icon name="rect-up" v-else />
      </view>
      <div v-show="showMidDetail">
        <view
          @tap="
            () => {
              clickSportItem(item);
              $emit('close');
            }
          "
          v-for="item in sport"
          class="fz-14 f-row f-a-c text-[#333] pl-[30rpx] pt-[20rpx] pb-[20rpx]"
          :key="item.value"
        >
          <view class="w-[40rpx] h-[40rpx]">
            <umy-img class="w-[100%]" :src="getGameImageUrl(item.icon)" v-if="item.type == 0" />
            <umy-img class="w-[100%]" :src="getTypeImg(item.icon)" v-else />
          </view>
          <view class="f-row ml-[10rpx]">
            {{ item.type == 1 ? item.name : $t(sportTypeName[item.value]) }}
          </view>

          <view class="bg-[#f5f5f5] rounded-[20rpx] ml-auto mr-[30rpx] pl-[6rpx] pr-[6rpx] pt-[8rpx] pb-[8rpx]">
            {{ item.type == 1 ? '' : getNum(item) }}
          </view>
        </view>
      </div>
    </view>
    <view class="f-col">
      <view class="h-[20rpx] bg-[#eee] w-[100%]"></view>
      <view
        v-for="item in bottom"
        @tap="item.onclick(), $emit('close')"
        class="fz-14 f-row f-a-c text-[#333] pl-[30rpx] pt-[20rpx] pb-[20rpx]"
        :key="item.id"
      >
        <view class="w-[40rpx] h-[40rpx]">
          <umy-img class="w-[100%]" :src="getSvgUrl(item.icon)" />
        </view>
        <view class="f-row ml-[10rpx]">
          {{ $t(item.name) }}
        </view>
      </view>
    </view>
    <view class="pt-[20rpx] pb-[82rpx] bg-[#eee] fz-14 text-[#219750] f-cc f-row" v-if="mUser.isLogin" @tap="logout">
      {{ $t('退出登录') }}
    </view>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'leftPopup'
});
</script>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useConfig, useGame, sportTypeName, useUser } from '@/store';
import { goRoute } from '@/utils/route';
import { LanguageTypeJSON } from '@/api/enum';
import { getLangApi, t } from '@/i18n';
import { statistical } from '@/api/fb';
import { getFbCfb, userQuit } from '@/api/user';
import { tdGameList } from '@/api/third';
import { openOther } from '@/utils/openOther';
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});
const emits = defineEmits(['close']);
const showTopDetail = ref(false);
const showMidDetail = ref(false);
const matchType = ref(1);
const statisticalData = ref();
const mUser = useUser();
const getNum = (obj: any) => {
  let num = 0;
  const allData = statisticalData.value?.sl || [];
  const findItem = allData?.find((x: any) => x.ty == matchType.value);
  if (findItem) {
    num = findItem.ssl?.find((son: any) => son.sid === obj.value)?.c || 0;
  }
  return num;
};
const right = [
  { id: 'cz', name: '<t=充值', h5tab: { url: '/pages/me/menu?name=replenish&title=' } },
  { id: 'tx', name: '<t=提现', h5tab: { url: '/pages/me/menu?name=withdraw&title=' } }
];
function navigateToTab(tab: string) {
  const pages = getCurrentPages();
  const current = pages[pages.length - 1] as any;
  const isGamePage = current.route === 'pages/view/index';
  if (isGamePage) {
    mConfig.setNavName(tab as any);
  } else {
    mConfig.setNavName(tab as any);
    const url = `/pages/view/index`;
    // #ifdef APP
    uni.reLaunch({ url });
    // #endif
    // #ifdef H5
    uni.redirectTo({ url });
    // #endif
  }
}

function upCaty(list: OGameRowData) {
  navigateToTab('TAB5');
  citys.selval = list.Code;
  emits('close');
}

const bottom = [
  {
    id: 'activity',
    name: '<t=优惠活动',
    onclick() {
      navigateToTab('TAB3');
    },
    h5tab: { url: '/me/activity' },
    icon: 'activity'
  },
  {
    id: 'mess',
    name: '<t=消息通知',
    onclick() {
      // uni.redirectTo({ url: '/pages/view/index' });
      // mConfig.setNavName('TAB8');
      goRoute({ url: '/pages/me/menu?name=message&title=' + t('消息通知') });
    },
    h5tab: { url: '/me/message' },
    icon: 'message'
  },
  {
    id: 'rule',
    name: '<t=彩票规则',
    onclick() {
      goRoute('/pages/me/menu?name=lotteryRule&title=' + t('彩票规则'));
    },
    h5tab: { url: '/lotteryRule' },
    icon: 'rule'
  },
  {
    id: 'sportRule',
    name: '<t=体育规则',
    onclick() {
      goRoute('/pages/me/menu?name=sportRule&title=' + t('体育规则'));
    },
    h5tab: { url: '/lotteryRule' },
    icon: 'sport'
  },
  {
    id: 'down',
    name: '<t=App下载',
    onclick() {
      mConfig.goDownload();
    },
    h5tab: { url: '/me/download' },
    icon: 'down'
  },
  {
    id: 'service',
    name: '<t=客服',
    onclick() {
      mUser.showService = true;
    },
    h5tab: { url: '/me/service' },
    icon: 'service'
  }
];
const citys = useGame();
// 抽屉首次打开才拉取"娱乐城"分类数据，而不是随 head.vue 常驻挂载就请求
watch(() => props.visible, (v) => {
  if (v) citys.apiGameCity();
});
const sport = computed(() => {
  return [
    ...[
      {
        icon: 'football_1',
        value: 1,
        name: '',
        type: 0
      },
      {
        icon: 'basketball_1',
        value: 3,
        name: '',
        type: 0
      },
      {
        icon: 'tennis_1',
        value: 5,
        name: '',
        type: 0
      },
      {
        icon: 'baseball_1',
        value: 7,
        name: '',
        type: 0
      },
      {
        icon: 'cricket',
        value: 14,
        name: '',
        type: 0
      }
    ],
    ...(citys.RealList.filter((x) => x.Code == 'SPORT')[0]?.PlatList || []).map((x) => {
      return {
        icon: x.Code,
        name: x.ShowName || x.Name,
        value: x.Id,
        type: 1
      };
    })
  ];
});

function getGameImageUrl(game: string) {
  return `/static/game/icons/${game}.png`; //iconList['game/icons']?.find(x => x.name === game)?.path || '';
}
function getSvgUrl(game: string) {
  return `/static/home/svg/${game}.svg`; //iconList['home/svg']?.find(x => x.name === game)?.path || '';
}
function getTypeImg(title: string) {
  return `/src/static/home/icon/${title}.png`;
}
function clickSportItem(item) {
  if (item.type == 0) {
    goRoute({
      url: '/pages/sport/index',
      query: {
        sportId: item.value
      }
    });
  } else {
    tdGameList({ Category: 'SPORT', Code: item.icon, GameName: '', Page: { Idx: 1, Size: 30 } }).then((x) => {
      if (x?.status?.Code == 'ES_1000') {
        if ((x.data?.Rows || []).length > 0) {
          openOther((x.data?.Rows || [])[0]);
          return;
        }
      }
      goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.ParentCode, Code: item.Code });
    });
  }
}

const mConfig = useConfig();
function getData() {
  getFbCfb({ PlatForm: 'H5' }).then((res) => {
    const lang = getLangApi();
    uni.setStorageSync('fb-token', res.data?.Token);
    uni.setStorageSync('fb-apiurl', res.data?.ApiUrl);
    console.log(lang);
    statistical({
      languageType: LanguageTypeJSON[lang],
      allLeague: true
    }).then((res: any) => {
      console.log('statistical', res.data.data);
      statisticalData.value = res.data.data;
    });
  });
}
function logout() {
  mUser.logout();
  emits('close');
}
onMounted(getData);
watch(
  () => mConfig.isNavName,
  () => {
    emits('close');
  }
);
</script>

<style lang="scss" scoped></style>
