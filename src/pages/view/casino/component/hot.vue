<template>
  <div class="f-row f-a-c f-w w-[100%] px-[20rpx]">
    <div v-for="item in items" class="pb-[30rpx] itemimg" @tap="goOtherGame(item)" :key="item.Id">
      <div class="bg-[#00000005] bgnone f-row f-cc w-[224rpx] rounded-[10rpx] min-h-[120rpx]">
        <umy-img class="w-[100%]" :src="imgSrc(item.Image)" v-if="item.ParentCode != '_LOTTERY'" />
        <umy-img class="w-[100%]" :src="getLotteryIcon('lottery1')" v-else />
      </div>
    </div>
    <view
      v-if="showMess"
      class="bg-[#0d0d0d] opacity-60 rounded-[20rpx] fz-14 text-[white] w-[400rpx] h-[200rpx] fixed z-[200] flex items-center justify-center"
      style="left: 50%; top: 50%; transform: translate(-50%, -50%)"
    >
      {{ mess }}
    </view>
  </div>
</template>

<script lang="ts">
import { imgSrc } from '@/api/axios';
import { goRoute } from '@/utils/route';
import { defineComponent, type PropType, ref } from 'vue';
import { lotteryImgbgs } from '@/pages/view/casino/component/index';
import { t } from '@/i18n';
import { tdGameList } from '@/api/third';
import { openOther } from '@/utils/openOther';

export default defineComponent({
  props: {
    items: {
      type: Object as PropType<OGameRowDataPlatList[]>,
      required: true
    }
  },
  setup(props, context) {
    const mess = ref('');
    const showMess = ref(false);
    function getLotteryIcon(title: string) {
      return `/src/static/home/img/${title}.png`;
    }
    return {
      imgSrc,
      mess,
      showMess,
      getLotteryIcon,
      goOtherGame(item: OGameRowDataPlatList) {
        if (item.ParentCode == 'LOTTERY' || item.ParentCode == '_LOTTERY') {
          goRoute('/pages/view/lottery', { ShowName: t('彩票'), Select: item.Code });
        } else if (item.Mess != '') {
          mess.value = item.Mess;
          showMess.value = true;
          setTimeout(() => {
            showMess.value = false;
            mess.value = '';
          }, 1500);
        } else if (item.ParentCode == 'SLOT' || item.ParentCode == 'FISH') {
          goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.ParentCode, Code: item.Code });
        } else {
          tdGameList({ Category: item.ParentCode, Code: item.Code, GameName: '', Page: { Idx: 1, Size: 30 } }).then((x) => {
            if (x?.status?.Code == 'ES_1000') {
              if ((x.data?.Rows || []).length > 0) {
                const data = (x.data?.Rows || [])[0];
                data.Hall = true;
                data.ParentCode = item.ParentCode;
                openOther(data);
                return;
              }
            }
            goRoute('/pages/view/gameDetails', { ShowName: item.ShowName, ParentCode: item.ParentCode, Code: item.Code });
          });
        }
      }
    };
  }
});
</script>

<style scoped lang="scss">
.itemimg {
  &:nth-child(3n-1) {
    padding-inline: calc((100% - 40rpx - (224rpx * 3)) / 2);
  }
}
</style>
