<template>
  <div class="f-row f-a-c mr-[20rpx]" v-show="actions.length > 0">
    <div class="mr-[12rpx] fz-14">{{ $t('返水') }}</div>
    <div class="w-[200rpx]">
      <uni-data-select v-model="selectRebate" :localdata="actions" :clear="false" @change="onSelect"></uni-data-select>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useUser, useConfig } from '@/store';
import { getBasket } from '../../page/basket';
const { changeRebate } = getBasket();
const emit = defineEmits(['update:odd', 'update:show']);
const props = withDefaults(
  defineProps<{
    SubType?: string;
    Odd?: string;
    max?: string;
  }>(),
  {
    SubType: '',
    Odd: '0',
    max: '0'
  }
);
const userStore = useUser();
const showPopover = ref(false);
const isShowMore = ref(false);
const selectRebate = ref(0);
const selectRebateValue = ref('');
const actions: any = ref([]);
const mConfig = useConfig();
const onSelect = (action: any) => {
  action = actions.value.find((x) => x.value == action);
  console.log(action);
  selectRebateValue.value = action.text;
  selectRebate.value = action.value;
  showPopover.value = false;
  changeRebate(props.SubType, action.value);
  emit('update:odd', { value: action.value, typ: props.SubType });
};
onMounted(() => {
  if (mConfig.isBonusRebate) {
    const rebateList = userStore.getRebate();
    actions.value = [];
    rebateList.map((item: number) => {
      if (props.SubType.includes('BTSSC') || props.SubType.includes('C11X5')) {
        const name = userStore.getMaxRebatePer(parseFloat(props.Odd), parseFloat(props.max), item) + '-' + userStore.getRebatePer(item + '');
        actions.value.push({
          text: `${name}%`,
          value: item
        });
        isShowMore.value = true;
      } else {
        const name = userStore.getRebatePer(item + '');
        actions.value.push({
          text: `${name}%`,
          value: item
        });
        isShowMore.value = false;
      }
    });
    if (actions.value.length > 0) {
      selectRebate.value = actions.value[actions.value.length - 1].value;
      selectRebateValue.value = actions.value[actions.value.length - 1].text;
      console.log(1111);
      emit('update:show');
    }
  } else {
    actions.value = [];
  }
});
</script>

<style lang="scss" scoped>
.rebate {
  border-radius: 8rpx;
  border: solid 2rpx #e5e5e5;
  padding-left: 16rpx;
  padding-right: 16rpx;
  padding-top: 8rpx;
  padding-bottom: 8rpx;
}

:deep(.uni-stat__select) {
  height: 62rpx;

  .uni-stat-box,
  .uni-select {
    height: 60rpx !important;
  }

  .uni-select__input-box {
    height: 60rpx;
  }
}
</style>
