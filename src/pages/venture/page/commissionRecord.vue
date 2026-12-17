<template>
  <view class="f-col bg-[white] h-[100%] pb-[var(--umy-nav-bottom)]">
    <view class="f-row h-[88rpx] w-[100%] j-auto px-[40rpx]">
      <view class="f-col f-cc h-[100%] fz-14 p-r text-[#9ca3bf]" @tap.stop="tabVal = tab.id" v-for="tab in pages"
        :key="tab.id">
        <span :class="{ 'text-[var(--theme-color)]': tab.id == tabVal }">{{ $t(tab.text) }}</span>
        <view class="h-[8rpx] w-[100rpx] rounded-[4px] p-a bottom-[-10rpx]"
          :class="{ 'bg-[var(--theme-color)]': tab.id == tabVal }"></view>
      </view>
    </view>
    <template v-if="tabVal == 1">
      <view class="f-row f-a-c j-s-e mt-[20rpx] mb-[20rpx]">
        <umy-date v-model="dateTime" class="w-[100%]" sel="0" />
      </view>
      <view class="f-row f-a-c j-s-e px-[26rpx] mb-[26rpx]" style="--theme-n-color-3: #eff0f7">
        <uni-data-select v-model="queryTypeValue" @change="changeType" :localdata="queryType"></uni-data-select>
        <view class="w-[10rpx]"></view>
      </view>
      <view class="f-row f-a-c j-s-e px-[26rpx] mb-[26rpx]" style="--theme-n-color-3: #eff0f7">
        <uni-data-select :placeholder="$t('游戏平台')" v-model="pages[0].data.ClassCode" @change="changePlat"
          :localdata="typeList.map(({ ClassCode, PlatformName }) => ({ text: PlatformName, value: ClassCode }))"></uni-data-select>
        <view class="w-[10rpx]"></view>
        <uni-data-select v-model="pages[0].data.GameCode" :placeholder="$t('游戏分类')"
          :localdata="gameList.map(({ ClassCode, ClassName }) => ({ text: ClassName, value: ClassCode }))"></uni-data-select>
      </view>
      <view class="f-row f-a-c j-s-e px-[26rpx] mb-[26rpx]" style="--theme-n-color-3: #eff0f7">
        <uni-easyinput v-model="pages[0].data.SubUid" type="number" class="!h-[78rpx]" :placeholder="t('请输入下级UID')" />
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" custom-color="#ebedf5" class="!h-[78rpx]" @tap="refresh">
          <span class="text-[#000]">
            {{ $t('重置') }}
          </span>
        </nut-button>
        <view class="w-[10rpx]"></view>
        <nut-button type="primary" class="!h-[78rpx]" custom-color="var(--theme-color)"
          @tap.stop="getTab(pages[0].data.Page.Idx)">{{ $t('查询') }}</nut-button>
      </view>
      <view class="w-[100%] bg-[var(--theme-n-color-2)]  f-col"
        :class="pages[0].total > 20 ? 'h-[calc(100%-322rpx)]' : 'h-[calc(100%-234rpx)]'">
        <view class="h-[calc(100%-88rpx)] overflow-y-auto">
          <view class="f-row mx-[26rpx] f-a-c my-[20rpx]">
            <view class="text-[#7c859c] fz-13 ">{{ t('提成收益:') }}</view>
            <view class="text-[red] fz-13 ">{{ pages[0].total }}</view>
          </view>
          <view v-for="item in pages[0].lists" :key="item.Id"
            class="f-col   bg-[white] mx-[26rpx] rounded-[32rpx] my-[20rpx]">
            <view class="f-row  pt-[34rpx] pb-[23rpx] j-s-e f-a-c">
              <view class="text-[#000000] ml-[26rpx] font-[700] fz-16">{{ item.Date }}</view>
              <view class="f-row f-a-c mr-[26rpx]">
                <view class="text-[#7c859c] fz-12 ">{{ t('收入:') }}</view>
                <view class="text-[red] fz-12 ">{{ item.Total }}</view>
              </view>
            </view>
            <view class="f-row j-s-e  pl-[26rpx] pr-[26rpx]  py-[28rpx]  border-t-1 border-[#e1e1e1]"
              v-for="data in item.List">
              <view class="f-col">
                <view class="text-[#545454] fz-13">{{ data.Uid }}</view>
                <view class="text-[#545454] fz-13 mt-[4rpx]">{{ data.Date }}</view>
              </view>
              <view class="f-col f-cc">
                <view class="text-[red] fz-13">{{ data.Amount }}</view>
                <view class="text-[#545454] fz-13  mt-[4rpx]">{{ data.BetAmount }}</view>
              </view>
            </view>
            <view class="h-[1rpx] ml-[35rpx] mr-[42rpx] bg-[#e1e1e1]" />
          </view>
          <!--          <nut-table bordered :columns="pages[0].columns"  :data="pages[0].lists">-->
          <!--            <template #nodata>-->
          <!--              <view class="pt-[40rpx]">-->
          <!--                <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />-->
          <!--              </view>-->
          <!--            </template>-->
          <!--          </nut-table>-->
        </view>
        <view class="w-[100%] f-row f-cc  shrink-0  bg-[var(--theme-n-color-2)]" v-if="pages[0].total > 20">
          <nut-pagination v-model="pages[0].data.Page.Idx" :total-items="pages[0].total" :show-page-size="4"
            :items-per-page="pages[0].data.Page.Size" @change="
              (page) => {
                getTab(pages[0].data.Page.Idx);
              }
            " force-ellipses />
        </view>
      </view>
    </template>
    <template v-else>
      <view class="w-[100%] bg-[var(--theme-n-color-2)] flex-1 mt-[26rpx]">
        <nut-table bordered :columns="themedColumns1" custom-class="min-h-[300rpx]" :data="pages[1].lists">
          <template #nodata>
            <view class="pt-[40rpx]">
              <umy-img src="src/static/venture/nodata.png" class="h-[200rpx]" />
            </view>
          </template>
        </nut-table>
      </view>
      <view class="w-[100%] f-row f-cc shrink-0 bg-[var(--theme-n-color-2)]" v-if="pages[1].total > 20">
        <nut-pagination v-model="pages[1].data.Page.Idx" :total-items="pages[1].total" :show-page-size="4"
          :items-per-page="pages[1].data.Page.Size" @change="
            (page) => {
              getTab();
            }
          " force-ellipses />
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { coopRebateUserOrderPage, coopBetRebateList, coopBrokerageOrderPage, platClass, type ICoopRebatePromoCfg } from '@/api/coop';
import { t } from '@/i18n';
import { useDict, useUser } from '@/store';
import { formatDateTime, shortcuts } from '@/utils/time';
import { onShow } from '@dcloudio/uni-app';
import { h, inject } from 'vue';
import { watch } from 'vue';
import { reactive, ref } from 'vue';
import { formatWinFail } from "@/directive/numfmt";
import { computed } from 'vue';
import { useTheme } from '@/store/data/theme';
const promoCfg = inject<Ref<ICoopRebatePromoCfg>>('promoCfg');
const mUser = useUser();
const mDict = useDict();
mDict.apiDict('9bdur');
mDict.apiDict('9x024');
const queryTypeValue = ref(promoCfg?.value?.InfiniteMode === 1 ? '0' : '1')
const queryType = ref([{
  value: '0',
  text: t('级差提成')
}, {
  value: '1',
  text: t('合营提成')
}] as any[])
const pages = reactive([
  {
    id: 1,
    api: queryTypeValue.value == '0' ? coopRebateUserOrderPage : coopBetRebateList,
    columns: [
      {
        title: t('游戏平台'),
        align: 'center',
        key: 'PlatformName',
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx '
        // render(record){
        //   return h('span',mDict.getName('9x024',record.))
        // }
      },
      {
        align: 'center',
        title: t('游戏分类'),
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        key: 'ClassName'
      },
      {
        align: 'center',
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        title: t('提成金额'),
        key: 'Amount'
      },
      {
        align: 'center',
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        title: t('派发时间'),
        key: 'RewardAt'
      }
    ],
    data: <
      {
        Currency: string; // 币种
        StartAt?: string; // 开始时间
        EndAt?: string; // 结束时间
        GameCode?: string; // 9bdur
        Typ?: string; // 9x024,
        SubUid?: number;
        Page: { Idx: number; Size: number };
      }
      >{
        Currency: mUser.user.Currency,
        Page: { Idx: 1, Size: 20 }
      },
    text: '<t=下级流水提成',
    lists: [] as any[],
    total: 0
  },
  {
    id: 2,
    api: coopBrokerageOrderPage,
    columns: [
      {
        align: 'center',
        title: t('编码'),
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        key: 'OrderNo'
      },
      {
        align: 'center',
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        title: t('提成金额'),
        key: 'RewardAmount',
        render: (record: any) => {
          return h('span', { class: record.RewardAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.RewardAmount));
        }
      },
      {
        align: 'center',
        stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
        stylehead: 'font-size:24rpx;font-weight:bolder;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
        title: t('派发时间'),
        key: 'RewardAt'
      }
    ],
    data: <
      {
        Currency: string; // 币
        Page: { Idx: number; Size: number };
      }
      >{
        Currency: mUser.user.Currency,
        Page: { Idx: 1, Size: 20 }
      },
    text: '<t=代理提成',
    lists: [] as any[],
    total: 0
  }
] as any[]);
const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));
const themedColumns1 = computed(() => pages[1].columns.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c))
const dateTime = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());
const tabVal = ref(1);
const typeList = ref([] as any[])
const gameList = ref([] as any[])
function refresh() {
  delete pages[0].data.Typ;
  delete pages[0].data.SubUid;
  delete pages[0].data.GameCode;
  queryTypeValue.value = promoCfg?.value?.InfiniteMode === 1 ? '0' : '1'
  getTab(1)
}
function changePlat(value: any) {
  gameList.value = []
  pages[0].data.GameCode = ""
  typeList.value.map((x) => {
    if (x.ClassCode == value) {
      console.log(x)
      if (x.ClassCode == 'SELF_LOTTERY') {
        gameList.value = [
          {
            ClassCode: '',
            ClassName: t('全部'),
          },
          ...x.Class
            .slice() // 避免修改原数组
            .sort((a, b) => {
              const aLUK = a.ClassCode.startsWith('LUK') ? 0 : 1
              const bLUK = b.ClassCode.startsWith('LUK') ? 0 : 1
              return aLUK - bLUK
            })
        ]
      } else {
        gameList.value = [
          {
            ClassCode: '',
            ClassName: t('全部'),
          },
          ...x.Class
        ]
      }

    }
  })
}
function changeType(value: any) {
  queryTypeValue.value = value
}
onShow(async () => {
  platClass().then((res) => {
    typeList.value = [...[{
      ClassCode: "",
      PlatformName: t('全部')
    }], ...(res.data.List || []).map((x) => {
      return {
        ClassCode: x.PlatformCode,
        PlatformName: x.PlatformName,
        Class: x.Class
      }
    })]
    if (pages[0].data.GameCode == undefined) {
      gameList.value = [...[{
        ClassCode: '',
        ClassName: t('全部'),
      }]]
    }
  })
});

async function getTab(Idx = 1) {
  if (!mUser.isLogin) return;
  let { api, data } = pages.find((x) => x.id == tabVal.value)!;
  if (api) {
    if (tabVal.value == 1) {
      data.EndAt = dateTime.value[1] ? formatDateTime(dateTime.value[1], true) : undefined;
      data.StartAt = dateTime.value[0] ? formatDateTime(dateTime.value[0]) : undefined;
      api = queryTypeValue.value == '0' ? coopRebateUserOrderPage : coopBetRebateList
      const uid = parseInt(String(data.SubUid ?? ''), 10);
      if (Number.isNaN(uid)) delete data.SubUid;
      else data.SubUid = uid;
    }
    data.Currency = mUser.user.Currency;
    if (Idx !== data.Page.Idx) {
      data.Page.Idx = Idx;
    }
    console.log(api);
    const {
      status,
      data: { List, Count, Total, Rows }
    } = await api(data as any);
    if (status.Code == 'ES_1000') {
      if (tabVal.value == 1) {
        pages.find((x) => x.id == tabVal.value)!.lists = List || [];
        pages.find((x) => x.id == tabVal.value)!.total = Total || 0;
        console.log(data)
      } else {
        pages.find((x) => x.id == tabVal.value)!.lists = Rows || [];
        pages.find((x) => x.id == tabVal.value)!.total = Total || 0;

      }
    }
  }
}


// coopActivityUserInvitationRcdPage
// coopBrokerageOrderPage
onShow(() => getTab(1));
watch(
  () => tabVal.value,
  () => getTab(1)
);
</script>

<style lang="scss" scoped>
:deep(.nut-table__nodata) {
  height: auto !important;
}

:deep(.nut-popup) {
  --nut-white: #fff !important;
}
</style>
