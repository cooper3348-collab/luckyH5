<template>
  <div class="w-[100%] rounded-[20rpx]" :style="{
    '--umy-swiper': height,
    height
  }" v-if="!empty">
    <nut-swiper v-if="list.length && ready" :key="swiperKey" :init-page="0" :pagination-visible="true"
      pagination-color="var(--theme-color)" auto-play="5000" class="rounded-[20rpx]">
      <nut-swiper-item v-for="item in list" :key="item.Id" :style="{ 'line-height': height, height }"
        class="rounded-[20rpx] overflow-hidden">
        <image class="w-[100%] rounded-[20rpx]" :style="{ height: `calc(${height} - 20rpx)` }"
          :src="item.Image && item.Image.indexOf('/static/') === 0 ? item.Image : imgSrc(item.Image)"
          @tap="jumpPage(item)" />
      </nut-swiper-item>
    </nut-swiper>
    <div v-else class="bg-[#0003] w-[100%] h-[100%] rounded-[20rpx]"></div>
  </div>
</template>

<script lang="ts">
import { reactive, ref, watch, nextTick } from 'vue';
import { defineComponent, onMounted, toRefs } from 'vue';
import { getAdConfig } from '@/api/user';
import { imgSrc } from '@/api/axios';
import { goRoute } from "@/utils/route";
// #ifdef APP-PLUS
import { defaultHomeBanner } from '@/pages/view/home/home01/component/page-theme/defaultHomeNav';
// #endif

export default defineComponent({
  props: {
    height: {
      default: '211rpx'
    },
    position: { type: Number, default: 2 },
    typ: { type: Number, default: 2 },
    refresh: { type: Number, default: 0 },
  },
  setup(props) {
    const empty = ref(true);
    const ready = ref(true);
    const swiperKey = ref(0);
    const state = reactive({
      page: 0,
      list: [] as IBannerData[]
    });
    // #ifdef APP-PLUS
    if (props.position === 6) {
      state.list = defaultHomeBanner;
      empty.value = false;
    }
    // #endif
    // 彻底重置 swiper：先卸载组件并清空列表，下一帧再写入新数据并挂载，避免内部索引/位移残留
    // 仅 APP 模式需要（H5 / 小程序的 nut-swiper 无此残留问题，直接赋值即可）
    function resetAndApply(newList: IBannerData[]) {
      // #ifdef APP-PLUS
      ready.value = false;
      state.list = [];
      state.page = 0;
      nextTick(() => {
        state.list = newList;
        empty.value = newList.length === 0;
        swiperKey.value++;
        ready.value = true;
      });
      // #endif
      // #ifndef APP-PLUS
      state.list = newList;
      empty.value = newList.length === 0;
      // #endif
    }
    function getData() {
      getAdConfig({ Position: props.position, Typ: props.typ }).then((res: any) => {
        if (res.status?.Code === 'ES_1000') {
          const newList = (res.data?.Rows || []).filter((item: any) => Boolean(item?.Image));
          // APP 模式 position=6 接口返回空时，保留本地默认 banner，不清空
          // #ifdef APP-PLUS
          if (props.position === 6 && newList.length === 0) {
            return;
          }
          // #endif
          resetAndApply(newList);
        } else {
          // 业务异常：APP 模式 position=6 保留默认数据
          // #ifdef APP-PLUS
          if (props.position === 6) return;
          // #endif
          resetAndApply([]);
        }
      }).catch(() => {
        // 网络异常：APP 模式 position=6 保留默认数据，不要清空
        // #ifdef APP-PLUS
        if (props.position === 6) return;
        // #endif
        // 其它位置或非 APP 模式维持原行为：什么都不做（保留上次列表）
      });
    }
    onMounted(() => {
      getData()
    });
    const jumpPage = (item: IBannerData) => {
      if (item.LinkTyp == 2) {
        return
      } else if (item.LinkTyp == 1) {
        uni.setStorageSync('banner_details', item);
        goRoute('/pages/view/noticeDetails');
      } else {
        uni.setStorageSync('banner_details', item);
        goRoute('/pages/view/noticeDetails');
      }

    };
    watch(() => props.refresh, () => {
      getData()
    })
    return {
      ...toRefs(state),
      imgSrc,
      jumpPage,
      empty,
      ready,
      swiperKey
    };
  }
});
</script>
<style scoped>
.nut-swiper-item {
  line-height: var(--umy-swiper);
  height: var(--umy-swiper);
  transition: all 0.2s ease-in;

  img {
    width: 100%;
    height: 100%;
  }
}

:deep(.nut-swiper-pagination) {
  bottom: 40rpx
}
</style>
