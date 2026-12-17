<template>
  <uni-easyinput :modelValue="Answer" @update:modelValue="(val) => $emit('update:Answer', val)" :placeholder="$t('验证码')" type="text">
    <template #right>
      <div class="f-row f-a-c h-[100%]">
        <div class="f-row f-cc w-[60rpx]">
          <nut-icon name="refresh2" @tap="getCaptcha" :class="{ 'nut-icon-am-rotate nut-icon-am-infinite': formQuery.loading }"></nut-icon>
        </div>
        <!-- <uni-icons @tap="getCaptcha" type="reload" size="40rpx" color="#fff" class="w-[60rpx]"></uni-icons> -->
        <img :src="formQuery.imgUrl" class="w-[240rpx] h-[100%]" :class="radius"/>
      </div>
    </template>
  </uni-easyinput>
</template>

<script lang="ts">
import { captcha } from '@/api/user';
import { tdGameCaptcha } from '@/api/third';
import { defineComponent, onMounted, reactive, watch } from 'vue';
export default defineComponent({
  props: {
    Answer: {
      type: String,
      required: true
    },
    ID: {
      type: String,
      required: true
    },
    radius: {
      type: String,
      default:'',
    },
    isGame:{
      type: Boolean,
      required: false
    }
  },
  emits: ['update:Answer', 'update:ID', 'netError'],
  setup(props, ctx) {
    const formQuery = reactive({ imgUrl: '', loading: false });
    async function getCaptcha() {
      if (formQuery.loading) return;
      formQuery.loading = true;
      const fun = props.isGame ? tdGameCaptcha : captcha;
      const mCap = await fun();
      if (mCap.status?.Code == 'ES_1000') {
        formQuery.imgUrl = mCap.data?.B64Img;
        ctx.emit('update:ID', mCap.data?.ID || '');
        ctx.emit('update:Answer', '');
      } else if (!mCap.status?.Code || mCap.status.Code === 'ES_9999') {
        ctx.emit('netError');
      }
      formQuery.loading = false;
    }
    watch(
      () => props.ID,
      (newVal) => {
        if (!newVal) {
          getCaptcha();
        }
      }
    );
    onMounted(getCaptcha);

    return {
      formQuery,
      getCaptcha
    };
  }
});
</script>
