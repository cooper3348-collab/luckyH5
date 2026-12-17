<template>
  <view class="w-[100%] h-[100%]">
    <component :is="codeMapDom" :across="across" :items="items" :code="code" @posList="$emit('posList')"  @selectCode="(e)=>selectCode=e" :search-key="searchKey" :select-key="selectKey" :hide-type="hideType"/>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent, type PropType } from 'vue';
import { PlatGame } from './component';
import { ref } from 'vue';
import { goRoute } from '@/utils/route';
import { t } from '@/i18n';

export default defineComponent({
  components: { ...PlatGame },
  props: {
    items: {
      type: Object as PropType<OGameRowDataPlatList[]>,
      required: true
    },
    code: {
      type: String,
      required: true
    },
    searchKey:{
      type: String,
      default: '' // 默认值为空字符串
    },
    selectKey:{
      type: String,
      default: '' // 默认值为空字符串
    },
    hideType: {
      type: Boolean,
      default: false
    }
  },
  setup(props, context) {
    const selectCode=ref('')
    const codeMapDom = computed(() => {
      switch (props.code.toUpperCase()) {
        case 'HOT':
          return 'HOT';
        case 'LOTTERY':
          return 'LOTTERY';
        case 'SPORT':
          return 'OtherGame';
        default:
          return 'OtherGame';
      }
    });
    const across = ref(true);
    const searchVal = () => {
      goRoute('/pages/view/gameDetails', { ShowName: t('搜索'),ParentCode:props.code,Code:selectCode.value });
    };
    return {
      codeMapDom,
      selectCode,
      across,
      searchVal
    };
  }
});
</script>

<style lang="scss" scoped>
.tabtyp {
  background-image: url(@/static/light_green/svg/tabtyp.svg);
  background-position: center;
  background-size: 40rpx 40rpx;
  background-repeat: no-repeat;
  transition: 200ms all ease-out;

  &.across {
    transform: rotateZ(90deg);
  }
}
</style>
