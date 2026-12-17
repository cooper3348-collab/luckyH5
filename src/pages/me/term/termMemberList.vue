<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { useUser } from '@/store';
import { getUserTeam } from '@/api/user';
import viewHead from '@/pages/view/head.vue';
import { t } from '@/i18n';

const mUser = useUser();

const typeList = [
  {
    name: t('全部'),
    value: -1,
    index: '0'
  },
  {
    name: t('代理'),
    value: 1,
    index: '1'
  },
  {
    name: t('会员'),
    value: 0,
    index: '2'
  }
];
const formatPercentage = (value: any) => {
  // 获取第二个字符
  let a = value.slice(0, 1),
    b = value.slice(2, value.length);
  if ((a + b).length <= 3) {
    return parseFloat(a + b) + '%';
  } else {
    let c = (a + b).slice(0, 3),
      d = (a + b).slice(3, (a + b).length);
    return parseFloat(c + '.' + d) + '%';
  }
};

const Level = ref('0');
const list: any = ref([]);
//上一级参数
const lastQuerylist: any = ref([]);
// 当前参数
const query = reactive<{
  Account: string;
  Currency: string;
  AgentFlag: number;
  Uid: number;
  Page: {
    Idx: number;
    Size: number;
  };
}>({
  Account: mUser.user.Account,
  Currency: mUser.user.Currency || 'CYN',
  AgentFlag: -1,
  Uid: mUser.user.Id,
  Page: { Idx: 1, Size: 20 }
});
const loading = ref(false);
const finished = ref(false);
let num = 0;
async function getData(pId = 1) {
  if (loading.value) {
    return;
  }
  loading.value = true;
  query.Page.Idx = pId;
  try {
    const res = await getUserTeam(query);
    if (res?.status?.Code == 'ES_1000') {
      num = 0;
      list.total = res?.data?.Total || 0;
      list.TotalAmount = res?.data?.TotalAmount || 0;
      const rows = res?.data?.Rows || [];
      if (pId == 1) {
        list.value = rows;
      } else {
        list.value.push(...rows);
      }
      loading.value = false;
      if (list.value.length == list.total) {
        finished.value = true;
      }
    }
  } catch (error) {
    loading.value = false;
    num++;
    if (num > 3) {
      finished.value = true;
    }
  }
}
function onLoad() {
  loading.value = false;
  query.Currency = mUser.user.Currency;
  getData(query.Page.Idx + 1);
}

function reLoad() {
  finished.value = false;
  loading.value = false;
  list.value = [];
  getData(1);
}
// 切換获取列表数据
const changeTab = (x: any) => {
  const item = typeList.find((item) => item.name == x.title);
  query.AgentFlag = item.value;
  query.Account = mUser.user.Account;
  query.Uid = mUser.user.Id;
  reLoad();
};

const handleTeam = (item: any, type: number) => {
  if (type == 0) {
    let lastQuery = lastQuerylist.value.pop();
    query.Account = lastQuery.Account;
    query.Uid = lastQuery.Id ? lastQuery.Id : lastQuery.Uid;
    getData(1);
  } else {
    //直接获取item返回来的数据，请求子节点的数据
    if (item.SubNum > 0) {
      lastQuerylist.value.push(JSON.parse(JSON.stringify(query)));
      query.Account = item.Account;
      query.Uid = item.Id;
      getData(1);
    }
  }
};

onMounted(() => {
  reLoad();
});
const goBack = () => {
  //强制关闭本页
  uni.navigateBack();
};
</script>

<template>
  <umy-theme class="text-[#000]">
    <view-head>
      <view class="pr-[10rpx]" @tap="goBack">
        <uni-icons type="arrow-left" color="var(--theme-color) !important" size="40rpx" />
      </view>
    </view-head>
    <div class="h-[94rpx] f-row f-cc bg-[#eee]">{{ $t('团队成员') }}</div>
    <nut-tabs v-model="Level" @change="changeTab" class="typeTabs">
      <nut-tab-pane v-for="item in typeList" :key="item.value" :title="item.name" :pane-key="item.index" />
    </nut-tabs>

    <div class="flex justify-between">
      <div class="pl-[20rpx] fz-14 mt-[30rpx] mb-[0rpx]">{{ $t('会员层级') }}：{{ query.Account }}</div>
      <div class="pr-[20rpx] fz-14 mt-[30rpx] mb-[0rpx]" @tap="handleTeam({}, 0)" v-if="lastQuerylist.length > 0">{{ $t('返回上级') }}</div>
    </div>
    <scroll-view class="w-[100%] h-[cal(var(--layout-nonav-view-h)-94rpx)]" scroll-y @scrolltolower="onLoad">
      <div class="TMList pt-[30rpx] pl-[20rpx] pr-[20rpx]" v-if="list?.length > 0">
        <div v-for="(item, index) in list" :key="item.id" class="h-[200rpx] p-[24rpx_20rpx] mb-[20rpx] bg-[#ffffff] rounded-[16rpx]">
          <!-- 双列布局容器 -->
          <div class="h-[40rpx] flex justify-between mb-[16rpx]">
            <div class="w-[320rpx] flex justify-start">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('用户名') }}</div>
              <div class="fz-14 text-[#333333]">{{ item.Account }}</div>
            </div>
            <div class="min-w-[186rpx] flex justify-start">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('余额') }}</div>
              <div class="fz-14 text-[#333333]">{{ item.Balance }}</div>
            </div>
          </div>

          <div class="h-[40rpx] flex justify-between mb-[16rpx]">
            <div class="w-[190rpx] flex justify-start">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('类型') }}</div>
              <div class="fz-14 text-[#333333]">{{ item.IsAgent ? $t('代理') : $t('会员') }}</div>
            </div>
            <div class="w-[190rpx] flex justify-start" @tap="handleTeam(item, 1)">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('下级人数') }}</div>
              <div class="fz-14 text-[#333333]">{{ item.SubNum }}</div>
            </div>
            <div class="w-[184rpx] flex justify-start">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('返点') }}</div>
              <div class="fz-14 text-[#333333]">{{ formatPercentage(item.Rebate) }}</div>
            </div>
          </div>

          <div class="h-[40rpx] flex justify-between mb-[16rpx]">
            <div class="min-w-[420rpx] flex justify-start">
              <div class="fz-14 text-[#999999] mr-[20rpx]">{{ $t('注册时间') }}</div>
              <div class="fz-14 text-[#333333]">{{ item.CreatedAt }}</div>
            </div>
            <div class="w-[186rpx] flex">
              <div class="fz-14" :class="[item.IsOnline ? 'text-[#3fb52c]' : 'text-[#666666]']">
                {{ item.IsOnline ? $t('在线') : $t('离线') }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <uni-load-more
        v-show="loading"
        status="loading"
        :contentText="{
          contentdown: $t('点击更多'),
          contentrefresh: $t('正在加载...'),
          contentnomore: $t('没有更多了')
        }"
      />
    </scroll-view>
  </umy-theme>
</template>

<style lang="scss" scoped>
:deep(.nut-tabs__list) {
  background: var(--theme-n-color-3, #ffffff);
}
:deep(.nut-tabs__content) {
  display: none !important;
}
</style>
