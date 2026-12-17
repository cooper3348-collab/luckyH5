<template>
  <div class="p-r linePhoto">
    <div v-if="item.Content.messageType === 'video'" class="w-[240rpx] h-[120rpx] rounded-[20rpx] bg-[#aaa5] f-col f-cc">
      <umy-img src="@/static/chat/video.svg" class="w-[60rpx] h-[60rpx]" />
      <p>{{ $t('点击查看') }}</p>
    </div>
    <umy-loadingimg
      v-else
      lazy-load
      :fit="!isMe ? 'object-fit: contain;object-position: left center;' : 'object-fit: contain;object-position: right center;'"
      :src="imImagSrc(item.Content.message)"
      class="h-[240rpx] w-[550rpx] f-s"
    >

      <template #loading>
        <div class="f-row f-cc w-[100%] h-[100%]">
          <umy-loading />
        </div>
      </template>
    </umy-loadingimg>
  </div>

</template>

<script setup>
import {imgSrc, imImagSrc} from '@/api/axios';

const props = defineProps({
  item: Object,
  isMe: Boolean
});
</script>
<style>
.linePhoto {
  display: flex;
}
</style>
