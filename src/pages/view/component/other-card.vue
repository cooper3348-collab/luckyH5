<template>
  <view class="h-[100%] pb-[30rpx] w-[100%] relative bg-[white]" :class="across ? 'px-[20rpx]' : 'pr-[20rpx]'">
    <view class="f-row f-w f-a-c j-s-e" v-if="otherGame.list.length">
      <view v-for="list in otherGame.list" :key="list.Id" :class="across ? 'w-[224rpx]' : 'w-[173rpx]'">
        <!-- 不要给卡片容器加 overflow-hidden：Android WebView 下会让滑动被延迟数秒 -->
        <view :class="across ? 'w-[219rpx]' : 'w-[173rpx] h-[225rpx] bgnone bg-[#00000005] rounded-[10rpx]'"
          class="p-r min-h-[120rpx] mb-[20rpx_!important] relative  " @tap="goToOther(list)">
          <umy-img class="w-[100%] rounded-[22rpx_22rpx_0_0]" :class="across ? 'h-[219rpx]' : 'h-[173rpx]'"
            :src="imgSrc(list.Icon)" :lazy-load="true" v-if="list.GameClass != -1" />
          <umy-img class="w-[100%]  rounded-[22rpx_22rpx_0_0]" :src="getImgUrl(list.Icon)" v-else />
          <view
            class="fz-12 bottomBg1 text-[white] w-[100%] rounded-[0_0_22rpx_22rpx] px-[10rpx]  h-[92rpx] flex items-center gap-[8rpx]"
            :class="across ? ' mt-[-30rpx]' : 'p-a bottom-[20rpx]'">
            <text class="flex-1 overflow-hidden whitespace-nowrap text-ellipsis mt-[20rpx]">{{ list.GameName }}</text>
            <view v-if="canToggleFav(list)" class=" mt-[20rpx] flex items-center justify-center"
              @tap.stop="toggleFav(list)">
              <image v-if="!list.Fav" class="w-[32rpx]" :src="favIcon" mode="widthFix" />
              <image v-else class="w-[32rpx]" :src="favedIcon" mode="widthFix" />

            </view>
          </view>
        </view>
      </view>
      <view class="p-r" :class="across ? 'w-[224rpx]' : 'w-[173rpx]'"></view>
    </view>
    <view v-else-if="!otherGame.loading">
      <nut-empty image="error" :description="props.Fav ? $t('暂无收藏') : $t('暂无数据!')">
        <!--        <div style="margin-top: 10px">-->
        <!--          <nut-button icon="refresh" size="small" type="primary" @tap="getTdGameList()">重试</nut-button>-->
        <!--        </div>-->
      </nut-empty>
    </view>
    <view class="w-[100%]">
      <uni-load-more v-if="otherGame.loading" status="loading" :contentText="{
        contentdown: $t('点击更多'),
        contentrefresh: $t('正在加载...'),
        contentnomore: $t('没有更多游戏了')
      }" />
      <uni-load-more v-else-if="otherGame.list.length" style="font-size: 24rpx"
        @tap="otherGame.list.length < otherGame.count && nextPage()"
        :status="otherGame.list.length == otherGame.count ? 'noMore' : 'more'" :contentText="{
          contentdown: $t('点击更多'),
          contentrefresh: $t('正在加载...'),
          contentnomore: $t('没有更多游戏了')
        }" />
    </view>
    <view v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] absolute z-[200] flex items-center justify-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)">
      {{ mess }}
    </view>
  </view>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { tdGameFav, tdGameList } from '@/api/third';
import { openOther } from '@/utils/openOther';
import { defineComponent, reactive, ref, watch } from 'vue';
import { goRoute } from '@/utils/route';
import { gameCity } from '@/pages/view/home/game';
import { t } from '@/i18n';
import { useUser } from '@/store';
import { getImgUrl } from "@/utils/staticimg";
export default defineComponent({
  methods: { getImgUrl },
  props: {
    across: {
      default: true
    },
    next: {
      type: Number,
      default: 0
    },
    Category: {
      type: String,
      required: true
    },
    Code: {
      type: String,
      required: true
    },
    GameName: {
      type: String,
      default: ''
    },
    Fav: {
      type: Boolean,
      default: false
    },
    Image: {
      type: String,
      default: ''
    },
    Mess: {
      type: String,
      default: ''
    }
  },
  setup(props, ctx) {
    const { citys } = gameCity();
    const mUser = useUser();
    const mess = ref('');
    const showMess = ref(false);
    const Idx = ref(1)
    // APP 端 getImgUrl 每次都走同步原生桥，列表项里不要逐项调用
    const favIcon = getImgUrl('/static/home/game_fav.png');
    const favedIcon = getImgUrl('/static/home/game_faved.png');
    const otherGame = reactive({
      list: [] as OotherGames[],
      count: 0,
      loading: false
    });

    function canToggleFav(item: OotherGames) {
      return props.Code !== '_SPORT' && item.Id > 0;
    }

    async function toggleFav(item: OotherGames) {
      if (!canToggleFav(item) || otherGame.loading) {
        return;
      }
      if (!mUser.tokens.Token) {
        mUser.popupSign('in');
        return;
      }

      const nextFav = !item.Fav;
      try {
        const res = await tdGameFav({ GameId: item.Id });
        if (res?.status?.Code === 'ES_1000') {
          item.Fav = nextFav;
          if (props.Fav && !nextFav) {
            otherGame.list = otherGame.list.filter((game) => game.Id !== item.Id);
            otherGame.count = Math.max(0, otherGame.count - 1);
          }
          uni.showToast({
            title: nextFav ? t('收藏成功') : t('取消收藏成功'),
            icon: 'none'
          });
          return;
        }

        uni.showToast({
          title: res?.status?.Msg || t(nextFav ? '收藏失败' : '取消收藏失败'),
          icon: 'none'
        });
      } catch (error) {
        uni.showToast({
          title: t(nextFav ? '收藏失败' : '取消收藏失败'),
          icon: 'none'
        });
      }
    }

    function goToOther(item: OotherGames) {
      // const pages = getCurrentPages()
      // const current = pages[pages.length - 1] as any
      // uni.setStorageSync('gameBackUrl', decodeURIComponent(current.$page.fullPath||current.route))
      if (item.Id == 0) {
        goRoute({
          url: '/pages/sport/index',
          query: {
            sportId: 1
          }
        });
      } else {
        item.ParentCode = props.Category;
        openOther(item);
      }
    }
    function getTdGameList() {
      if (props.Code == '_SPORT') {
        otherGame.list = [
          {
            Id: 0,
            Icon: props.Image,
            GameCode: '',
            GameName: '',
            PlatformCode: '',
            GameClass: 0,
            ParentCode: props.Category
          }
        ];
      } else {
        if (props.Mess != '') {
          mess.value = props.Mess;
          showMess.value = true;
        } else {
          otherGame.loading = true;
          tdGameList({ Category: props.Category, Code: props.Code, Fav: props.Fav, GameName: props.GameName, Page: { Idx: Idx.value, Size: 24 } })
            .then((x) => {
              if (x?.status?.Code == 'ES_1000') {
                const rows = x.data?.Rows || [];
                if (Idx.value === 1) {
                  otherGame.list = rows;
                } else {
                  otherGame.list.push(...rows);
                }
                otherGame.count = x.data?.Count || 0;
              }
            })
            .finally(() => {
              otherGame.loading = false;
            });
        }
      }
    }
    watch(
      () => [props.Category, props.Code, props.Fav],
      (newVal, oldVal) => {
        const favChanged = !!oldVal && oldVal[2] !== newVal[2];
        if (!favChanged && otherGame.list.length > 0) {
          if (props.Code == otherGame.list[0].PlatformCode) {
            return;
          }
        }
        otherGame.list = [];
        Idx.value = 1;
        getTdGameList();
      },
      { immediate: true }
    );
    watch(
      () => props.GameName,
      () => {
        if (citys.selval == 'HOT' || citys.selval == props.Category) {
          otherGame.list = [];
          Idx.value = 1
          getTdGameList();
        }
      }
    );
    watch(
      () => props.next,
      () => {
        !otherGame.loading && otherGame.list.length < otherGame.count && nextPage()
      }
    );
    watch(
      () => props.Mess,
      () => {
        if (props.Mess != '') {
          mess.value = props.Mess;
          showMess.value = true;
        } else {
          mess.value = '';
          showMess.value = false;
        }
      }
    );
    function nextPage() {
      if (otherGame.loading) return;
      Idx.value = Idx.value + 1
      getTdGameList();
    }

    ctx.expose({ getTdGameList });

    return {
      otherGame,
      imgSrc,
      favIcon,
      favedIcon,
      goToOther,
      openOther,
      canToggleFav,
      nextPage,
      showMess,
      mess,
      props,
      toggleFav,
      getTdGameList
    };
  }
});
</script>

<style lang="scss" scoped>
:deep(.uni-load-more) {
  span {
    font-size: 24rpx;
  }
}

.bottomBg {
  background-image: linear-gradient(to top, rgba(0, 0, 0, 0.79), rgba(255, 255, 255, 0));
}

.bottomBg1 {
  background: url('@/static/home/bottomBg.png') no-repeat;
  background-size: 100% 100%;
}

.orange .bottomBg1 {
  background-image: url('@/static/home/orange/bottomBg.png');
}
</style>
