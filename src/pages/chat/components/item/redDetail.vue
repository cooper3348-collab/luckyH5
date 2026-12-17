<script setup lang="ts">
import { ref, onMounted, toRef, type Ref, reactive, computed } from 'vue';
import { redPacketInfo, redPacketPage } from '@/api/im/redPacket';
import dayjs from 'dayjs';
import { useUser } from '@/store';
import UmyAvatar from '@/components/umy-avatar.vue';
const props = defineProps<{ item: any }>();
const mQuery = ref<{
  StartTime?: string;
  EndTime?: string;
  Currency?: string;
  Page: {
    Idx: number;
    Size: number;
  };
}>({
  Page: {
    Idx: 1,
    Size: 30
  }
});

const currentDate = ref(new Date());

const mShow = reactive({ cur: false, date: false });
const list = ref<ORedPacketPageRow[]>([]);
const listAll = ref<{ RowAll?: ORedPacketPageRow; num: number }>({ num: 0 });
const loading = ref(false);
const finished = ref(false);

async function getRedPacketPage(Idx: number) {
  if (loading.value) {
    return; //暂停
  }
  loading.value = true;
  mQuery.value.Page.Idx = Idx;
  const res = await redPacketPage(mQuery.value);
  if (res.status?.Code == 'ES_1000') {
    const rows = (res.data.Rows || []).filter((x: any) => x.Id > 0);
    if (mQuery.value.Page.Idx == 1) {
      list.value = rows;
    } else {
      list.value.push(...rows);
    }
    listAll.value.num = res.data.Count;
    listAll.value.RowAll = (res.data.Rows || []).find((X: any) => X.Id == -2);
    if (list.value.length == listAll.value.num) {
      finished.value = true;
    }
  }
  loading.value = false;
}

function onLoad() {
  getRedPacketPage(mQuery.value.Page.Idx + 1);
}

const mUser = useUser();
const columns = computed(() => mUser.wallet.map((x) => ({ text: x.Name + ` (${x.Code})`, value: x.Code })));
const redInfo = ref<ORedPacketInfo>();
onMounted(() => {
  try {
    redPacketInfo({ GroupId: props.item.Content?.GroupId, ImRedPacketId: props.item.Content?.ImRedPacketId }).then((X) => {
      console.log(X);
      if (X.status.Code === 'ES_1000') {
        redInfo.value = X.data;
        console.log(redInfo.value, 'dasda');
      } else {
        uni.showToast({ title: X.status.Msg });
      }
    });
    mQuery.value.Currency = props.item.Content.Currency || mUser.user.Currency;
    getRedPacketPage(1);
  } catch (error) {}
});

function rangeConfirm() {
  mQuery.value.StartTime = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD 00:00:00');
  mQuery.value.EndTime = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD 23:59:59');
  mShow.date = false;
  finished.value = false;
  getRedPacketPage(1);
}
function CurrencyConfirm(d: any) {
  mQuery.value.Currency = d.selectedValues[0];
  mShow.cur = false;
  finished.value = false;
  getRedPacketPage(1);
}
</script>

<template>
  <div class="commonContent redDetail">
    <!-- <van-sticky> -->
    <!-- <van-nav-bar left-arrow @tap-left="$emit('close')" :border="false" /> -->
    <!-- </van-sticky> -->
    <div class="top pt-[88rpx]">
      <div class="text1">{{ $t('福利红包') }}</div>
      <div class="text2">{{ item?.Content?.Title || $t('恭喜发财，大吉大利') }}</div>
      <div class="text3">
        <span v-numfmt="redInfo?.DradInfo?.DrawAmount || 0"></span>
        {{ redInfo?.Currency || item?.Content?.Currency }}
      </div>
      <div class="text4">
        {{ $t('已存入到对应钱包余额') }}
      </div>
    </div>
    <div class="content f-col">
      <div class="flex j-s-e f-s">
        <div @tap="mShow.cur = true">
          {{ columns.find((x) => x.value == mQuery.Currency)?.text || $t('人民币') }}
          <nut-icon name="arrow-down" />
        </div>
        <div @tap="mShow.date = true">
          {{ dayjs(currentDate).format('YYYY-MM') }}
          <nut-icon name="arrow-down" />
        </div>
      </div>
      <scroll-view scroll-y class="f-g mt-[20rpx]" style="height: 100vh; overflow: auto" @scrolltolower="onLoad">
        <div v-for="it in list" :key="it.Id" class="h-[112rpx] w_100 f-a-c f-row mb-[28rpx]">
          <div class="head h-[112rpx] w-[112rpx] f-col f-cc bg-[#ff834144] f-s rounded-[24rpx] mr-[20rpx]">
            <umy-img src="@/static/chat/smallRed.png" class="w-[52rpx] h-[66rpx]" />
          </div>
          <div class="conten f-col f-g">
            <b class="fz-15" :class="[it.OrderNo == redInfo?.DradInfo?.OrderNo ? 'text-[#ffca00]' : 'text-[#000]']">{{
              it.Title || $t('福利红包')
            }}</b>
            <span class="fz-13 text-[#999]">{{ dayjs(it.CreatedAt).format('MM-DD HH-mm') }}</span>
          </div>
          <b class="money f-s fz-16 text-[#c63629]" v-numfmt="it.DrawAmount"></b>
        </div>
        <view class="loading-text" v-if="loading">
          {{ $t('加载中') }}
        </view>

        <view class="finished-text" v-else-if="finished">
          {{ $t('没有更多了') }}
        </view>
      </scroll-view>
      <div class="f-row f-a-c j-s-e f-s">
        <div class="fz-15 text-[#333] f-row f-a-c">
          <umy-avatar />
          <span class="ml-[16rpx]" style="font-weight: bold">
            {{ $t('收到红包') }}
            <span v-numfmt:0="listAll.num || 0"></span>
            {{ $t('个') }}</span
          >
        </div>
        <b class="fz-16 text-[#c63629]" v-numfmt="listAll.RowAll?.DrawAmount"></b>
      </div>
    </div>
  </div>

  <nut-popup v-model:visible="mShow.date" position="bottom">
    <nut-date-picker
      v-model="currentDate"
      type="year-month"
      :title="$t('选择年月')"
      @confirm="rangeConfirm"
      @cancel="mShow.date = false"
      :min-date="new Date(2020, 0)"
      :max-date="new Date()"
    />
  </nut-popup>
  <nut-popup v-model:show="mShow.cur" position="bottom">
    <nut-picker :columns="columns" @confirm="CurrencyConfirm" @cancel="mShow.cur = false" />
  </nut-popup>
</template>

<style lang="scss" scoped>
.redDetail {
  background-color: rgb(252 50 24);

  .van-nav-bar {
    background-color: rgb(252 50 24);
  }

  :deep() {
    .van-nav-bar__text,
    .van-nav-bar .van-icon {
      color: #fff !important;
    }
  }

  .top {
    text-align: center;

    .text1 {
      font-size: 14px;
      color: rgb(255 161 130);
      line-height: 44rpx;
    }

    .text2 {
      font-size: 21px;
      color: rgb(255 243 206);
      line-height: 44rpx;
    }

    .text3 {
      color: #fff;
      line-height: 44rpx;
      margin-top: 76rpx;
      span {
        font-size: 52px;
      }
    }
    .text4 {
      margin-top: 46rpx;
      color: rgb(255 218 218);
      line-height: 44rpx;
      span {
        height: 44rpx;
        min-width: 114rpx;
        text-align: center;
        border-radius: 200rpx;
        background-color: rgba($color: #fff, $alpha: 0.15);
        display: inline-block;
      }
    }
  }

  .content {
    background-color: #fff;
    margin: 46rpx 26rpx 0;
    border-radius: 32rpx;
    padding: 28rpx 26rpx 28rpx;
    height: calc(100vh - 500rpx);
  }
}
</style>
