<template>
  <nut-popup v-model:visible="showType" safe-area-inset-bottom @close="emits('close')" position="bottom" :z-index="4000"
    pop-class="!bg-[white] rounded-[20rpx_20rpx_0_0] !p-[0] ">
    <view class="fz-20 text-[#000] f-row f-a-c f-cc mt-[20rpx]">{{ t('游戏分类选择') }}</view>
    <scroll-view class="!bg-[white]  f-col fz-14 h-[60vh]" :scroll-y="true">
      <view class="f-col h-[100%]">
        <view class="border-l-4 ml-[26rpx] pl-[16rpx] mb-[20rpx]"
          :class="isOrange ? 'border-[#fc5800]' : 'border-[#9231f5]'">{{ $t('选择平台') }}</view>
        <view class="mx-[15rpx] ">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in list" :key="item.Id" class="w-1/4 p-[11rpx] fz-12">
              <!-- 你的内容 -->
              <view
                class=" text-center py-[10rpx] rounded-[8rpx]  border-1 whitespace-nowrap overflow-hidden text-ellipsis"
                :class="selectIndex == index ? (isOrange ? 'border-[#fc5800] bg-[#ffdecd] text-[#fc5800]' : 'border-[#9231f5] bg-[#9231f5] text-[white]') : 'border-[#aeb5ce] bg-[white] text-[#393939]'"
                @tap.stop="clickItem(item, index)">
                {{ item.ShowName || item.Name }}
              </view>
            </view>
          </view>
        </view>

        <view class="border-l-4 ml-[26rpx] pl-[16rpx] mt-[60rpx] mb-[20rpx]"
          :class="isOrange ? 'border-[#fc5800]' : 'border-[#9231f5]'">
          {{ showLottery ? $t('选择彩票') : $t('选择场馆') }}
        </view>
        <view class="mx-[15rpx]">
          <view class="flex flex-wrap">
            <view v-for="(item, index) in mulList" :key="item.Id" class="w-1/2 p-[11rpx] fz-12">
              <!-- 你的内容 -->
              <view
                class=" text-center py-[10rpx] rounded-[8rpx]  border-1 whitespace-nowrap overflow-hidden text-ellipsis"
                :class="mulIndex == index ? (isOrange ? 'border-[#fc5800] bg-[#ffdecd] text-[#fc5800]' : 'border-[#9231f5] bg-[#9231f5] text-[white]') : 'border-[#aeb5ce] bg-[white] text-[#393939]'"
                @tap.stop="mulIndex = index">
                {{ item.ShowName || item.Name }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
    <view class="f-row fz-14 pb-[30rpx]">
      <view
        class="h-[78rpx] f-row  f-a-c f-cc flex-1 text-center text-[#38393a] bg-[white] border-[#aeb5ce] border-1  rounded-[8rpx]  mx-[26rpx]"
        @tap.stop="showType = false">
        {{ $t('取消') }}
      </view>
      <view class="h-[78rpx] f-row  f-a-c f-cc flex-1 text-center mr-[26rpx] rounded-[8rpx]"
        :class="isOrange ? 'text-[#fc5800] border-[#fc5800] border-1 bg-[#ffdecd]' : 'text-[white] bg-[#9231F5]'"
        @tap.stop="clickEnter">
        {{ $t('确定') }}
      </view>
    </view>
  </nut-popup>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from "vue";
import { t } from "@/i18n";
import { useLottery, useLotteryData } from "@/store";
import { useTheme } from "@/store/data/theme";
import { gameCity } from "@/pages/view/home/game";

interface OptionItem {
  Id: string;
  Code: string;
  ShowName: string;
}

interface CategoryItem extends OptionItem {
  PlatList: OptionItem[];
}

const showType = ref(false)
const showLottery = ref(false)
const selectIndex = ref(0)
const mulIndex = ref(0)
const mTheme = useTheme()
const isOrange = computed(() => mTheme.getTheme === 'orange')
const emits = defineEmits(['close', 'change']);

interface Props {
  show: boolean;
  lottery: boolean;
}
const { citys } = gameCity(false, true);
const mLottery = useLottery()
const mOldLottery = useLotteryData()
const props = withDefaults(defineProps<Props>(), {
  show: false,
  lottery: false,
});

const list = ref<CategoryItem[]>([])
const mulList = ref<OptionItem[]>([])

function createOption(Code: string, ShowName: string, Id = Code): OptionItem {
  return {
    Id,
    Code,
    ShowName,
  }
}

function createCategory(Code: string, ShowName: string, PlatList: OptionItem[], Id = Code): CategoryItem {
  return {
    Id,
    Code,
    ShowName,
    PlatList,
  }
}

function getVenueShowName(row: any, item: any) {
  const baseName = item?.ShowName || item?.Name || ''
  const parentName = row?.ShowName || ''
  if (!parentName) {
    return baseName
  }
  return baseName.includes(parentName) ? baseName : `${baseName}${parentName}`
}

function createLotteryCategories() {
  const lotteryTabs = (mLottery.getTabsList || []) as any[]
  const lotteryList = (mOldLottery.getTabs || []) as any[]

  const summaryLotteryChildren = lotteryTabs
    .filter((item: any) => item.TypCode !== 'LUK28')
    .map((item: any) => createOption(item.TypCode, item.Name, `LOTTERY-${item.TypCode}`))

  const luk28Children = [
    createOption(props.lottery ? 'LUK28' : '', t('全部'), `LUK28-${props.lottery ? 'SELF' : 'ALL'}`),
    ...lotteryList
      .filter((item: any) => item.TypCode === 'LUK28')
      .map((item: any) => createOption(item.Code, item.Name, `LUK28-${item.Code}`))
  ]

  const luk28Code = props.lottery ? 'LOTTERY' : 'LUK28'
  const categories = [
    createCategory(luk28Code, t('幸运28'), luk28Children, `CAT-${luk28Code}-LUK28`),
  ]

  if (summaryLotteryChildren.length > 0) {
    categories.push(
      createCategory(
        'LOTTERY',
        t('综合彩票'),
        [createOption('UMY_LOTTERY', t('全部'), 'LOTTERY-ALL'), ...summaryLotteryChildren],
        'CAT-LOTTERY'
      )
    )
  }

  return categories
}

function createHomeCategories() {
  const categories: CategoryItem[] = []
  let hasLotteryCategory = false

    ; (citys.homeList || []).forEach((row: any) => {
      if (row?.Code === 'HOT') {
        return
      }

      if (row?.Code === 'LOTTERY') {
        categories.push(...createLotteryCategories())
        hasLotteryCategory = true
        return
      }

      const platforms = (row?.Gamelist || [])
        .filter((item: any) => item.GameId === 0 && item.GameCode !== 'FB')
        .map((item: any) => createOption(item.GameCode, getVenueShowName(row, item), `${row.Code}-${item.GameCode}`))

      if (row?.Code === 'SPORT') {
        platforms.unshift(createOption('FB_SPORT', t('fb体育'), 'SPORT-FB_SPORT'))
      }

      if (!platforms.length) {
        return
      }

      categories.push(
        createCategory(
          row.Code,
          row.ShowName || row.Code,
          [createOption('All', t('全部'), `${row.Code}-ALL`), ...platforms],
          `CAT-${row.Code}`
        )
      )
    })

  if (!hasLotteryCategory) {
    categories.push(...createLotteryCategories())
  }

  return categories
}

function applySelection(item: CategoryItem, index: number, preferredChildCode?: string) {
  showLottery.value = item.Code === 'LOTTERY' || item.Code === 'LUK28'
  selectIndex.value = index
  mulList.value = item.PlatList || []

  if (!mulList.value.length) {
    mulIndex.value = 0
    return
  }

  const foundIndex = preferredChildCode
    ? mulList.value.findIndex((child) => child.Code === preferredChildCode)
    : -1
  mulIndex.value = foundIndex > -1 ? foundIndex : 0
}

async function rebuildOptions() {
  const previousCategoryId = list.value[selectIndex.value]?.Id
  const previousChildCode = mulList.value[mulIndex.value]?.Code

  await mLottery.apiLotteryTaps()
  await mOldLottery.apiLotteryList()

  const nextList = [
    createCategory('All', t('全部'), [createOption('All', t('全部'), 'ALL-ALL')], 'CAT-ALL'),
    ...createHomeCategories()
  ]

  list.value = nextList

  if (!nextList.length) {
    mulList.value = []
    selectIndex.value = 0
    mulIndex.value = 0
    showLottery.value = false
    return
  }

  const nextIndex = previousCategoryId
    ? nextList.findIndex((item) => item.Id === previousCategoryId)
    : -1

  applySelection(nextList[nextIndex > -1 ? nextIndex : 0], nextIndex > -1 ? nextIndex : 0, previousChildCode)
}

onMounted(() => {
  citys.apiGameHome()
});
watch(() => citys.homeList, () => {
  rebuildOptions()
}, { immediate: true })

function clickItem(item: CategoryItem, index: number) {
  applySelection(item, index)
}

watch(() => props.show, () => {
  showType.value = props.show
})

function clickEnter() {
  const currentCategory = list.value[selectIndex.value]
  const currentChild = mulList.value[mulIndex.value]

  if (!currentCategory || !currentChild) {
    return
  }

  emits('change', [currentCategory, currentChild])
}
</script>

<style lang="scss" scoped></style>
