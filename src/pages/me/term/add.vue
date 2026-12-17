<script setup lang="ts">
import {  ref, computed } from 'vue';
import { useUser } from '@/store';
import { t } from '@/i18n';
import { getUserInviteInfo, inviteCodeAdd, inviteCodeEdit } from '@/api/user';
import { copy } from '@/utils/copy';
import { onShow } from '@dcloudio/uni-app';
const props = withDefaults(
  defineProps<{
    show: boolean;
    selectItem?: any;
  }>(),
  {}
);
const emits = defineEmits(['update:show', 'reload']);
const userStore = useUser();
const rate = ref('');
let actions: any = [];
const selectRebate = ref(0);
const selectRebateValue = ref(0);
const defaultRebate = ref(0);
const selected = ref(['2']);
const val = ref('');

const detailData = ref({
  AppURL: ''
});

const clickCancel = () => {
  selectRebate.value = 0;
  showPop.value = false;
};
const clickSubmit = () => {
  if(val.value==''){
    return uni.showToast({
      title:t('名称不能为空')
    })
  }
  if (props.selectItem.id == 0) {
    inviteCodeAdd({
      DisplayName: val.value,
      Typ: parseInt(selected.value[0]),
      SubRebate: selectRebate.value
    }).then(() => {
      showPop.value = false;
      emits('reload', {});
    });
  } else {
    inviteCodeEdit({
      DisplayName: val.value,
      Id: props.selectItem.id,
      SubRebate: selectRebate.value
    }).then(() => {
      showPop.value = false;
      emits('reload', {});
    });
  }
};

const copyToClipboard = () => {
  copy(textToCopy.value);
};

const textToCopy = computed(() => {
  const fullPath = `/pages/register/register?code=${props.selectItem.code}`;
  // 获取准备跳转的完整路径
  if (detailData.value.AppURL == '') {
    return window.location.origin + fullPath;
  } else {
    return detailData.value.AppURL + fullPath;
  }
});
const showPop = computed({
  get() {
    if (props.show) {
      val.value = props.selectItem.name;
      if (props.selectItem.id != 0) {
        selectRebate.value = props.selectItem.SubRebate;
        selected.value = [];
        selected.value.push(props.selectItem.typ + '');
        selectRebateValue.value = props.selectItem.SubRebate;
        if (actions.length == 0) {
          const name =
            userStore.getTermRebatePer(props.selectItem.SubRebate + '', userStore.user.Rebate) +
            '-' +
            userStore.getRebatePer(props.selectItem.SubRebate + '');
          actions.push({
            text: `${name}%`,
            value: props.selectItem.SubRebate
          });
        }
        console.log(props);
      } else {
        selectRebate.value = defaultRebate.value;
        selectRebateValue.value = defaultRebate.value;
        selected.value = ['2'];

      }
      getParentData();
    } else {
      actions = [];
    }
    return props.show;
  },
  set(str: boolean) {
    emits('update:show', str);
  }
});

const getParentData = () => {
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
      selectRebateValue.value = actions[0].value;
      defaultRebate.value = actions[0].value;
    }
  }
};
onShow(() => {
  getUserInviteInfo({}).then((res) => {
    detailData.value = res.data;
  });
});
</script>

<template>
  <nut-popup v-model:visible="showPop" round position="bottom" teleport="body">
    <div class="baskets_box f-col w-[100%] h-[100%] over pt-[60rpx] j-s-e pl-[48rpx] pr-[48rpx] bg-[#fff]">
      <div class="f-col f-cc" v-if="selectItem.name != ''">
        <div class="title mb-[20rpx]">{{ selectItem.id == 0 ? $t('新增邀请码') : $t('邀请码') }}</div>
        <div class="pop_item_left1">{{ selectItem.code }}</div>
      </div>
      <div class="f-col">
        <div class="f-row f-a-c mt-[20rpx]">
          <div class="pop_item_left w-[130rpx] text-right mr-[20rpx] f-s">{{ $t('显示名') }}</div>
          <uni-easyinput type="text" :placeholder="$t('输入显示名')" v-model="val" class="mt-[0rpx] mb-[0rpx]" :disabled="selectItem.id != 0" />
        </div>
        <div class="f-row f-a-c mt-[20rpx]">
          <div class="pop_item_left w-[130rpx] text-right mr-[20rpx] f-s">{{ $t('会员类型') }}</div>
          <nut-radio-group v-model="selected[0]" direction="horizontal" :class="selectItem.id != 0 ? 'pointer-events-none' : ''">
            <nut-radio shape="button" label="1"> {{ $t('代理') }}</nut-radio>
            <nut-radio shape="button" label="2"> {{ $t('会员') }}</nut-radio>
          </nut-radio-group>
        </div>
        <div class="f-row f-a-c mt-[20rpx]">
          <div class="pop_item_left w-[130rpx] text-right mr-[20rpx] f-s">{{ $t('会员返水') }}</div>
          <uni-easyinput type="text" :placeholder="$t('输入返水')" v-model="rate" class="mt-[0rpx] mb-[0rpx]" :disabled="true" />
        </div>
        <div class="f-row f-a-c mt-[20rpx]">
          <div class="pop_item_left w-[130rpx] text-right mr-[20rpx] f-s">{{ $t('下级返水') }}</div>
          <uni-data-select placement="top" :localdata="actions" v-model="selectRebateValue" :disabled="selectItem.id != 0" :clear="false"></uni-data-select>
        </div>
        <div class="flex items-center mt-[20rpx]" v-if="selectItem.id != 0">
          <!-- 左边 label -->
          <div class="w-[130rpx] text-right mr-[20rpx] whitespace-nowrap pop_item_left">
            {{ $t('邀请链接') }}
          </div>

          <!-- 中间文字：省略号 -->
          <div class="flex-1 truncate border-[#e5e5e5] border-1 fz-12 p-[10rpx] rounded-[8rpx]">
            {{ textToCopy }}
          </div>

          <!-- 右边 icon -->
          <nut-icon name="link" class="ml-[10rpx] flex-shrink-0 whitespace-nowrap" @tap="copyToClipboard" />
        </div>
      </div>
      <div class="f-row pb-[60rpx] pt-[60rpx]">
        <div class="cancel mr-[20rpx]" @tap.stop="clickCancel">{{ $t('取消') }}</div>
        <nut-button type="primary" class="enter" @tap.stop="clickSubmit">{{ $t('保存') }}</nut-button>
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
