<template>
  <div class="base-dialog-wrap">
    <div class="title">{{ $t('请输入提现密码') }}</div>
    <uni-easyinput style="width: 80%; margin: 0 auto" v-model="WithdrawPass" :placeholder="$t('请输入提现密码')" type="password"/>
    <div class="btns">
      <nut-button type="primary" block class="theme-color" :disabled="WithdrawPass?.length < 6" @tap="onConfirm">
        {{ $t('确定') }}
      </nut-button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';

export default defineComponent({
  emits: ['confirm'],
  setup(props, ctx) {
    const WithdrawPass = ref('');
    function onConfirm() {
      ctx.emit('confirm', WithdrawPass.value);
    }
    return {
      WithdrawPass,
      onConfirm
    };
  }
});
</script>

<style lang="scss" scoped>
.base-dialog-wrap {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  position: relative;

  .title-icon {
    width: 112rpx;
    height: 112rpx;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: -56rpx;
  }

  .title {
    padding: 80rpx 0 40rpx;
    text-align: center;
    font-size: 32rpx;
    color: rgb(51, 51, 51);
    font-weight: 500;
  }

  .content {
    color: rgb(12, 24, 108);
    font-size: 32rpx;
    padding: 0 8rpx;
    text-align: center;
  }

  .btns {
    padding: 60rpx 20rpx 20rpx;
  }
}
button {
  height: 70rpx !important;
  line-height: 70rpx !important;
  font-size: 26rpx;
  margin-bottom: 20rpx !important;
}
</style>
