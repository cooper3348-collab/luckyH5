<template>
  <view :class="mTheme.getTheme" class="umy-theme" :style="{ '--soll-hpx': mConfig.keyboardHeight + 'px' }"
    @tap="closePush">
    <umy-topbar :backgroundColor="barColor" v-if="show" />
    <slot :theme="mTheme.getTheme" :setTheme="mTheme.setTheme" :sign="signRef"></slot>
    <sign-popup />
    <webapp_popup />
    <service-popup :type="type" />
    <notice-popup />
    <redPacket-popup />
    <umy-poppage popup-name="themePopPage" />
    <nut-popup popup-name="mulPop" :visible="showMul" @update:visible="(v) => closeMul(v)" :z-index="10000" round
      position="bottom">
      <div class="p-[0rpx] bg-[#fff] text-[#000] rounded-[30rpx_30rpx_0_0]">
        <div class="f-col f-a-c w-[100%] p-[20rpx] shadow-[6rpx_0_12rpx_rgba(0,0,0,0.07)]">
          <view class="f-row f-a-c w-[100%] p-[12rpx] border-b-1 border-[#ccc6] last:border-[#0000] f-cc"
            @tap="closeMul(false)">
            <uni-icons type="down" />
            <view>
              {{ $t('收起') }}
            </view>
          </view>
          <view v-for="item in mulList" :key="item.value" @tap="goChat(item)"
            class="f-row f-a-c w-[100%] py-[12rpx] py-[6rpx] border-b-1 border-[#ccc6] last:border-[#0000] j-s-e fz-12">
            <view class="f-row f-a-c">
              <view class="w-[80rpx] h-[80rpx] rounded-[80rpx] over" v-if="item.Image != ''">
                <umy-img :src="imgSrc(item.Image)" class="w-[80rpx] h-[80rpx]" :defaultImg="defaultImage" />
              </view>
              <image class="w-[80rpx] h-[80rpx] rounded-[80rpx] over" mode="aspectFill" :src="getIcon(item.Code)"
                v-else />
              <view class="ml-[10rpx]"> {{ item.name }}</view>
            </view>
            <view class="f-row fz-12 f-a-c">
              <view> {{ $t('已有') }}</view>
              <view> {{ peopleNums[item.group + 'Mul-' + item.value] }}</view>
              <view> {{ $t('人玩游戏') }}</view>
              <uni-icons type="right" class="ml-[10rpx]" />
            </view>
          </view>
        </div>
      </div>
    </nut-popup>
    <umy-modal popup-name="themeModal"></umy-modal>
    <view :class="mConfig.showLoading ? '' : 'opacity-0 pointer-events-none'"
      class="w-[400rpx]  h-[200rpx]  py-[20rpx] fixed z-[9999999] flex items-center justify-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)">
      <umy-img :src="imgSrc(mConfig.getSys('LOADING_IMAGE'))" class="max-w-[200rpx]"
        v-if="mConfig.getSys('LOADING_IMAGE') != ''"></umy-img>
      <image :src="getImgUrl('/static/img/loading.gif')" class="max-w-[200rpx]" mode="widthFix" v-else></image>
    </view>
    <view v-if="showFps" style="pointer-events: none"
      class="p-f right-[20rpx] top-[80rpx] text-[red] bg-[#0008] z-999999 p-[4rpx] rounded-[10]">
      fps:{{ fps }}
    </view>
    <nut-popup :visible="mWv.getPop('currency-popup-select')" safe-area-inset-bottom
      @update:visible="(v) => !v && mWv.subPop('currency-popup-select')" :z-index="1000" position="bottom">
      <div v-if="mWv.getPop('currency-popup-select')" class="p-[0rpx] bg-[#fff] text-[#000] rounded-[30rpx_30rpx_0_0]">
        <div class="f-col f-a-c w-[100%] p-[20rpx] shadow-[6rpx_0_12rpx_rgba(0,0,0,0.07)]">
          <view v-for="currency in mUser.wallet" :key="currency.Id"
            @tap="mUser.upWallet(currency.Code, true), mWv.subPop('currency-popup-select')"
            :class="{ 'bg-[var(--theme-color)] rounded-[10rpx] text-[#fff]': currency.Code == mUser.user.Currency }"
            class="f-row f-a-c w-[100%] p-[12rpx] border-b-1 border-[#ccc6] last:border-[#0000]">
            <img v-if="!visible[currency.Code]" :src="imgSrc(currency.Image)" @error="visible[currency.Code] = true"
              class="w-[60rpx] h-[60rpx] f-s" />
            <view v-else class="w-[60rpx] h-[60rpx] f-s rounded-[60rpx] bg-[var(--theme-color-2)] f-row f-cc">
              <!--              <image class="w-[32rpx] h-[32rpx]" src="@/static/home/svg/frame.svg" mode="scaleToFill" />-->
            </view>
            <view class="fz-13 f-col pl-[10rpx]">
              <span>
                {{ currency.Name }}
              </span>
              <span class="fz-12">
                {{ currency.Balance }}
                <!-- <span class="pl-[6rpx]"> ({{ currency.Code }}) </span>-->
              </span>
            </view>
          </view>
        </div>
      </div>
    </nut-popup>

    <nut-popup :visible="mConfig.getMess" safe-area-inset-bottom :overlay="false" @update:visible="(v) => closePush"
      :z-index="1000" position="bottom">
      <div class="p-[0rpx]  p-r mb-[84rpx] text-[#000] w-[100%] !px-[27rpx]" @tap.stop="() => { }">
        <umy-img src="/static/electric_purple/push_tip_bg.png" class="w-[695rpx]" />
        <umy-img src="/static/electric_purple/push_close.png" class="w-[51rpx] p-a right-[40rpx] top-[170rpx]"
          @tap.stop="closePush" />
        <view class="p-a bottom-[15rpx] z-[10] w-[695rpx] px-[10rpx] fz-16 text-[#292626] font-[500] f-col f-cc">
          <text>{{ mConfig.getMessTitle }}</text>
          <text>{{ mConfig.getMessContent }}</text>
        </view>
      </div>
    </nut-popup>
    <nut-popup v-model:visible="showMess" @close="closeMess(false)" pop-class="w-[426rpx] !p-[0]">
      <view class="f-col  bg-[white]  f-a-c rounded-[20rpx]">
        <view class="bg-[var(--theme-color)] w-[214rpx] h-[8rpx] mx-[auto]" />
        <text class=" fz-14 text-[#323232] p-[20rpx]">{{ mUser.mess }}</text>
        <view class="f-row fz-16  w-[100%]">
          <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[20rpx] pb-[20rpx] rounded-[0_0_0_20rpx]"
            @tap.stop="showMess = false">
            {{ $t('取消') }}</view>
          <view
            class="flex-1 text-[white] text-center bg-[var(--theme-color)] pt-[20rpx] pb-[20rpx]  rounded-[0_0_20rpx_0]"
            @tap.stop="goNextPage">
            {{ $t('立即绑定') }}</view>
        </view>
      </view>
    </nut-popup>
  </view>
</template>

<script lang="ts">
import { useConfig, useGame, useLottery, useLotteryData, useTheme, useUser, useWebview } from '@/store';
import { defineComponent, onMounted, onUnmounted, ref, watch, reactive } from 'vue';
import signPopup from '@/pages/view/sign/popup.vue';
import servicePopup from '@/pages/view/service/popup.vue';
import noticePopup from '@/pages/view/notice/popup.vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import Webapp_popup from '@/pages/view/home/home01/component/popup.vue';
import redPacketPopup from '@/pages/view/redPacket/popup.vue'
import { t } from "@/i18n";
import { goRoute } from "@/utils/route";
import defaultImage from '@/static/home/icon/PG.png';
import { lotteryImgbgs } from "@/pages/view/casino/component";
import { imgSrc } from "@/api/axios";
import { getImgUrl } from "@/utils/staticimg";
import { formatNumber } from "@/utils/loginTypes";
export default defineComponent({
  methods: { imgSrc, getImgUrl },
  components: {
    Webapp_popup,
    signPopup,
    servicePopup,
    noticePopup,
    redPacketPopup
  },
  props: {
    barColor: {
      type: String,
      default: 'white'
    },
    show: {
      type: Boolean,
      default: true
    },
    type: {
      type: Number,
      default: 0
    }
  },
  setup() {
    const visible = reactive<{ [k in string]: boolean }>({});
    const mTheme = useTheme();
    const mConfig = useConfig();
    const popupModal = ref(false);
    const signRef = ref<{ signPopup: boolean }>();
    const fps = ref(0);
    const mWv = useWebview();
    const upFps = (e: { frame: number; date: number }) => {
      fps.value = e.frame;
    };
    onMounted(() => {
      visible[mUser.user.Currency] = false;
      uni.$on('uniapp-fps', upFps);
    });
    onUnmounted(() => {
      uni.$off('uniapp-fps', upFps);
    });
    const showMul = ref(false)
    const showMess = ref(false)
    const mulList = ref()
    const mUser = useUser();
    const mGame = useGame();
    watch(() => mUser.showOddMul, () => {
      showMul.value = mUser.showOddMul
      if (showMul.value) {
        const mOldLottery = useLotteryData();

        const lotteryItem = mOldLottery.getLotteryItem(mUser.showMulCode);
        if (lotteryItem) {
          const { ImGroupCode = [], LiveMul = [], TypCode, Code, Name, Image } = lotteryItem;
          mulList.value = ImGroupCode.map((group, index) => {
            const liveMulValue = LiveMul[index]; // ✅ 数组按索引取值
            const num = formatNumber(liveMulValue)
            return {
              name: `${Name}-- ${num}${t('倍')}`,
              value: parseFloat(liveMulValue),
              group,
              Image: Image,
              typeCode: TypCode,
              code: Code,
            };
          }).filter(item => !isNaN(item.value)); // 过滤非法数值
        }
        mGame.apiMul(mulList.value)
      }
    })
    watch(() => mUser.showMess, () => {
      showMess.value = mUser.showMess
      if (showMess.value) {

      }
    })
    const goChat = (mulItem) => {
      if (mUser.isLogin) {
        const mLottery = useLottery();
        mLottery.unlockAudio()
        goRoute({
          url: '/pages/chat/lotteryChat',
          query: {
            TypCode: mulItem.typeCode,
            Mul: mulItem.value,
            LotteryCode: mulItem.code,
            Group: mulItem.group
          }
        });
        closeMul(false)
      } else {
        mUser.popupSign('in');
      }
    }
    const closeMul = (close) => {
      showMul.value = close
      mUser.showOddMul = close
    }
    const closeMess = (close) => {
      showMess.value = close;
      mUser.showMess = close;
    };
    onLoad(() => {

    })
    onShow(() => {
      uni.setStorageSync('page-num', getCurrentPages()?.length);
    });
    function getIcon(title: string) {
      return `/src/static/lottery/typeicon/${lotteryImgbgs[title]}`;
    }
    return {
      showFps: import.meta.env.DEV,
      signRef,
      popupModal,
      mTheme,
      mConfig,
      showMul,
      showMess,
      closeMess,
      mulList,
      getIcon,
      mUser,
      defaultImage,
      visible,
      peopleNums: mGame.peopleNums,
      goChat,
      closeMul,
      mWv,
      closePush() {
        mConfig.closeMess()
      },
      goNextPage: () => {
        closeMess(false)
        if (mUser.messError.includes(1)) {
          goRoute({
            url: '/pages/me/menu?name=modifyPhone'
          })
        } else if (mUser.messError.includes(2)) {
          goRoute("/pages/me/menu?name=modifyName")
        } else if (mUser.messError.includes(3)) {
          if (mUser.hasWithdrawPass) {
            goRoute({
              url: '/pages/me/menu?name=WithAddress&title=' + t("添加提现账号")
            })
          } else {
            goRoute({
              url: '/pages/me/menu?name=modifyPassword&type=withdraw'
            })
          }
        }
      },
      fps //内置模仿帧
    };
  }
});
</script>

<style lang="scss" scoped>
.umy-theme {
  background: var(--theme-n-color-2);
  height: calc(var(--vh, 1vh) * 100);
  overflow: hidden;
}
</style>
