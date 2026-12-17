<template>
  <view class="w-[100%] f-col bg-[white] h-[100%] pb-[var(--umy-nav-bottom)] ">
    <!-- 会员类型 -->
    <view class="f-row f-a-c j-s-e">
      <umy-date v-model="popSel.CreatedAt" :title="$t('注册-自选日期')" class="w-[100%]" sel="0" />
    </view>
    <view class="f-row f-cc py-[10rpx] ">
      <view v-for="value in typItems" :key="value.id" @tap="popSel.Typ = value.id"
        :class="{ 'bg-[var(--theme-color)] !text-[#fff]': value.id == popSel.Typ }"
        class="f-row f-cc w-[120rpx] mx-[12rpx] text-[#888] h-[42rpx] fz-14 font-[500] rounded-[20rpx]">
        {{ $t(value.text) }}
      </view>
    </view>
    <view class="f-row f-a-c px-[26rpx] mt-[36rpx] mb-[28rpx]">
      <view class="flex-1"></view>
      <nut-button type="primary" class="!h-[78rpx]" custom-color="#ebedf5"
        @tap="(popSel.UserAccount = ''), (popSel.Typ = 0), (popSel.CreatedAt = []), getTatelList()">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" class="!h-[78rpx]" custom-color="var(--theme-color)" @tap="getTatelList">{{ $t('查询')
        }}</nut-button>
    </view>
    <scroll-view scroll-y class="w-[100%]  bg-[var(--theme-n-color-2)]"
      :class="state.total > 20 ? ' h-[calc(100%-412rpx)]' : ' h-[calc(100%-324rpx)]'">
      <view v-for="item in state.data" class=" py-[27rpx]" v-if="state.data.length > 0">
        <view class="f-col bg-[white] mx-[26rpx] rounded-[24rpx]">
          <view class="f-row j-s-e mt-[36rpx] mx-[20rpx] mb-[40rpx]">
            <view class="f-row f-a-c">
              <text class="text-[#545253] fz-12">{{ item.Uid }}</text>
              <text class="px-[16rpx] py-[4rpx] text-[white] fz-12 rounded-[5rpx] ml-[13rpx]"
                :class="item.Typ == 1 ? 'type1' : 'type2'">{{ item.Typ == 1 ? t('直属') : t('团队') }}</text>
            </view>
            <text class="text-[#5b607e] fz-12">{{ (item.RegisterAt || '') + t("注册") }}</text>
          </view>
          <view class="bg f-row f-a-c py-[24rpx] text-[#51577d] fz-12"
            :style="{ backgroundImage: 'url(' + getImgUrl('/static/venture/member_item_bg.png') + ')' }">
            <view class="flex-1 text-c">
              {{ t('投注盈亏') }}
            </view>
            <view class="flex-1  text-c">
              {{ t('有效投注') }}
            </view>
            <view class="flex-1  text-c">
              {{ t("累计返水") }}
            </view>
          </view>
          <view class=" f-row f-a-c py-[38rpx] fz-12">
            <view class="flex-1 text-c  text-[#dd4252]">
              {{ item.ProfitAmount }}
            </view>
            <view class="flex-1  text-c  text-[#484848]">
              {{ item.ValidBetAmount }}
            </view>
            <view class="flex-1  text-c  text-[#dd4252]">
              {{ item.BetRebateAmount }}
            </view>
          </view>
        </view>
      </view>
      <view class="pt-[60rpx] f-row f-a-c f-cc" v-else>
        <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
      </view>
    </scroll-view>
    <view class="w-[100%] f-row f-cc shrink-0 bg-[var(--theme-n-color-2)]" v-if="state.total > 20">
      <nut-pagination v-model="popSel.Page.Idx" :total-items="state.total" :show-page-size="4"
        :items-per-page="popSel.Page.Size" @change="
          (page) => {
            getTatelList();
          }
        " force-ellipses />
    </view>
  </view>
</template>

<script setup lang="ts">
import { coopRptUserPage, coopSubRptUserPage } from '@/api/coop';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { formatDateTime, shortcuts } from '@/utils/time';
import { onShow } from '@dcloudio/uni-app';
import { h, reactive, watch } from 'vue';
import { getImgUrl } from '@/utils/staticimg';

const mUser = useUser();
const typItems = [
  { id: 0, text: '<t=全部' },
  { id: 1, text: '<t=直属' },
  { id: 2, text: '<t=团队' }
];
const popSel = reactive({
  UserAccount: '', // 会员账号
  Typ: 0, // 0=全部；1=直属；2=团队
  CreatedAt: shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value(), // 注册时间
  Page: { Idx: 1, Size: 20 } as { Idx: number; Size: number }
});

const state = reactive({
  data: [] as any[],
  total: 0,
});

function getTatelList() {
  if (!mUser.isLogin) return;
  const data = {
    UserAccount: popSel.UserAccount,
    Page: { ...popSel.Page },
    Currency: mUser.user.Currency,
    Typ: popSel.Typ //int  0=全部；1=直属；2=团队
  } as any;
  data.EndTime = popSel.CreatedAt[1] ? formatDateTime(popSel.CreatedAt[1], true) : undefined;
  data.StartTime = popSel.CreatedAt[0] ? formatDateTime(popSel.CreatedAt[0]) : undefined;
  uni.showLoading();
  coopSubRptUserPage(data)
    .then((data) => {
      console.log(data, 'data');
      if (data.status.Code == 'ES_1000') {
        state.data = data.data.Rows || [];
        state.total = data.data.Count;
      }
    })
    .finally(() => {
      uni.hideLoading();
    });
}
onShow(getTatelList);
watch(() => mUser.user.Currency, getTatelList);
watch(() => popSel.Typ, getTatelList);
// coopRptUserPage
</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}

:deep(.nut-popup) {
  --nut-white: #fff !important;
}

.type1 {
  background-image: linear-gradient(to top, #cf273f, #f76c7a);
}

.type2 {
  background-image: linear-gradient(to top, #3a86d0, #5ac9f7);
}

.bg {
  background-size: 100% auto;
}
</style>
