<template>
  <view class="f-col f-a-c bg-[#fff] h-[var(--layout-view-h)] over">
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      scroll-with-animation
      :scroll-into-view="aniSel[0]?.Code || ''"
      class="w-[100%] bg-[#fff] h-[86rpx]"
    >
      <view class="f-row f-a-c px-[8rpx] h-[100%]">
        <view
          v-for="list in acsinoList"
          :id="list.Code"
          class="fz-14 h-[100%] f-row f-cc f-s px-[12rpx]"
          :class="citys.selval == list.Code ? 'font-[600] text-[var(--theme-n-color-1)]' : 'text-[var(--theme-n-color-4)]'"
          @tap="clickItem(list.Code)"
          :key="list.Id"
        >
          {{ list.ShowName }}
        </view>
      </view>
    </scroll-view>
    <scroll-view scroll-y :scroll-into-view="scrollTop" scroll-anchoring class="w-[100%] p-r h-[calc(100%_-_86rpx)] bg-[#fff]">
      <view class="f-s w-[100%]">
        <umy-swiper class="rounded-[20rpx] over p-[0_20rpx_15rpx]" :position="1" height="220rpx" />
      </view>
      <view class="px-[15rpx] pb-[20rpx] z-4 bg-[#fff] p-s inset-[-2rpx_0_0_0]">
        <umy-search
          @search="(val) => (searchKey = val)"
          :placeholder="aniSel[1]?.Code == 'LOTTERY' ? $t('请输入彩票名称') : $t('请输入游戏名称')"
          :clearable="true"
          ref="searchRef"
        />
      </view>
      <plat-list
        id="platList"
        :code="aniSel[1]?.Code || ''"
        :items="aniSel[1]?.PlatList || []"
        @posList="posList"
        :search-key="searchKey"
        :select-key="selectKey"
      />
    </scroll-view>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, provide, ref, watch } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { gameCity } from '../home/game';
import PlatList from './PlatList.vue';
import { useUser, useConfig } from '@/store';

export default defineComponent({
  components: { PlatList },
  setup(props, context) {
    const { citys, getGameCity } = gameCity();
    const searchRef = ref();
    const searchKey = ref('');
    const searchVal = ref('');
    const aniSel = computed(() => {
      const itemId = acsinoList.value.findIndex((x) => x.Code == citys.selval);
      const item = Math.max(0, itemId - 3);
      return [acsinoList.value[item], acsinoList.value[itemId]];
    });
    const selectKey = ref();
    watch(
      () => searchVal.value,
      (newVal) => {
        console.log('searchVal', newVal);
        if (newVal == '' && searchKey.value != '') {
          searchKey.value = '';
        }
      }
    );
    onMounted(() => {
      try {
        citys.apiGameCity();
      } catch (error) {}
      citys.list
        .filter((x) => x.Code != 'SPORT')
        .map((x, index) => {
          if (x.Code == citys.selval) {
            selectKey.value = index;
          }
        });
    });
    const acsinoList = computed(() => {
      // 深拷贝 mGame.list，避免修改原数据
      const rawList = JSON.parse(JSON.stringify(citys.list || []));

      // 提取 RACE 和 SPORT 项
      const race = rawList.find((x) => x.Code === 'RACE');
      const sport = rawList.find((x) => x.Code === 'SPORT');

      // 移除原始的 RACE 和 SPORT（后面重新插 SPORT）
      const list = rawList.filter((x) => x.Code !== 'RACE' && x.Code !== 'SPORT');

      // 合并 RACE 到 SPORT
      if (sport) {
        const racePlatList = race?.PlatList || [];
        const sportPlatList = sport.PlatList || [];

        sport.PlatList = [...racePlatList, ...sportPlatList];

        // 放到最后
        list.push(sport);
      }
      console.log(list);
      return list;
    });
    const mUser = useUser();
    const mConfig = useConfig();
    // #ifndef H5
    onShow(() => {
      mUser.apiWallet().then(() => {});
      citys.list
        .filter((x) => x.Code != 'SPORT')
        .map((x, index) => {
          if (x.Code == citys.selval) {
            selectKey.value = index;
          }
        });
    })
    // #endif
    // #ifdef H5
    watch(() => mConfig.isNavName, (val) => {
      if (val === 'TAB4' || val === 'TAB5' || val === 'TAB6') {
        mUser.apiWallet().then(() => {});
        citys.list
          .filter((x) => x.Code != 'SPORT')
          .map((x, index) => {
            if (x.Code == citys.selval) {
              selectKey.value = index;
            }
          });
      }
    });
    // #endif
    const scrollTop = ref<any>();

    const call = ref({
      end: () => {
        console.log('到底了');
      }
    });
    provide('pageCall', call);

    return {
      citys,
      aniSel,
      scrollTop,
      searchRef,
      call,
      acsinoList,
      searchKey,
      clickItem(code) {
        citys.selval = code;
        searchRef.value.clear();
      },
      posList() {
        scrollTop.value = '';
        nextTick(() => {
          scrollTop.value = 'platList';
        });
      }
    };
  }
});
</script>

<style scoped lang="scss"></style>
