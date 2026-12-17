<template>
  <div class="text-[#000] w-[100%]" :class="!across ? 'f-row' : 'f-col'">
    <div class="p-s top-[-2rpx] bg-[#fff] z-5"
      :class="!across ? 'h-[calc(var(--layout-view-h)-86rpx)]' : 'h-[92rpx] w-[100%]'">
      <scroll-view v-if="!across" scroll-y scroll-with-animation :scroll-into-view="'l_' + aniSel || ''"
        :show-scrollbar="false" class="w-[173rpx_!important] h-[100%]">
        <div class="w-[173rpx] pb-[30rpx]">
          <div v-for="item in items" :key="item.Id" @tap="act = item" :class="{ act: act.Code == item.Code }"
            :id="'l_' + item.Code" class="p-r leftItem w-[162rpx] h-[100rpx] mb-[10rpx_!important]">
            <div v-show="act.Code != item.Code"
              class="p-a w-[146rpx] h-[100%] bg-[rgb(249,249,249)] border-1 border-l-0 rounded-[0rpx_16rpx_16rpx_0] border-[#e5eaec] inset-[0_0_0_0]">
            </div>
            <span class="p-r fz-12"> {{ item.ShowName || item.Name }}</span>
          </div>
        </div>
      </scroll-view>
      <scroll-view v-else scroll-x scroll-with-animation :scroll-into-view="aniSel || ''" :show-scrollbar="false"
        class="h-[100%_!important] w-[100%] px-[20rpx]">
        <div class="h-[100%] py-[5rpx_10rpx] f-row f-a-c">
          <div v-for="item in items" :key="item.Id" @tap="act = item" :class="{ act: act.Code == item.Code }"
            :id="item.Code" class="p-r f-row f-cc min-w-[150rpx] px-[15rpx] mb-[10rpx_!important]">
            <view v-show="act.Code == item.Code"
              class="p-a h-[100%] w-[100%] inset-[0_0_0_0] rounded-[120rpx] border-1 bg-[#1bc8701f] border-[var(--theme-color)]">
            </view>
            <view class="h-[52rpx]" v-if="item.Code != '_LOTTERY'">
              <umy-img class="h-[100%]" :src="getIcon(item.Code)" />
            </view>
          </div>
        </div>
      </scroll-view>
    </div>
    <other-card :Category="act.ParentCode" :Code="act.Code" :across="across" :Image="act.Image" :Mess="act.Mess"
      :GameName="searchKey" />
  </div>
</template>

<script lang="ts">
// import { iconList } from '@/utils/icon-list';
import { defineComponent, ref, watch, computed } from 'vue';
import type { PropType } from 'vue';
import otherCard from '../../component/other-card.vue';
import defaultImage from '@/static/home/icon/PG.png';
export default defineComponent({
  components: { otherCard },
  props: {
    items: {
      type: Object as PropType<OGameRowDataPlatList[]>,
      required: true
    },
    code: {
      type: String,
      required: true
    },
    across: {
      type: Boolean
    },
    searchKey: {
      type: String,
      default: '' // 默认值为空字符串
    }
  },
  emits: ['selectCode'],
  setup(props, { emit }) {
    const act = ref(props.items[0] || {});
    function getIcon(title: string) {
      return `static/home/icon/${title}.png`; // iconList['home/icon']?.find(x => x.name === title)?.path || defaultImage;
    }
    const aniSel = computed(() => {
      const itemId = props.items.findIndex((x) => x.Code == act.value?.Code);
      const item = Math.max(0, itemId - 1);
      return props.items[item]?.Code || '';
    });
    watch(
      () => props.items,
      () => {
        act.value = props.items[0] || {
          ParentCode: ''
        };
        emit('selectCode', act.value.Code);
      }
    );
    watch(
      () => act.value,
      () => {
        emit('selectCode', act.value.Code);
      }
    );
    emit('selectCode', act.value.Code);
    return {
      act,
      getIcon,
      aniSel,
      defaultImage
    };
  }
});
</script>

<style scoped lang="scss">
.leftItem {
  &.act {
    background-image: url(@/static/light_green/bg-left.png);
    background-position: left center;
    background-size: 100% 100%;
  }
}
</style>
