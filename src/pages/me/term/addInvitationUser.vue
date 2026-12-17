<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import { useUser } from '@/store';
import { addSubUser } from '@/api/user';
import { t } from '@/i18n';
const emits = defineEmits(['update:show', 'reload']);
const userStore = useUser();
const rate = ref('');
const actions: any = [];
const selectRebate = ref(0);
const selectRebateValue = ref('');
const defaultRebate = ref(0);
const selected = ref(['2']);
const val = ref('');
const pass = ref('');
const props = withDefaults(
  defineProps<{
    show: boolean;
  }>(),
  {}
);
// const onSelect = (action: any) => {
//   selectRebateValue.value = action.text;
//   selectRebate.value = action.value;
//   showPopover.value = false;
// };

// const handleChange = (value: any) => {
//   if (value.length > 1) {
//     // 如果选中了多个，只保留最后一个
//     selected.value = [value[value.length - 1]];
//   }
// };

const clickSubmit = () => {
  if (val.value == '') {
    return uni.showToast({
      icon: 'error',
      title: t('用户名不能为空')
    });
  } else if (pass.value == '' || pass.value.length < 6) {
    return uni.showToast({
      icon: 'error',
      title: t('密码不能为空')
    });
  } else if (pass.value.length < 6) {
    return uni.showToast({
      icon: 'error',
      title: t('密码太短了')
    });
  }
  addSubUser({
    Account: val.value,
    Password: pass.value,
    IsAgent: parseInt(selected.value[0]) == 2,
    Rebate: selectRebate.value
  }).then((res) => {
    showPop.value = false;
  });
};
const showPop = computed({
  get() {
    if (props.show) {
      change();
    }
    return props.show;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

onMounted(() => {
  const rebate = userStore.getRebatePer(userStore.user.Rebate);
  rate.value = rebate + '%';
  if (parseFloat(rebate) > 0) {
    const rebateList = userStore.getRebate();
    rebateList.map((item: number) => {
      const name = userStore.getTermRebatePer(item + '', userStore.user.Rebate) + '-' + userStore.getRebatePer(item + '');
      actions.push({
        text: `${name}%`,
        value: item
      });
    });
    if (actions.length > 0) {
      selectRebate.value = actions[0].value;
      selectRebateValue.value = actions[0].text;
      defaultRebate.value = actions[0].value;
    }
  }
  change();
});

function change() {
  selectRebate.value = defaultRebate.value;
  selectRebateValue.value =
    userStore.getTermRebatePer(defaultRebate.value + '', defaultRebate.value + '') + '-' + userStore.getRebatePer(defaultRebate.value + '') + '%';
  selected.value = ['2'];
  val.value = '';
  pass.value = '';
  val.value = '';
}
const isDisabled = computed(() => {
  return val.value === '' || val.value.length < 4 || val.value.length > 20 || pass.value.length < 4;
});
</script>

<template>
  <nut-popup v-model:visible="showPop" round position="bottom" teleport="body">
    <div class="baskets_box f-col w-[100%] h-[100%] over pt-[60rpx] j-s-e pl-[48rpx] pr-[48rpx] bg-[#fff]">
      <div class="f-col f-cc">
        <div class="title mb-[20rpx]">{{ $t('新增用户') }}</div>
      </div>
      <div class="f-col pt-[30rpx] border-[#eee]">
        <div class="fz-14 text-[#333】">{{ $t('会员类型') }}</div>
        <nut-radio-group v-model="selected[0]" direction="horizontal" class="mt-[20rpx] mb-[20rpx]">
          <nut-radio shape="button" label="1"> {{ $t('代理') }}</nut-radio>
          <nut-radio shape="button" label="2"> {{ $t('会员') }}</nut-radio>
        </nut-radio-group>
        <uni-easyinput type="text" :placeholder="$t('用户名')" v-model="val" class="mt-[0rpx] mb-[20rpx]" />
        <uni-easyinput type="text" :placeholder="$t('请输入设置密码')" v-model="pass" class="mt-[0rpx] mb-[0rpx]" />
        <div class="f-row f-a-c mt-[20rpx]">
          <uni-data-select placement="top" :localdata="actions" v-model="selectRebate"></uni-data-select>
        </div>
        <div class="f-row pb-[60rpx] pt-[60rpx]">
          <div class="enter" @tap.stop="clickSubmit" :class="{ 'disabled-div': isDisabled }">{{ $t('保存') }}</div>
        </div>
      </div>
    </div>
  </nut-popup>
</template>

<style lang="scss" scoped>
.title {
  flex-grow: 0;
  font-family: PingFangSC;
  font-size: 32rpx;
  font-weight: 500;
  text-align: center;
  color: #23262f;
}

.item {
  color: #333333;
  border-radius: 20rpx;
  background-color: #fff;
  font-size: 28rpx;

  span {
    color: var(--theme-color, #0c186c);
  }
}

.pop_item_left {
  font-family: PingFangSC;
  font-size: 28rpx;
  color: #333;
  height: 96rpx;
  line-height: 96rpx;
}

.pop_item_left1 {
  height: 40rpx;
  line-height: 40rpx;
}

.pop_item_left2 {
  height: 104rpx;
  line-height: 104rpx;
}

.inputBox {
  border: solid 2rpx #eee;
}

.cancel {
  flex: 1;
  padding-bottom: 22rpx;
  padding-top: 22rpx;
  border-radius: 16rpx;
  border: solid 2rpx #e5e5e5;
  text-align: center;
  color: #999;
  font-size: 30rpx;
}

.enter {
  flex: 1;
  padding-bottom: 22rpx;
  padding-top: 22rpx;
  border-radius: 16rpx;
  background-color: var(--theme-color, #0c186c);
  color: white;
  text-align: center;
  font-size: 30rpx;
}

.nut-radio-group .nut-radio {
  margin-bottom: 0;
}
</style>
