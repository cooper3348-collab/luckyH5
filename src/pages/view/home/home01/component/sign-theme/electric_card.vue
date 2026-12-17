<template>
  <view>
    <view
      class="w-[100%] h-[66rpx] mb-[20rpx] border-1 border-[#fff] shadow-[0_0.08rem_0.21333rem_0_rgba(75,106,184,.18)] f-row rounded-[20rpx] bg-[#f4f6fa] f-a-c j-s-e p-[15rpx_30rpx] text-[var(--theme-n-color-4)]">
      <umy-img src="src\static\electric_purple\notice1.png" class="h-[32rpx]" />
      <div class="f-g ml-[10rpx] fz-11 over" style="--nut-noticebar-box-padding: 0 0">
        <nut-noticebar direction='across' :speed='50' :standTime='1000' style="--nut-noticebar-font-size:24rpx" :text="mList.map(x => {
          return x.Content
        }).join('&nbsp&nbsp&nbsp&nbsp')" background="rgba(251, 248, 220, 0)" :custom-color="noticeColor"
          @tap="() => { goNotice() }" :left-icon="false"></nut-noticebar>
      </div>
    </view>
    <view
      class="w-[100%] h-[144rpx] border-1 border-[#fff] bg f-row rounded-[20rpx] bg-[#f4f6fa] f-a-c j-s-e p-[15rpx_20rpx] text-[var(--theme-n-color-4)]">
      <view class="f-col fz-12 ml-[10rpx]" v-if="!mUser.isLogin">
        <view class="f-row f-a-c  text-[#6F37C9] fz-12">
          <view class="login_bg mr-[20rpx] px-[28rpx] py-[6rpx]" @tap="mUser.popupSign('in')">{{ $t('登录') }}</view>
          <view class="login_bg px-[28rpx] py-[6rpx]" @tap="mUser.popupSign('up')" v-if="mConfig.isHaveRegister">{{
            $t('注册') }}</view>
        </view>
        <view class="text-[#4a5c95] mt-[10rpx] fz-12">
          {{ $t('请先登录或注册') }}
        </view>
      </view>
      <view class="f-col" v-else>
        <view class="fz-13 f-cc f-row">
          <view class="mr-[10rpx] username-text"> {{ displayAccount }}</view>
          <uni-icons type="eye" size="15" color="#666666 !important" v-if="!showAccount"
            @tap="() => { showAccount = !showAccount }" />
          <nut-icon name="marshalling" size="10" custom-color="#666666" v-else
            @tap="() => { showAccount = !showAccount }" />
          <umy-img class="ml-[10rpx] w-[86rpx]" :src="getVipImageUrl(mUser.user?.Level?.Level)" />
        </view>
        <view class="h-[56rpx]">
          <umy-currency v-slot="{ balance, unit, refresh, showTap }">
            <view class="f-row f-cc text-[#22263c] fz-19 font-[700]">
              <view class="f-row f-a-c" @tap="showTap()">
                {{ unit }}
                {{ balance }}
              </view>
              <umy-img @tap.stop="refresh" class="ml-[20rpx] w-[27rpx]" src="/static/electric_purple/refresh.png" />
            </view>
          </umy-currency>
        </view>
      </view>
      <view class="f-row f-a-c">
        <view class="f-col f-cc pl-[15rpx]" v-for="item in right" @tap.stop="goNext(item)" :key="item.name">
          <view class="bg-size-[100%_100%] w-[66rpx] h-[71rpx]" v-if="item.id != 'icon_zhuanzhang'">
            <umy-img class="w-[100%]" :src="`src/static/electric_purple/${item.id}.png`" />
          </view>
          <view class="bg-size-[100%_100%] w-[66rpx] h-[71rpx]" v-else>
            <nut-badge :value="haveMessage" :max="99" custom-color='red'>
              <umy-img class="w-[100%]" :src="`src/static/electric_purple/${item.id}.png`" />
            </nut-badge>
          </view>
          <span class="fz-12 text-[#1f285a] quick-action-text">{{ $t(item.name) }}</span>
        </view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { useConfig, useUser, useTheme } from '@/store';
import { defineComponent, ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';
import UmyImg from "@/components/umy-img.vue";
import { getMessageList, marqueeList } from "@/api/user";
import { stripHtml } from "@/utils/imgSrcReplace";

export default defineComponent({
  methods: { t },
  components: { UmyImg },
  props: {
    refresh: { type: Number, default: 0 },
  },
  setup(props) {
    const right = [
      { id: 'icon_charge', name: '<t=充值', h5tab: { url: '/pages/me/menu?name=replenish&title=' } },
      { id: 'icon_tixian', name: '<t=提现', h5tab: { url: '/pages/me/menu?name=withdraw&title=' } },
      { id: 'icon_zhuanzhang', name: '<t=公告', h5tab: { url: '/pages/me/menu?name=message&typ=3&title=' } },
      { id: 'icon_vip', name: '<t=VIP', h5tab: { url: '/pages/me/menu?name=vip&title=' } }
    ];
    const mUser = useUser();
    const mConfig = useConfig();
    const mTheme = useTheme();
    const noticeColor = computed(() => mTheme.getTheme === 'orange' ? '#545454' : '#0b1028');
    const showAccount = ref(false)
    const haveMessage = ref(0)
    const uid = ref(0)
    const mList = ref([] as any)
    const lastGetDataAt = ref(0)
    const displayAccount = computed(() => {
      const acc = mUser.user?.Account || ''
      if (showAccount.value) return acc
      if (acc.length <= 4) return '*'.repeat(acc.length)
      // 显示前两位 + 星号 + 后两位
      return `${acc.slice(0, 2)}${'*'.repeat(acc.length - 4)}${acc.slice(-2)}`
    })
    function getData() {
      const now = Date.now()
      if (now - lastGetDataAt.value < 5000) return
      lastGetDataAt.value = now
      if (mUser.isLogin) {
        uid.value = mUser.user.Id
        getMessageList().then((messageData) => {
          if (messageData.status?.Code == 'ES_1000') {
            haveMessage.value = (messageData.data || []).filter((x: any) => x.IsRead == false).length;
          } else {
            haveMessage.value = 0
          }
        });
      }
      marqueeList({
        Position: 1
      }).then((res) => {
        mList.value = res.data.map((x) => {
          return {
            ...x,
            Content: stripHtml(x.Content)
          }
        })
      })
      mUser.apiUser().then(() => {

      })
    }
    onMounted(() => {
      getData()
    })
    watch(() => props.refresh, () => {
      getData()
    })
    watch(() => mUser.user.Id, () => {
      getData()
    })
    watch(() => mUser.user.Name, () => {
      getData()
    })
    // #ifndef H5
    onShow(() => {
      getData()
    })
    // #endif
    // #ifdef H5
    const onNavTabReshow = () => {
      if (mConfig.isNavName === 'CUSTOMHOME') getData()
    }
    uni.$on('navTabReshow', onNavTabReshow)
    onUnmounted(() => {
      uni.$off('navTabReshow', onNavTabReshow)
    })
    // #endif
    const getVipImageUrl = (lv: string) => {
      return `/static/electric_purple/vip/vip${lv || 0}.png`;
    }
    return {
      right,
      mUser,
      goRoute,
      mConfig,
      noticeColor,
      getVipImageUrl,
      showAccount,
      displayAccount,
      haveMessage,
      mList,
      goNext: (item: any) => {
        if (!mUser.isLogin) {
          mUser.popupSign('in')
          return
        }
        goRoute(item.h5tab.url + t(item.name))
      },
      goNotice: () => {
        mConfig.popUpNotice(mList.value)
      }
    };
  }
});
</script>

<style lang="scss" scoped>
.bg {
  box-shadow: 0 18rpx 32rpx 0 rgba(201, 218, 252, 0.38);
  background-color: #f4f6fa;
}

.login_bg {
  background: url('@/static/electric_purple/home/home_login_bg.png') no-repeat;
  background-size: 100% 100%;
}

.orange .login_bg {
  background-image: url('@/static/orange/home/home_login_bg.png');
}

.orange .text-\[\#6F37C9\] {
  color: #fc5800 !important;
}

.orange .quick-action-text {
  color: #404565 !important;
}

.username-text {
  color: inherit;
}

.orange .username-text {
  color: #EC6B0C !important;
}
</style>
