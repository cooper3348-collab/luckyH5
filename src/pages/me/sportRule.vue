<script setup lang="ts">
import { onMounted, ref } from 'vue';
// import Empty from "@/components/Empty/index.vue";

import { sportRule } from '@/api/fb';
import { LanguageTypeJSON } from '@/api/enum';
import { getLangApi } from '@/i18n';

const typeList: any = ref([]);
const list = ref([] as IRuleDataItem[]);
const allData = ref([] as any[]);

const TypCode = ref();

onMounted(() => {
  sportRule({
    current: 1,
    size: 200,
    languageType: LanguageTypeJSON[getLangApi()]
  }).then((res) => {
    typeList.value = res.data.data.records.map((x) => {
      return {
        name: x.name,
        id: x.id
      };
    });
    TypCode.value = typeList.value[0].id;
    allData.value = res.data.data.records;
  });
});
const changeTab = (val: any) => {
  TypCode.value = val;
  list.value = allData.value.find((x: any) => x.id == val).languages;
};
</script>

<template>
  <div class="common-content h-[100%]">
    <scroll-view scroll-x :show-scrollbar="false" class="w-[100%] h-[90rpx]">
      <view class="f-row f-a-c f-s h-[90rpx] w-[100%] px-[20rpx] py-[10rpx_0]">
        <view
          class="f-s f-row f-cc p-[8rpx_20rpx] text-[28rpx] rounded-[60rpx] mr-[10rpx]"
          :class="item.id == TypCode ? 'text-[#fff] bg-[var(--theme-color)]' : 'bg-[#eee]'"
          v-for="item in typeList"
          @tap="changeTab(item.id)"
          :key="item.id"
        >
          {{ item.name }}
        </view>
      </view>
    </scroll-view>
    <scroll-view scroll-y class="h-[calc(100%-90rpx)]">
      <div class="cardBody">
        <div class="bigTitle">{{ $t('玩法说明') }}</div>
        <div v-for="item in list" class="cardItem" :key="item.title">
          <div class="desc" v-html="item.text" />
        </div>
      </div>
    </scroll-view>
  </div>
</template>

<style lang="scss" scoped>
.bigTitle {
  line-height: 40rpx;
  padding-left: 18rpx;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 24rpx;
    background-color: var(--theme-color, #0c186c);
  }
}

.cardBody {
  background-color: #fff;
  margin: 24rpx 0;
  padding: 40rpx 28rpx;
  border-radius: 40rpx;

  .cardItem {
    padding: 0 20rpx;
    font-size: 24rpx;

    .title {
      line-height: 40rpx;
      margin-top: 16rpx;
      color: var(--theme-color, #0c186c);
      font-weight: bold;
    }

    .desc {
      line-height: 40rpx;
    }
  }
}
</style>
