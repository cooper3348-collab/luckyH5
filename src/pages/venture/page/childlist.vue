<template>
  <view class="f-col pb-[var(--umy-nav-bottom)]">
    <view class="f-row f-a-c j-s-e mt-[20rpx] ">
      <umy-date v-model="dateTime2" class="w-[100%]" sel="0" />
    </view>
    <view class="f-row f-a-c j-s-e px-[26rpx] my-[20rpx] w-[100%]" style="--theme-n-color-3: #eff0f7"
      v-if="props.Sub == 0">
      <!-- <uni-easyinput v-model="dataUser2" type="text" placeholder="游戏分析" /> -->
      <view class="flex-1">
        <view @click="demo1.visible = true"
          class="f-row fz-12 j-s-e f-a-c !h-[78rpx] leading-[1] text-[var(--theme-txt-color-2)] border-[2rpx] border-[var(--theme-n-color-5)] bg-[var(--theme-n-color-3)] px-[24rpx] rounded-[8rpx]">
          <span>
            {{ demo1.names || $t('游戏分类') }}
          </span>
          <view v-if="demo1.names" class="f-row f-cc w-[24rpx] h-[24rpx] bg-[var(--theme-txt-color-2)] rounded-[40rpx]">
            <nut-icon name="close" size="12rpx" custom-color="#fff"
              @click.stop="(demo1.names = ''), (demo1.value = [])" />
          </view>
          <nut-icon name="rect-down" size="24rpx" custom-color="var(--theme-txt-color-2)" v-else />
        </view>
      </view>
      <view class="w-[24rpx]"></view>
      <view class="flex-1">
        <uni-data-select v-model="addItem.Typ" :clear="false" class="!h-[78rpx]" :localdata="[
          { value: 0, text: $t('归属-全部') },
          { value: 1, text: $t('归属-直属') },
          { value: 2, text: $t('归属-团队') }
        ]"></uni-data-select>
      </view>
    </view>
    <view class="f-row f-a-c j-s-e mb-[20rpx] w-[100%] px-[26rpx]" style="--theme-n-color-3: #eff0f7"
      v-if="props.Sub == 0">
      <!-- <uni-easyinput v-model="dataUser2" type="text" class="w-[100%]" @click="popSel.visible = true" :placeholder="$t('请输入会员账号')" /> -->
      <!-- <view class="w-[100%] px-[24rpx] rounded-"></view> -->
      <view @tap.stop="() => { getPopList(), (popSelVisible = true) }"
        class="f-row fz-12 j-s-e w-[100%] f-a-c !h-[78rpx] leading-[1] text-[var(--theme-txt-color-2)] border-[2rpx] border-[var(--theme-n-color-5)] bg-[var(--theme-n-color-3)] px-[24rpx] rounded-[8rpx]">
        <span>
          {{ addItem.UidAs?.length ? $t('当前选中下级数{len}', { len: addItem.UidAs?.length }) : $t('选择下级UID') }}
        </span>
        <view v-if="addItem.UidAs?.length"
          class="f-row f-cc w-[24rpx] h-[24rpx] bg-[var(--theme-txt-color-2)] rounded-[40rpx]">
          <nut-icon name="close" size="12rpx" custom-color="#fff" @click.stop="addItem.UidAs = []" />
        </view>
        <nut-icon name="rect-down" size="24rpx" custom-color="var(--theme-txt-color-2)" v-else />
      </view>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="#ebedf5"
        @tap="(demo1.names = ''), (addItem.Typ = 0), (dateTime2 = []), (demo1.value = []), getList()"
        class="!h-[78rpx]">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="var(--theme-color)" @tap="getList" class="!h-[78rpx]">{{ $t('查询')
      }}</nut-button>
    </view>
    <view class="f-row f-a-c j-s-e px-[24rpx] my-[20rpx] w-[100%]" style="--theme-n-color-3: #eff0f7"
      v-if="props.Sub != 0">
      <!-- <uni-easyinput v-model="dataUser2" type="text" placeholder="游戏分析" /> -->
      <view class="flex-1">
        <view @click="clickTime"
          class="f-row fz-12 j-s-e f-a-c !h-[78rpx] leading-[1] text-[var(--theme-txt-color-2)] border-[2rpx] border-[var(--theme-n-color-5)] bg-[var(--theme-n-color-3)] px-[24rpx] rounded-[8rpx]">
          <span>
            {{ demo1.names || $t('游戏分类') }}
          </span>
          <view v-if="demo1.names" class="f-row f-cc w-[24rpx] h-[24rpx] bg-[var(--theme-txt-color-2)] rounded-[40rpx]">
            <nut-icon name="close" size="12rpx" custom-color="#fff"
              @click.stop="(demo1.names = ''), (demo1.value = [])" />
          </view>
          <nut-icon name="rect-down" size="24rpx" custom-color="var(--theme-txt-color-2)" v-else />
        </view>
      </view>
      <view class="w-[24rpx]"></view>
      <nut-button type="primary" custom-color="#ebedf5"
        @tap="(demo1.names = ''), (addItem.Typ = 0), (dateTime2 = []), (demo1.value = []), getList()"
        class="!h-[78rpx]">
        <span class="text-[#000]">
          {{ $t('重置') }}
        </span>
      </nut-button>
      <view class="w-[10rpx]"></view>
      <nut-button type="primary" custom-color="var(--theme-color)" @tap="getList" class="!h-[78rpx]">{{ $t('查询')
      }}</nut-button>
    </view>

    <view class="w-[100%] flex-1 bg overflow-y-auto">
      <scroll-view scroll-x style="width: 100%; overscroll-behavior-x: none;" :show-scrollbar="false"
        @touchstart="onTouchStart" @touchmove="onTouchMove" @scroll="onScrollUpdate">
        <view style="display: inline-flex;" v-if="state.data.length > 0">
          <view class="sticky-left w-[202rpx] overflow-x-hidden">
            <nut-table bordered :striped="true" :columns="scrollColumns1" :data="state.data">
              <template #nodata></template>
            </nut-table>
          </view>
          <nut-table bordered :striped="true" :columns="scrollColumns" :data="state.data"
            custom-class="nut-table-body ml-[-202rpx]">
            <template #nodata>
              <view class="pt-[40rpx]">
                <umy-img src="src\static\venture\nodata.png" class="h-[200rpx]" />
              </view>
            </template>
          </nut-table>
        </view>
        <nut-table v-else bordered :striped="true" :columns="nowColumns" :data="state.data"
          custom-class="nut-table-body">
          <template #nodata>
            <view class="pt-[40rpx]">
              <umy-img src="src\static\venture\nodata.png" class="h-[200rpx]" />
            </view>
          </template>
        </nut-table>
      </scroll-view>
    </view>
    <view class="w-[100%] f-row f-cc" v-if="state.total > 20">
      <nut-pagination v-model="state.currentPage" :total-items="state.total" :show-page-size="4" :items-per-page="20"
        @change="
          (page) => {
            demo1.page = page;
            getList();
          }
        " force-ellipses />
    </view>
    <umy-game_type :show="demo1.visible" :lottery="true" @close="demo1.visible = false" @change="events.change" />
    <!--    <nut-cascader-->
    <!--        :title="t('游戏分类选择')"-->
    <!--        v-model:visible="demo1.visible"-->
    <!--        v-model="demo1.value"-->
    <!--        @change="events.change"-->
    <!--        @pathChange="events.pathChange"-->
    <!--        :options="demo1.options"-->
    <!--    ></nut-cascader>-->
    <nut-popup v-model:visible="popSelVisible" position="bottom" closeable z-index="1000">
      <view class="w-[100%] h-[85vh] pt-[10rpx] bg-[#F9F9FC]">
        <h4 class="text-center w-[100%] my-[20rpx]">{{ $t('选择下级UID') }}</h4>
        <view class="f-row f-a-c mt-[20rpx] px-[26rpx]  mb-[20rpx]">
          <view class="mr-[15rpx] text-[#3f4451] fz-14">{{ t('注册时间') }}</view>
          <umy-date v-model="popSel.CreatedAt" class="flex-1 !bg-[#F9F9FC] " sel="0" :show-quick="false" />
        </view>
        <view class="f-row f-a-c px-[26rpx] mb-[20rpx]">
          <view class="flex-2 mr-[18rpx]">
            <uni-data-select v-model="popSel.Typ" :clear="false" :localdata="[
              { value: 0, text: $t('归属-全部') },
              { value: 1, text: $t('归属-直属') },
              { value: 2, text: $t('归属-团队') }
            ]"></uni-data-select>
          </view>
          <view class="flex-3 mr-[18rpx]">
            <uni-easyinput v-model="popSel.UserAccount" type="number" :placeholder="t('会员UID')" />
          </view>
          <nut-button type="primary" custom-color="#ebedf5" class="!h-[78rpx]"
            @tap="(popSel.UserAccount = ''), (popSel.Typ = 0), (popSel.CreatedAt = []), getPopList()">
            <span class="text-[#000]">
              {{ $t('重置') }}
            </span>
          </nut-button>
          <view class="w-[10rpx]"></view>
          <nut-button type="primary" custom-color="var(--theme-color)" class="!h-[78rpx]" @tap="getPopList">{{ $t('查询')
          }}</nut-button>
        </view>
        <scroll-view scroll-y class="h-[52vh]">
          <nut-table bordered :columns="selcolumns" custom-class="min-h-[300rpx]" :data="dataSel">
            <template #nodata>
              <view class="pt-[40rpx]">
                <umy-img src="src\static\venture\nodata.png" class="h-[200rpx]" />
              </view>
            </template>
          </nut-table>
        </scroll-view>

        <view class="p-[24rpx]">
          <nut-button type="success" custom-color="var(--theme-color)" class="!h-[78rpx]" block
            @tap.stop="() => { ((addItem.UidAs = selVals.map((X) => X.Uid)), (selVals = []), (popSelVisible = false)) }">
            {{ $t('确认选中{len}', { len: selVals.length }) }}
          </nut-button>
        </view>
      </view>
    </nut-popup>
    <nut-calendar v-model:visible="showTimeType" type="range" start-date="2020-01-01" :default-value="popSel.CreatedAt"
      :to-date-animation="false" :show-sub-title="false" :end-date="formatDateTime(new Date()).slice(0, 10)"
      :title="$t('日期选择')" :start-text="$t('开始')" :end-text="$t('结束')" :confirm-text="$t('确认')"
      @choose="changeTime"></nut-calendar>
  </view>
</template>

<script setup lang="ts">
import { coopSelectUser } from '@/api/coop';
import { getOrderList } from '@/api/user';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { formatDateTime, shortcuts } from '@/utils/time';
import { h, onMounted, reactive, ref, computed, watch } from 'vue';
import { formatWinFail } from "@/directive/numfmt";
import { coopBet } from "@/api/venture";
import { useTheme } from "@/store/data/theme";
const emits = defineEmits(['show']);
const showTimeType = ref(false)
const scrollColumns = computed(() => nowColumns.value.slice(0, nowColumns.value.length))
const scrollColumns1 = computed(() => nowColumns.value.slice(0, nowColumns.value.length))
const theme = useTheme();
const headBg = computed(() => (theme.getTheme === 'orange' ? '#8D796B' : '#6d728d'));
// 防止 iOS 左边界橡皮筋回弹
const _scrollLeft = ref(0);
let _touchStartX = 0;
function onScrollUpdate(e: any) {
  _scrollLeft.value = e.detail?.scrollLeft ?? 0;
}
function onTouchStart(e: any) {
  _touchStartX = e.touches[0].clientX;
}
function onTouchMove(e: any) {
  const deltaX = e.touches[0].clientX - _touchStartX;
  if (_scrollLeft.value <= 0 && deltaX > 0) {
    e.preventDefault();
  }
}
interface Props {
  Sub?: number;
  isSub?: boolean;
  name?: string;
  value?: string[];
}
const props = withDefaults(defineProps<Props>(), {
  Sub: 0,
  isSub: false,
  name: "",
  value: [] as string[],
});
const mUser = useUser();
const order = () => ({
  StartTime: undefined,
  EndTime: undefined,
  Page: { Idx: 1, Size: 20 },
  Currency: mUser.user.Currency,
  State: 2
});

const tdorder = () => ({
  StartTime: undefined,
  EndTime: undefined,
  Page: { Idx: 1, Size: 20 },
  Currency: mUser.user.Currency,
  ClassCode: demo1.value[0],
  PlatformCode: demo1.value[1]
});
const lottery = reactive({
  StartAt: undefined,
  EndAt: undefined,
  Page: { Idx: 1, Size: 20 },
  LotteryCode: '',
  State: 2
});
const addItem = reactive({
  IsCoop: true, // 是否合营
  Typ: 0, // 0=全部；1=直属；2=团队
  UidAs: [] as string[] // 页面查询
});
const allItem = reactive({
  StartTime: undefined,
  EndTime: undefined,
  ClassCode: "",
  PlatformCode: "",
  GameCode: "",
  BelongType: 0,
  Page: { Idx: 1, Size: 20 },
  Currency: mUser.user.Currency,
  Uids: [] as string[] // 页面查询
});

const popSel = reactive({
  Uid: mUser.user.Id,
  UserAccount: '', // 会员账号
  Name: '', // 名称
  Typ: 0, // 0=全部；1=直属；2=团队
  CreatedAt: [] // 注册时间
});
const popSelVisible = ref(false)
function clickTime() {
  if (props.isSub) {
    emits('show', {})
  } else {
    demo1.visible = true
  }
}
const events = {
  change(value: any[]) {
    demo1.visible = false
    demo1.names = (value || []).map((r) => r.ShowName).join('-');
    if (value[1].Code == 'All') {
      demo1.value = [value[0].Code, ""]
    } else {
      demo1.value = (value || []).map((r) => r.Code);
    }
    console.log(value)
    demo1.page = 1
  },
  pathChange(...args: any) {
    console.log('pathChange', ...args);
  }
};
watch(() => props.name, () => {
  demo1.names = props.name
  demo1.value = props.value
})
function changeTime(e: any) {
  popSel.CreatedAt = [e[0][3], e[1][3]]
}
const statusList3 = [
  {
    name: '<t=未结算',
    value: 1
  },
  {
    name: '<t=输',
    value: 2
  },
  {
    name: '<t=赢',
    value: 3
  },
  {
    name: '<t=和',
    value: 4
  },
  {
    name: '<t=已取消',
    value: 5
  },
  {
    name: '<t=已取消',
    value: 6
  },
  {
    name: '<t=已取消',
    value: 7
  },
  {
    name: '<t=已取消',
    value: 8
  },
  {
    name: '<t=未结算',
    value: 9
  }
];
const nowColumns = computed(() => {
  const list = [
    {
      title: t('UID'),
      align: 'center',
      key: 'Uid',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx '
      //   stylecolumn: 'font-size:10px;color:blue;'
    },
    {
      align: 'center',
      title: t('归属'),
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      key: 'Typ',
      render: (record: any) => {
        return h('span', {}, record.Typ == 1 ? t('直属') : t('团队'));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;padding-left:65rpx;padding-right:65rpx;',
      title: t('订单号'),
      key: 'OrderNo',
      render: (record: any) => {
        return h('span', {
          class: 'two-line'
        }, record.OrderNo);
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('游戏分类'),
      key: 'game_class_name'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('游戏名称'),
      key: 'GameName'
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('投注金额'),
      key: 'BetAmount',
      render: (record: any) => {
        return h('span', { class: record.BetAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.BetAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('状态'),
      key: 'State',
      render: (record: any) => {
        if (record.status != undefined) {
          return h('span', {}, record.status);
        }
        let name = ''
        statusList3.map((item) => {
          if (item.value == record.State) {
            name = t(item.name)
          }
        })
        return h('span', {}, name);
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx ',
      title: t('输赢'),
      key: 'WinLoseAmount',
      render: (record: any) => {
        return h('span', { class: record.WinLoseAmount > 0 ? 'amount text-[red]' : 'amount text-[green]' }, formatWinFail(record.WinLoseAmount));
      }
    },
    {
      align: 'center',
      stylecolumn: 'font-size:24rpx;border-left: unset;border-right: unset;',
      stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx;padding-left:55rpx;padding-right:55rpx; ',
      title: t('投注时间'),
      key: 'CreatedAt'
    },
  ]
  const themed = list.map((c: any) => c.stylehead ? { ...c, stylehead: c.stylehead.replace('#6d728d', headBg.value) } : c)
  if (props.Sub == 0) {
    return themed
  } else {
    return themed.splice(2, themed.length)
  }
})
const state = reactive({
  data: [],
  total: 0,
  currentPage: 1
});

const demo1 = reactive({
  visible: false,
  value: [] as string[],
  names: '' as string,
  page: 1,
  options: [] as { value: string; text: string; children: { value?: string; text: string }[] }[]
});
const dateTime2 = ref(shortcuts(['day', 'yesterday', 'last7Days', 'last30Days'])[0].value());
onMounted(async () => {
  if (props.Sub != 0) {
    addItem.UidAs = []
    addItem.UidAs.push(props.Sub)
  }
  popSel.CreatedAt = [formatDateTime(new Date())?.slice(0, 10), formatDateTime(new Date())?.slice(0, 10)]
  demo1.value = ["All", "All"]
  demo1.names = t("全部-全部");
  getList();
});

function getList() {
  let data = {} as any;
  let api: Function = getOrderList;
  console.log(demo1)
  if (demo1.value[1] === 'FB_SPORT') {
    api = getOrderList;
    data = { ...addItem, ...order() };
  } else if (demo1.value[0] == 'LOTTERY') {
    api = coopBet;
    allItem.BelongType = addItem.Typ
    allItem.ClassCode = "SELF_LOTTERY"
    if (demo1.value[1] != 'UMY_LOTTERY') {
      if (demo1.value[1].includes('LUK') && demo1.value[1] != 'LUK28') {
        allItem.GameCode = demo1.value[1]
        allItem.PlatformCode = "LUK28"
      } else {
        allItem.PlatformCode = demo1.value[1]
        allItem.GameCode = ""
      }

    } else {
      allItem.PlatformCode = ""
      allItem.GameCode = ""
    }
    allItem.Uids = addItem.UidAs
    data = { ...allItem };
  } else {
    api = coopBet;
    allItem.BelongType = addItem.Typ
    if (demo1.value[0] != 'All') {
      allItem.ClassCode = demo1.value[0]
    } else {
      allItem.ClassCode = ""
    }
    allItem.GameCode = ""
    if (demo1.value[1] != 'All') {
      allItem.PlatformCode = demo1.value[1]
    } else {
      allItem.PlatformCode = ""
    }
    allItem.Uids = addItem.UidAs
    data = { ...allItem };

  }
  console.log(dateTime2)
  data.StartAt = dateTime2.value[0] ? formatDateTime(dateTime2.value[0]) : undefined;
  data.EndAt = dateTime2.value[1] ? formatDateTime(dateTime2.value[1], true) : undefined;
  data.StartTime = dateTime2.value[0] ? formatDateTime(dateTime2.value[0]) : undefined;
  data.EndTime = dateTime2.value[1] ? formatDateTime(dateTime2.value[1], true) : undefined;
  data.Page.Idx = demo1.page;
  api(data).then((x: any) => {
    if (x.status.Code == 'ES_1000') {
      state.data = (x.data.Rows || []).map((x) => {
        x.Typ = x.belong_type
        x.Uid = x.uid
        x.OrderNo = x.order_no
        x.GameName = x.game_name
        x.WinLoseAmount = x.profit
        x.BetAmount = x.bet_amount
        x.CreatedAt = x.bet_at
        x.State = x.status
        return x
      });
      state.total = x.data.Count || x.data.Total || 0;
    }
  });
}
const dataSel = ref<any[]>([]);
const selVals = ref<any[]>([]);
const selcolumns = [
  {
    title: '',
    align: 'center',
    key: 'Uid',
    stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
    stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
    render: (record: any) => {
      return h(
        'view',
        { class: 'f-row f-cc' },
        h(
          'view',
          {
            class: 'w-[30rpx] h-[30rpx] border-1 border-[#999]',
            onClick() {
              const index = selVals.value.findIndex((x) => x.Uid == record.Uid);
              index > -1 ? selVals.value.splice(index, 1) : selVals.value.push(record);
            }
          },
          selVals.value.findIndex((x) => x.Uid == record.Uid) > -1 ? '✔' : ''
        )
      );
    }
  },
  {
    title: t('UID'),
    align: 'center',
    key: 'Uid',
    stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
    stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx'
  },

  {
    align: 'center',
    stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
    stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
    title: t('会员名称'),
    key: 'Name'
  },
  {
    align: 'center',
    title: t('归属'),
    stylecolumn: 'font-size:24rpx;white-space: nowrap;border-left: unset;border-right: unset',
    stylehead: 'font-size:24rpx;font-weight:bolder;white-space: nowrap;background:#6d728d;color:white;border:unset;padding-top:15rpx;padding-bottom:15rpx',
    key: 'Typ',
    render: (record: any) => {
      return h('span', record.Typ == 1 ? t('直属') : t('团队'));
    }
  }
];
async function getPopList() {
  const coopSel = await coopSelectUser({
    Uid: parseInt(popSel.UserAccount || '0'),
    Name: '',
    Typ: popSel.Typ,
    StartTime: popSel.CreatedAt[0] ? formatDateTime(popSel.CreatedAt[0]) : undefined,
    EndTime: popSel.CreatedAt[1] ? formatDateTime(popSel.CreatedAt[1]) : undefined
  });
  dataSel.value = coopSel.data?.Rows || [];
}
</script>

<style lang="scss" scoped>
.sticky-left {
  position: sticky;
  left: 0;
  z-index: 10;
  background: var(--theme-n-color-2);
}

:deep(.two-line) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  /* 关键：两行 */
  overflow: hidden;
  word-break: break-all;
}

.bg {
  background: var(--theme-n-color-2)
}
</style>
