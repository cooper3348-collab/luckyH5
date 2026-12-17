<template>
  <umy-theme class="text-[#000]" :type="(showService || showReplenishService) ? type1 : type2">
    <electricHead :title="title" bar-class="!bg-[white]" v-if="!hideHead">
      <template #right v-if="showWalletRight">
        <view class="f-row fz-14 right text-[#54575c]" @tap.stop="goToPage('Transaction', $t('账户明细'))">{{ $t('账户明细') }}
        </view>
      </template>
      <template #right v-if="showService">
        <view class="f-row fz-14 right text-[#54575c]" @tap.stop="goToService">{{ $t('联系客服') }}</view>
      </template>
      <template #right v-if="showReplenishService">
        <view class="f-row fz-14 right text-[#54575c]" @tap.stop="goToService">{{ $t('客服') }}</view>
      </template>
      <template #right v-if="showSupport">
        <view class="f-row fz-14 right text-[#54575c]" @tap.stop="goIntro">{{ $t('规则说明') }}</view>
      </template>
    </electricHead>
    <scroll-view scroll-y class="w-[100%] "
      :class="hideHead ? 'h-[var(--layout-page-h)]' : 'h-[var(--layout-nonav-view-h)]'">
      <component :is="domName" />
    </scroll-view>
  </umy-theme>
</template>

<script lang="ts">
import { defineComponent, provide, ref } from 'vue';
import { electricHead } from '@/pages/view/heads';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { menuDom } from '..';
import { useConfig, useDict, useUser } from '@/store';
import { t } from '@/i18n';

export default defineComponent({
  components: { electricHead, ...menuDom },
  setup(props, context) {
    const domName = ref('err');
    const title = ref('');
    const hideHead = ref(false)
    const showWalletRight = ref(false)
    const showService = ref(false)
    const showReplenishService = ref(false)
    const showSupport = ref(false)
    const mDict = useDict();
    const type1 = ref(0)
    const type2 = ref(0)
    provide('menuTitle', title);

    const scrollTop = ref(0);
    onLoad(async (opting: any) => {
      if (opting.name) {
        hideHead.value = false
        showWalletRight.value = false
        showService.value = false
        if (opting.name == 'wallet') {
          showWalletRight.value = true
        } else if (opting.name == 'record' || opting.name == 'lotteryRule' || opting.name == 'device' || opting.name == 'vip' || opting.name == 'Transaction' || opting.name == 'LotteryOrder') {
          hideHead.value = true
        } else if (opting.name == 'replenish') {
          showService.value = true
        } else if (opting.name == 'replenishOffline') {
          showReplenishService.value = true
        } else if (opting.name == 'support' || opting.name == 'supportRecord') {
          showSupport.value = true
        }
        if (opting.name == 'share') {
          title.value = t('邀请好友');
          hideHead.value = true
          domName.value = opting.name;
          console.log(opting)
        } else {
          domName.value = opting.name;
          title.value = opting.title;
        }
      }
      mDict.apiDict('3pm3b').then(() => {
        type1.value = parseInt(mDict.option('3pm3b').find(x => x.Val == "充值")?.Code || '0')
        type2.value = parseInt(mDict.option('3pm3b').find(x => x.Val == "提现")?.Code || '0')
      });
    });
    const mTs = useConfig();
    onShow(() => {
      mTs.apiCurrencyList();
    });
    return {
      title,
      domName,
      scrollTop,
      hideHead,
      showWalletRight,
      showService,
      type1,
      type2,
      showReplenishService,
      showSupport,
      goToService() {
        const mUser = useUser()
        mUser.showService = true
      },
      goToPage(name: string, title: string) {
        uni.navigateTo({
          url: `/pages/me/menu?name=${name}&title=${title}`
        });
      },
      goIntro() {
        uni.navigateTo({
          url: `/pages/me/menu?name=supportIntro&title=` + t('规则说明')
        });
      },
      goBack() {
        //强制关闭本页
        uni.navigateBack();
      }
    };
  }
});
</script>

<style scoped></style>
