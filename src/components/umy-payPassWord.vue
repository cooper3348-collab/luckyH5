<template>
  <view class="pay-password-wrapper " :class="isPop ? '' : 'unipop'">
    <view class="cnt pb-[40rpx]">
      <!-- 顶部标题区域 -->
      <view class="password-header">
        <view class="close" @tap.stop="$emit('close')">
          <uni-icons type="closeempty" color="#000 !important" size="40rpx" />
        </view>

        <text class="title">
          {{ rechargeTitle }}
        </text>
        <text class="desc">{{ rechargeDesc }}</text>
        <text class="amount">{{ rechargeAmount }}</text>
      </view>

      <!-- 6位密码输入框区域 -->
      <view class="password-input-box">
        <!-- <UmyPassword ref="password" :placeholder="placeholder" v-model="password" show-tips :tips="payTips"
          class="password-item" v-if="payTips" />
        <UmyPassword ref="password" :placeholder="placeholder" v-model="password" class="password-item" v-else /> -->
        <view v-for="(item, index) in 6" :key="index" class="password-item"
          :class="{ active: index < password.length }">
          <text v-if="index < password.length" class="dot">{{ $t('●') }}</text>
        </view>
      </view>
      <!-- <view class="f-row fz-16  w-[100%]" style="padding: 0 50rpx;">
        <view class="flex-1 text-[#606060] text-center bg-[#eef0f8] pt-[33rpx] pb-[30rpx]" @tap.stop="showTopUp=false">{{$t('取消')}}</view>
        <button class="flex-1 text-[white] text-center bg-[var(--theme-color)] pt-[3rpx] pb-[0rpx]"
          @tap.stop="() => { handleConfirm() }">{{ $t('确认') }}</button>
      </view> -->
    </view>

    <!-- 数字键盘区域 -->
    <view class="number-keyboard">
      <view class="left">
        <view v-for="(num, index) in keyboardList" :key="index" class="key-item" @tap.stop="handleKeyClick(num)">
          <text>{{ num }}</text>
        </view>
      </view>
      <view class="right">
        <view v-for="(num, index) in keyboardList2" :key="index" class="key-item"
          :class="{ confirm: num === 'confirm', delete: num === 'del' }" @tap.stop="handleKeyClick(num)">
          <text v-if="num === 'confirm'" class="confirm-text">{{ $t('确认') }}</text>
          <text v-if="num === 'del'" class="del-text">
            <uni-icons type="arrow-left" color="#000 !important" size="40rpx" />
          </text>
        </view>
      </view>

    </view>
  </view>
</template>

<script>
import { t } from "@/i18n";
import UmyPassword from "@/components/umy-password.vue";
import { pwdCfg } from '@/api/user';
export default {
  components: {
    UmyPassword
  },
  name: 'PayPasswordInput',
  props: {
    // 充值金额（外部传入）
    rechargeAmount: {
      type: [String, Number],
      default: t('￥20')
    },
    isPop: {
      type: Boolean,
      default: false
    },
    // 充值描述（外部传入）
    rechargeDesc: {
      type: String,
      default: t('代充钱包充值***')
    },
    // 充值标题（外部传入）
    rechargeTitle: {
      type: String,
      default: t('请输入支付密码')
    }
  },
  data() {
    return {
      // 已输入密码
      password: '',
      // 数字键盘布局（空字符为占位）
      keyboardList: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      keyboardList2: ['del', 'confirm'],
      payTips: '',
      placeholder: ''
    };
  },
  watch: {
    // 监听密码长度，6位时自动触发确认（可选）
    password(newVal) {
      if (newVal.length === 6) {  // 改为6位触发
        // 可自动触发确认，也可让用户手动点确认
        // this.handleConfirm();
      }
    }
  },
  created() {
    // this.getPwdCfg()
  },
  methods: {
    getPwdCfg() {
      pwdCfg({ Typ: 2 }).then((res) => {

        if (res.Limit == 2) {
          this.payTips = res;
          const tipsList = ['<t=密码长度应为{minLength}到{maxLength}位', '<t=包含大小写', '<t=包含数字', '<t=包含特殊字符', '<t=包含字母'];
          const tipsData = []
          if (res.CharNum > 0) {
            tipsData.push(t(tipsList[0], { minLength: res.CharNum, maxLength: 20 }));
          }

          if (res.LcFlag) {
            tipsData.push(t(tipsList[4]));
          } else if (res.LetterFlag) {
            tipsData.push(t(tipsList[1]));
          }

          if (res.NumFlag) {
            tipsData.push(t(tipsList[2]));
          }

          if (res.SpecialLetterFlag) {
            tipsData.push(t(tipsList[3]));
          }
          this.payPlaceholder = tipsData.join(",")

        } else {
          this.placeholder = t('请输入至少6位提现密码')
        }

      });
    },
    // 键盘点击事件
    handleKeyClick(val) {
      switch (val) {
        case 'del': // 删除键
          this.password = this.password.slice(0, -1);
          break;
        case 'confirm': // 确认键
          this.handleConfirm();
          break;
        case '': // 空白占位符
          break;
        default: // 数字键
          if (this.password.length < 6) {  // 限制6位输入
            this.password += val;
          }
      }
    },
    // 确认密码
    handleConfirm() {
      // if (!this.payTips) {
      //   if (this.password.length < 6) {  // 校验6位密码
      //     uni.showToast({
      //       title: t('请输入至少6位密码'),
      //       icon: 'none',
      //       duration: 1500
      //     });
      //     return;
      //   }
      // }

      // console.log(this.$refs.password)
      // if (this.$refs.password.evaluate.addclass) {
      //   return
      // }
      if (this.password.length !== 6) {  // 校验6位密码
        uni.showToast({
          title: t('请输入完整6位密码'),
          icon: 'none',
          duration: 1500
        });
        return;
      }
      // 向父组件传递密码
      this.$emit('confirm', this.password);
      // 清空密码（根据业务需求）
      // this.password = '';
    },
    // 重置密码（供父组件调用）
    resetPassword() {
      this.password = '';
    }
  }
};
</script>

<style scoped lang="scss">
.pay-password-wrapper {
  // width: 100%;
  // background: #fff;
  // padding: 40rpx 30rpx 20rpx;
  // box-sizing: border-box;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: var(--nut-overlay-bg-color, rgba(0, 0, 0, 0.7));
  // background: #fff;
  border-radius: 16rpx 16rpx 0 0;
  padding: 40rpx 30rpx;
  box-sizing: border-box;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;

  .cnt {
    width: 80%;
    background-color: #fff;
    position: absolute;
    left: 10%;
    top: 50%;
    transform: translateY(-100%);
    // top: 200rpx;
    border-radius: 20rpx;
  }

  // 顶部标题样式
  .password-header {
    text-align: center;
    padding-top: 30rpx;
    margin-bottom: 60rpx;
    position: relative;

    .close {
      position: absolute;
      right: 40rpx;
      top: 32rpx;
    }

    .title {
      font-size: 32rpx;
      color: #333;
      display: block;
      margin-bottom: 20rpx;
    }

    .desc {
      font-size: 28rpx;
      color: #999;
      display: block;
      margin-bottom: 10rpx;
    }

    .amount {
      font-size: 48rpx;
      color: #333;
      font-weight: bold;
      display: block;
    }
  }


  // 密码输入框样式（适配6个输入框）
  .password-input-box {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 50rpx;
    padding: 0 50rpx;

    .password-item {
      flex: 1; // 微调宽度，适配6个输入框
      height: 70rpx;
      // border: 1px solid #E5E5E5;
      background: #f1f1f1;
      border-radius: 10rpx;
      margin: 0 6rpx; // 减小间距，适配6个输入框
      display: flex;
      justify-content: center;
      align-items: center;

      &.active {
        // border-color: #E64340;
      }

      .dot {
        font-size: 36rpx;
        color: #333;
      }
    }
  }

  $margin: 15rpx;

  // 数字键盘样式
  .number-keyboard {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    position: absolute;
    bottom: 0;
    left: 0;
    background-color: #efefef;

    padding: $margin 0;

    .left {
      display: flex;
      flex-wrap: wrap;
      width: 78%;
      padding-left: $margin;
      box-sizing: border-box;
      // padding-right: 10rpx;
    }

    .right {
      width: 22%;
      // padding-left: 10rpx;
      padding-right: $margin;
    }

    .right {
      display: flex;
      flex-direction: column;
    }

    .key-item {
      width: calc(33.3% - $margin);
      height: 80rpx;
      display: flex;
      justify-content: center;
      align-items: center;
      box-sizing: border-box;
      background-color: #fff;
      border-radius: 4rpx;
      margin-bottom: $margin;
      margin-right: $margin;

      &:nth-child(3n) {
        margin-right: 0;
      }

      &:nth-last-child(1) {
        width: calc(100% - $margin);
        margin-bottom: 0;
        margin-right: 0rpx;
      }

      &.empty {
        border: none;
      }

      .num-text {
        font-size: 40rpx;
        color: #333;
      }

      .arrow-container {
        /* 容器样式（白色背景+边框） */

      }

      .arrow-left {}


      // 删除键样式
      &.delete {

        width: 100%;

        .del-text {
          font-size: 36rpx;
          color: #666;
        }
      }

      // 确认键样式
      &.confirm {
        flex: 1;
        background: #8f2cf5;
        width: 100%;

        .confirm-text {
          font-size: 32rpx;
          color: #fff;
        }
      }
    }
  }
}

.orange .key-item.confirm {
  background: #fc5800 !important;
}
</style>
