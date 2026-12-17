<template>
  <div :class="['line2', { 'mb-[72rpx]': !!item.Content?.quote }]" class="p-r">
    <div class="htmlMsg">
      <!-- 主消息 -->
      <template v-for="(part, i) in mainParts" :key="'main-' + i">
        <span v-if="part.isAt" v-html="part.text"></span>
        <span v-else>{{ part.text }}</span>
      </template>
    </div>

    <!-- 引用消息 -->
    <div
        v-if="!!item.Content?.quote"
        class="max-w-[580rpx] f-s p-a over bottom-[-80rpx] round-[16rpx] px-[16rpx] h-[72rpx] bg-[#fff8] f-row f-a-c j-s-e"
        style="overflow: hidden"
        :class="[isMe ? 'right-[0]' : 'left-[0]']"
        @tap.stop="goViewQuote(item.Content.quote)"
    >
      <p class="f-s">{{ item.Content.quote?.Content?.user?.NickName }}：</p>
      <div class="over f-g min-w-[60px]">
        <div
            v-if="item.Content.quote?.Content?.messageType == 'video'"
            class="w-[64rpx] h-[64rpx] rounded-[20rpx] bg-[#aaa5] f-col f-cc"
        >
          <umy-img src="@/static/chat/video.svg" class="w-[50rpx] h-[50rpx]" />
        </div>
        <div
            v-else-if="item.Content.quote?.Content?.messageType == 'img'"
            class="f-row f-cc w-[100rpx] h-[60rpx] over"
        >
          <umy-loadingimg
              lazy-load
              fit="contain"
              :src="imgSrc(item.Content.quote?.Content?.message)"
              class="w-[100rpx] h-[60rpx] rounded-[20rpx] f-s"
          />
        </div>
        <div class="over text-n-e" v-else>
          <template v-for="(part, i) in quoteParts" :key="'quote-' + i">
            <span v-if="part.isAt" v-html="part.text"></span>
            <span v-else>{{ part.text }}</span>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup >

import {imgSrc} from "@/api/axios";
import { computed } from 'vue';
const props = defineProps({
  item: Object,
  isMe: Boolean
})
const emits = defineEmits(['viewQuote'])

function goViewQuote(item) {
  emits('viewQuote', item)
}

/**
 * 把 message 拆分成纯文本 + at 部分
 */
function splitMessage(message = '') {
  const regex = /<span class="at">.*?<\/span>/g
  const result = []
  let lastIndex = 0
  let match

  while ((match = regex.exec(message)) !== null) {
    // 普通文本
    if (match.index > lastIndex) {
      result.push({ isAt: false, text: message.slice(lastIndex, match.index) })
    }
    // at 部分
    result.push({ isAt: true, text: match[0] })
    lastIndex = regex.lastIndex
  }

  // 结尾剩余部分
  if (lastIndex < message.length) {
    result.push({ isAt: false, text: message.slice(lastIndex) })
  }

  return result
}

// 主消息 parts
const mainParts = computed(() => splitMessage(props.item.Content?.message))
// 引用消息 parts
const quoteParts = computed(() => splitMessage(props.item.Content?.quote?.Content?.message))
</script>>
<style lang="scss" scoped>
.line2 {
  min-height: 76rpx;
  line-height: 76rpx;
  border-radius: 12rpx;
  background-color: var(--theme-n-color-2, #ffffff);
  color: var(--theme-n-color-1, #000000);
  padding: 0 16rpx;
  display: inline-block;
  .htmlMsg {
    display: inline-block;
    word-break: break-all;
    padding: 16rpx;
    line-height: 1.4;
    :deep() {
      .at {
        color: rgb(76, 158, 234);
      }
    }
  }
}
</style>
