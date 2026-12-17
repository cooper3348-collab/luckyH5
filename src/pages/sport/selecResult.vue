<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { queryMatchByRecommend, type ListItem } from '@/api/fb';
// import { showToast, useCurrentLang } from 'vant';
// const vantLang = useCurrentLang();
import { getLangApi, t } from '@/i18n';
import dayjs from 'dayjs';
import { LanguageTypeJSON } from '@/api/enum';
import { goRoute } from '@/utils/route';
// import { LanguageTypeJSON } from '@/enum/';
// const router = useRouter();
// const route = useRoute();
// 弹窗
const loading = ref(false);
const list = ref(<ListItem[]>[]);
//LanguageTypeJSON[vantLang.value]
const props = defineProps<{ keyword: string }>();
function init() {
  loading.value = true;
  queryMatchByRecommend({
    recommend: props.keyword,
    languageType: LanguageTypeJSON[getLangApi()]
  })
    .then((res) => {
      if (res.data.data) {
        list.value = res.data.data;
      }
      loading.value = false;
    })
    .catch((err) => {
      // showToast(err.message)
      loading.value = false;
    });
}
onMounted(() => init());
</script>

<template>
  <div>
    <div class="commonContent h-[90vh] bg-[#fff] p-r">
      <h4 class="f-row f-cc h-[88rpx] text-[#000] bg-[#eee] p-r w-[100%]">
        {{ keyword || t('搜索') }}
      </h4>
      <div class="p-a right-[10px] top-[10px]" @tap="$emit('close')">
        <nut-icon name="close" custom-color="#000" size="30rpx"></nut-icon>
      </div>
      <scroll-view scroll-y class="h-[calc(100%-188rpx)]">
        <div v-if="list.length > 0">
          <div class="itemCard" v-for="item in list" :key="item.id" @tap="() => goRoute({ url: '/pages/sport/detail', query: { id: item.id } })">
            <div class="title">{{ dayjs.unix(item.bt / 1000).format('MM-DD HH:mm') }}</div>
            <div class="text1">{{ item.lg.na }}</div>
            <div class="text2">{{ item.nm }}</div>
          </div>
        </div>
        <nut-empty v-else-if="!loading" />
      </scroll-view>
      <!-- </nut-list> -->
    </div>
  </div>
</template>

<style lang="scss" scoped>
.itemCard {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
  line-height: 44rpx;

  .title {
    font-weight: bold;
    font-size: 36rpx;
  }

  .text1 {
    font-size: 24rpx;
  }

  .text2 {
    font-weight: bold;
  }
}
</style>
