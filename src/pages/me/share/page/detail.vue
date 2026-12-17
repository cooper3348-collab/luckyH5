<template>
  <view class="f-col f-a-c h-[100%]">
    <view class="f-row j-s-e fz-15 f-a-c px-[26rpx]  py-[20rpx] w-[100%] bg-[white] border-t-1 border-[#f2f2f2] "
      @tap.stop="showDetail = !showDetail, showList = false">
      <view class="f-row f-a-c text-[#404565] fz-14">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('下级概览') }}
      </view>
      <view class="f-row f-cc ">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showDetail" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <view class="f-col w-[100%] fz-12 text-[#3f4451]  pt-[40rpx]  px-[26rpx] bg-[white]" v-if="showDetail">
      <view class="f-row">
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('下级会员统计') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.Cnt }}</view>
        </view>
        <view class="w-[2rpx] bg-[#dfe3ef] h-[84rpx]" />
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('本月新增') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.MonthRegisterCnt }}</view>
        </view>
        <view class="w-[2rpx] bg-[#dfe3ef] h-[84rpx]" />
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('本月活跃用户') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.MonthActiveCnt }}</view>
        </view>
      </view>
      <view class="bg-[#dfe3ef] w-full h-[2rpx] my-[33rpx]" />
      <view class="f-row">
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('本月有效会员') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.MonthAddValidCnt }}</view>
        </view>
        <view class="w-[2rpx] bg-[#dfe3ef] h-[84rpx]" />
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('今日新增') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.TodayRegisterCnt }}</view>
        </view>
        <view class="w-[2rpx] bg-[#dfe3ef] h-[84rpx]" />
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('今日活跃') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.TodayActiveCnt }}</view>
        </view>
      </view>
      <view class="bg-[#dfe3ef] w-full h-[2rpx] my-[33rpx]" />
      <view class="f-row">
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('本月存款(元)') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.MonthRchgAmount }}</view>
        </view>
        <view class="w-[2rpx] bg-[#dfe3ef] h-[84rpx]" />
        <view class="f-col flex-1 f-a-c f-j-c">
          <view class="fz-12 text-[#707ca2]">{{ $t('今日存款(元)') }}</view>
          <view class="fz-19 text-[#0d112f] mt-[20rpx]">{{ info.TodayRchgAmount }}</view>
        </view>
      </view>
    </view>

    <view class="f-row j-s-e fz-15 f-a-c px-[26rpx]  py-[20rpx] w-[100%] mt-[20rpx] bg-[white]"
      @tap.stop="showList = !showList, showDetail = false">
      <view class="f-row f-a-c text-[#404565] fz-14">
        <view class="f-row h-[42rpx] w-[8rpx] mr-[10rpx] rounded-[10rpx] bg-[var(--theme-color)]"></view>
        {{ $t('数据列表') }}
      </view>
      <view class="f-row f-cc ">
        <nut-icon name="triangle-down" size="32rpx" v-if="!showList" />
        <nut-icon name="triangle-up" size="32rpx" v-else />
      </view>
    </view>
    <view class="f-col w-[100%] bg-[white] flex-1" v-if="showList">
      <view class="f-row mt-[51rpx] fz-16 f-a-c f-j-c">
        <view class="f-j-c f-col f-a-c" :class="!showFriend ? 'text-[#9231f5]' : 'text-[#353638]'"
          @tap.stop="showFriend = false; getOrder(1)">
          {{ $t('礼金记录') }}
          <view class="h-[5rpx] bg-[#9231f5] w-[71rpx] mt-[26rpx]" :class="showFriend ? 'opacity-0' : ''" />
        </view>
        <view class="f-j-c f-col f-a-c ml-[92rpx]" :class="showFriend ? 'text-[#9231f5]' : 'text-[#353638]'"
          @tap.stop="showFriend = true; getOrder(1)">
          {{ $t('好友明细') }}
          <view class="h-[5rpx] bg-[#9231f5] w-[71rpx] mt-[26rpx]" :class="!showFriend ? 'opacity-0' : ''" />
        </view>
      </view>
      <view class="f-row f-a-c j-s-e mt-[18rpx] pr-[6rpx]">
        <umy-date v-model="dateTime" class="w-[100%]" @show="showDate" />
      </view>

      <view class="f-row f-a-c px-[24rpx] mt-[20rpx]" v-if="showFriend">
        <view class="text-[#353638] fz-14 mr-[33rpx]">{{ $t('会员UID') }}</view>
        <uni-easyinput v-model="uidVip" type="number" class="!h-[78rpx]" :placeholder="t('请输入会员UID')"
          placeholderStyle="color: #35363887 !important" :styles="styles">
          <template #right>
            <view class="fz-12 text-[#9231f5] mr-[27rpx]" @tap.stop="showUserList = true">{{ $t('选择会员') }}</view>
          </template>
        </uni-easyinput>
      </view>
      <view class="f-row ml-[auto] pr-[27rpx] mt-[27rpx] mb-[30rpx]">
        <nut-button type="primary" custom-color="#ebedf5" custom-class="!px-[50rpx] !h-[78rpx]" @tap="
          () => {
            (dateTime = []), getOrder(1);
          }
        ">
          <span class="text-[#000]">
            {{ $t('重置') }}
          </span>
        </nut-button>
        <view class="w-[15rpx]"></view>
        <nut-button type="primary" custom-class="!px-[50rpx] !h-[78rpx]" custom-color="var(--theme-color)"
          @tap="getOrder(1)">{{ $t('查询') }}</nut-button>
      </view>
      <view class="w-[100%] flex-1 bg-[var(--theme-n-color-2)]">
        <nut-table bordered :columns="showFriend ? state.columns : state.columns1" custom-class="min-h-[340rpx]"
          :data="state.data">
          <template #nodata>
            <view class="pt-[240rpx]">
              <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
            </view>
          </template>
        </nut-table>
      </view>
      <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
        <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
          @change="
            (page) => {
              getOrder();
            }
          " force-ellipses />
      </view>
    </view>
    <nut-popup v-model:visible="showUserList" safe-area-inset-bottom position="top" :z-index="4000"
      @close="showUserList = false" pop-class="w-full h-[100vh] !p-[0] !pt-[var(--umy-bar-top)] ">
      <view class="f-col  h-full f-a-c  bg-[white]">

        <Head :title="t('好友列表')" @left-click="showUserList = false">
          <template #left>
            <view class="w-[90rpx] h-[90rpx] f-row f-cc">
              <nut-icon name="left" @tap="showUserList = false"></nut-icon>
            </view>
          </template>
        </Head>
        <scroll-view scroll-y class=" border-t-1 border-[#f2f2f2] w-full" @scrolltolower="loadMore">
          <view class="f-col">
            <view v-for="item in userList" class="fz-14 p-[20rpx] f-row j-s-e my-[10rpx] bg-[#e6e6e6] f-a-c"
              @tap.stop="showUserList = false; uidVip = item.Account">
              <view> {{ item.NickName || item.Account }}</view>
              <uni-icons type="right" />
            </view>
            <!-- 加载中 -->
            <view v-if="loading" class="text-center text-gray-400 py-[20rpx]">
              {{ t('加载中...') }}
            </view>

            <!-- 没有更多 -->
            <view v-else-if="noMore" class="text-center text-gray-400 py-[20rpx]">
              {{ t('没有更多数据了') }}
            </view>
          </view>
        </scroll-view>

      </view>
    </nut-popup>
  </view>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from "vue";
import { useUser } from "@/store";
import { t } from "@/i18n";
import { formatDateTime } from "@/utils/time";
import { invitePlanInfo, inviteSubUser, inviteSubUserPage, inviteUserReward } from "@/api/user";
import Head from "@/pages/me/share/component/head.vue";
const dateTime = ref([]);
const showDetail = ref(true)
const showList = ref(false)
const showFriend = ref(false)
const info = ref({} as any)
const showUserList = ref(false)
const uidVip = ref('')
const userList = ref([])
const emits = defineEmits(['show', 'showList']);
const styles = {
  backgroundColor: '#F6F7FA !important'
}
const data = reactive<{
  UserAccount?: string; // 下级账号
  StartTime?: string; // 开始时间
  EndTime?: string; // 结束时间
  Page: { Idx: number; Size: number };
  UserPage: { Idx: number; Size: number };
}>({
  Page: { Idx: 1, Size: 20 },
  UserPage: { Idx: 1, Size: 20 }
});
const getData = () => {
  invitePlanInfo().then(res => {
    console.log(res)
    info.value = res
  })
  getOrder()
  getUserList()
}
function getOrder(Idx = 1) {
  if (data.Page.Idx != Idx) {
    data.Page.Idx = Idx;
  }
  if (Idx == 1) {
    state.data = []
  }
  data.EndTime = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
  data.StartTime = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
  if (showFriend.value) {
    data.UserAccount = uidVip.value;
  } else {
    data.UserAccount = undefined;
  }
  uni.showLoading();
  const fun = showFriend.value ? inviteSubUser : inviteUserReward
  fun(data)
    .then((X) => {
      state.data = X.Rows || [];
      state.total = X.Total || 0;
    })
    .finally(() => {
      uni.hideLoading();
    });
}
function getUserList() {
  if (data.UserPage == 1) {
    userList.value = []
  }
  inviteSubUserPage(data.UserPage).then((res) => {
    if ((res.Rows || []).length > 0) {
      userList.value.push(...(res.Rows || []))
      page.value++
    } else {
      noMore.value = true
    }

    loading.value = false
  })
}
const loading = ref(false)
const noMore = ref(false)

const loadMore = async () => {
  if (loading.value || noMore.value) return
  loading.value = true
  data.UserPage++
  getUserList()
}
const showDate = (e) => {
  emits('show', e)
}
watch(() => showUserList.value, () => {
  emits('showList', showUserList.value)
})
onMounted(() => {
  getData()
});

const state = reactive({
  columns: [
    {
      title: t('会员UID'),
      align: 'center',
      key: 'Uid',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;'
      //   stylecolumn: 'font-size:10px;color:blue;'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;',
      title: t('首充'),
      key: 'FirstRcghAmount'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;',
      title: t('存款'),
      key: 'RcghAmount'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;',
      title: t('投注'),
      key: 'BetAmount',
    }
  ],
  columns1: [
    {
      title: t('日期'),
      align: 'center',
      key: 'DateStr',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;'
      //   stylecolumn: 'font-size:10px;color:blue;'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;',
      title: t('礼金'),
      key: 'Amount'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left:unset;border-right:unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;border-left:unset;border-right:unset;background:#6d728d;color:white;',
      title: t('备注'),
      key: 'SelectTypeName',
    }
  ],
  data: [],
  total: 0,
  currentPage: 1,
  data1: []
});


</script>

<style lang="scss" scoped>
.btn {
  background-image: linear-gradient(to top, #8f2cf5, #8f2cf5);
}
.orange .btn {
  background-image: linear-gradient(to top, #f26d25, #f94b22);
}
.orange .text-\[\#9231f5\] {
  color: #fc5800 !important;
}
.orange .bg-\[\#9231f5\] {
  background-color: #fc5800 !important;
}
</style>
