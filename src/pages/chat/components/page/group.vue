<template>
  <view class="w_100 f-col pb-[120rpx]">
    <nut-swipe ref="swipeCellRef" v-for="chat in share?mChat.getGroupChats.filter(x=>x.BShare):mChat.getGroupChats" :key="chat.Code">
      <Item
        :src="chat.AvatarUrl"
        @tap.stop="share ? null : goToPage(chat)"
        :name="chat.Name + (!chat.UserNum || !chat.ShowGroupUserCnt ? '' : ' (' + chat.UserNum + ')')"
      >
        <template v-if="chat.Banned && share">
          {{ $t('禁言中') }}
        </template>
        <template v-else-if="share">
          <slot name="share" :item="chat">
            <nut-button
              type="primary"
              class="share_box"
              @tap.stop="
                goReplace('/pages/chat/chat',{
                    share: 'share',
                    Code: chat.Code
                  })
              "
            >
              {{ $t('分享') }}
            </nut-button>
          </slot>
        </template>
      </Item>
    </nut-swipe>

    <view class="f-row f-cc fz-14 mt-[24rpx] text-[#888]" v-if="!share">
      {{ mChat.Counts.groupChat.all }}{{ $t('个群聊') }}
      <b class="ml-[20rpx]" @tap.stop="addFriend" v-show="mChat.Counts.groupChat.all > mChat.getGroupChats.length"> ({{ $t('获取更多') }}) </b>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { t } from '@/i18n';
import { useChat } from '@/store';
import { Item } from '..';
import { onMounted, reactive, ref } from 'vue';
import {goReplace, goRoute} from '@/utils/route';
const props = defineProps<{ share?: true }>();
const swipeCellRef = ref();
const mChat = useChat();

function addFriend() {
  if (mChat.getGroupChats.length < mChat.Counts.groupChat.all) {
    mChat.apiGroupList({ Idx: mChat.Counts.groupChat.idx + 1 });
  }
}
const showCodes = reactive<{ [k: string]: true }>({});
const goToPage = (item: any) => {
  // mChat.ws?.close();
  mChat.loadGroupExtraInfo([item])
  goRoute({ url: '/pages/chat/chat', query: { Background: item.Background, Code: item.Code, Name: item.Name || t('公共聊天室'), Type: 'group' } });
};

onMounted(async () => {
  // if (!localStorage.getItem('swipeCellRefState') && !props.share) {
  //   setTimeout(() => {
  //     swipeCellRef.value[0].open();
  //     localStorage.setItem('swipeCellRefState', '1');
  //     showDialog({ title: t('操作提醒'), message: t('可左滑动进行操作'), className: 'PBOX bsall', overlay: false });
  //   }, 1e3);
  // }
  // mChat.apiGroupList({ Idx: 1 });

  if (mChat.groupChat.length == 0) {
    mChat.apiGroupList({ Idx: 1 }).then();
  }
});
</script>

<style scoped lang="scss">
.share_box {
  line-height: 60rpx;
  height: 30rpx;
  font-size: 24rpx;
}
</style>
