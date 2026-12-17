<template>
  <div class="f-col umy-password" :class="evaluate.addclass">
    <view v-if="isDisableClick" @tap="clickView">
      <uni-easyinput v-bind="$attrs" v-model="password" :focus="false" :type="showPassword ? 'text' : 'password'"
        :prefixIcon="prefixIcon" autocomplete="off" type="password" :maxlength="maxLength" :placeholder="placeholder"
        :clearable="false" :passwordIcon="false" class="pointer-events-none">
        <template #right>
          <!-- 开启密码时显示小眼睛 -->
          <view class="px-[10rpx]" @tap.stop="() => { showPassword = !showPassword }">
            <uni-icons v-if="password" class="content-clear-icon  pointer-events-auto"
              :type="showPassword ? 'eye-slash-filled' : 'eye-filled'" :size="22" :color="'#c0c4cc'"></uni-icons>
          </view>
          <view class="px-[10rpx]" @tap.stop="() => { password = '' }">
            <uni-icons v-if="password" class="content-clear-icon pointer-events-auto" type="clear" :size="24"
              :color="'#c0c4cc'"></uni-icons>
          </view>
        </template>
      </uni-easyinput>
    </view>
    <uni-easyinput v-else v-bind="$attrs" v-model="password" @focus="showTig = true" @blur="showTig = false"
      :focus="false" :prefixIcon="prefixIcon" autocomplete="off" type="password" :maxlength="maxLength"
      :placeholder="placeholder" />
    <div class="f-col tips f-a-c w-[100%] pt-[10rpx]" v-if="showTips && showTig">
      <nut-progress :percentage="evaluate.plan" :show-text="false" stroke-color="var(--theme-focus-color)"
        stroke-width="6">
      </nut-progress>
      <div class="f-row f-a-e w-[100%] fz-10 text-[var(--theme-n-color-4)] pt-[4rpx]" v-for="tig in evaluate.tipsData"
        :key="tig.msg">
        <checkbox class="fz-12" color="#fff" style="pointer-events: none" :checked="tig.bool" />
        <span>{{ $t(tig.msg, tig.nums) }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { t } from '@/i18n';
import { defineComponent, computed, ref, type PropType } from 'vue';
import type { IPwdCfgInfo } from '@/api/user';
type PasswordStrength = {
  level?: '<t=较弱' | '<t=中等' | '<t=强大';
  addclass: string;
  plan: number;
  tipsData: { msg: string; bool: boolean; nums?: any }[];
};

export default defineComponent({
  props: {
    isPayPassWord: {
      type: Boolean,
      default: false
    },
    isDisableClick: {
      type: Boolean,
      default: false
    },
    modelValue: {
      type: String,
      default: ''
    },
    repeatModelValue: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: () => t('请输入密码')
    },
    prefixIcon: {
      type: String,
      default: ''
    },
    showTips: {
      type: Boolean,
      default: false
    },
    tips: {
      type: Object as PropType<IPwdCfgInfo>,
      default: () => ({
        CharNum: 6, //最少密码长度
        LetterFlag: false, //需要字母
        LcFlag: false, //同时需要大小写
        NumFlag: false, //需要数字
        SpecialLetterFlag: false //特殊字符
      })
    },
    maxLength: {
      type: Number,
      default: 20
    }
  },
  emits: ['update:modelValue', 'disableClick'],
  setup(props, context) {
    const password = computed({
      get: () => props.modelValue || '',
      set: (v) => context.emit('update:modelValue', v)
    });
    const showTig = ref();
    const showPassword = ref(false);
    // 生成最终提示列表
    const tipsList = ['<t=密码长度应为{minLength}到{maxLength}位', '<t=包含大小写', '<t=包含数字', '<t=包含特殊字符', '<t=包含字母'];

    function evaluatePassword(password: string): PasswordStrength {
      let addclass = '';
      let level: '<t=较弱' | '<t=中等' | '<t=强大' | undefined;
      const tipsData = [];
      // 提现密码6为纯数字
      const payPasswordValid = /^[0-9]{6}$/.test(password);
      // 长度范围
      const lengthValid = password.length >= props.tips.CharNum && password.length <= 20;
      // 至少一个大小写字母
      const hasLetter1 = /[a-z]/.test(password) && /[A-Z]/.test(password);
      const hasLetter2 = /[a-z]/.test(password) || /[A-Z]/.test(password);
      // 包含数字
      const hasNumber = /[0-9]/.test(password);
      // 包含一个非字母数字的字符
      const hasSpecial = /[^A-Za-z0-9]/.test(password);
      // 满足基本要求后，判断强度
      if (props.isPayPassWord && props.tips.Limit == 2) {
        tipsData.push({ msg: '<t=密码应为6位纯数字', bool: payPasswordValid });
      } else {
        if (props.tips.CharNum > 0) {
          tipsData.push({ msg: tipsList[0], bool: lengthValid, nums: { minLength: props.tips.CharNum, maxLength: props.maxLength } });
        }

        if (props.tips.LcFlag) {
          tipsData.push({ msg: tipsList[1], bool: hasLetter1 });
        } else if (props.tips.LetterFlag) {
          tipsData.push({ msg: tipsList[4], bool: hasLetter2 });
        }

        if (props.tips.NumFlag) {
          tipsData.push({ msg: tipsList[2], bool: hasNumber });
        }

        if (props.tips.SpecialLetterFlag) {
          tipsData.push({ msg: tipsList[3], bool: hasSpecial });
        }
      }

      if (tipsData.length > 0 && tipsData[0].bool) {
        if (tipsData.filter((x) => x.bool).length == tipsData.length) {
          level = '<t=强大';
          addclass = 'suc';
        } else if (tipsData.filter((x) => x.bool).length == Math.max(0, tipsData.length - 1)) {
          level = '<t=中等';
          addclass = 'win';
        } else if (tipsData.filter((x) => x.bool).length >= 0) {
          level = '<t=较弱';
          addclass = typeof showTig.value == 'undefined' ? '' : 'err';
        }
      } else {
        return {
          tipsData,
          addclass: props.modelValue.length > 0 ? 'err' : showTig.value == true ? 'suc' : '',
          plan: props.modelValue.length > 0 ? 20 : 0
        };
      }

      return {
        level,
        plan: (tipsData.filter((x) => x.bool).length * 100) / tipsData.length,
        tipsData,
        addclass: props.repeatModelValue != '' && props.repeatModelValue != password ? 'err' : props.showTips ? addclass : showTig.value ? 'suc' : ''
      };
    }

    return {
      showTig,
      password,
      tipsList,
      showPassword,
      clickView: () => {
        context.emit('disableClick', '')
      },
      evaluate: computed(() => evaluatePassword(password.value))
    };
  }
});
</script>

<style lang="scss" scoped>
.umy-password {
  --theme-focus-color: var(--theme-n-color-5);

  &.err {
    --theme-focus-color: var(--theme-color-4);
  }

  &.win {
    --theme-focus-color: var(--theme-color-5);
  }

  &.suc {
    --theme-focus-color: var(--theme-color-1);
  }
}

.orange .umy-password :deep(.uni-icons) {
  color: #c2bcb9 !important;
}
</style>
