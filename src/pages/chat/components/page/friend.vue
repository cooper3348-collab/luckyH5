<template>
  <view class="w_100 f-col pb-[60px]">
    <view class="searchArea">
      <nut-searchbar v-model="Account" :placeholder="$t('搜索成员账号')" background="#fff" @search="handleSearch">
        <template #leftin>
          <nut-icon name="search2" />
        </template>
      </nut-searchbar>
    </view>

    <nut-swipe ref="swipeCellRef" v-for="chat in mChat.getFriendLists" :key="chat.Account + chat.NickName">
      <Item
        @tap.stop="share ? null : goToPage(chat)"
        :src="chat.Head"
        :name="(chat.NickName || $t('--')) + ` ${chat.Remark ? '（' + chat.Remark + '）' : ''}`"
        :subName="chat.IsUp ? chat.Account : undefined"
        :copy="chat.Account"
      >
        <template v-if="share">
          <slot name="share" :item="chat">
            <nut-button
              type="primary"
              class="share_box"
              @tap.stop="
               goReplace('/pages/chat/chat',{
                    share: 'share',
                    Code: chat.Account,
                    Name: chat.NickName || $t('好友'),
                    Type: 'friend'
                  })
              "
            >
              {{ $t('分享') }}
            </nut-button>
          </slot>
        </template>
      </Item>
      <template #right>
        <nut-button
          :disabled="showAccounts[chat.Account]"
          @tap="delFriendFun(chat.Account)"
          square
          style="height: 100%; background-color: #ee0a24 !important; color: #fff"
          class="f-col f-cc pl10 pr10"
        >
          {{ $t('删除好友') }}
        </nut-button>
      </template>
    </nut-swipe>

    <view class="f-row f-cc fz-14 mt-[24rpx] text-[#888]">
      {{ mChat.Counts.friends.all }}{{ $t('个微友') }}
      <b class="ml-[20rpx]" @tap.stop="addFriend" v-show="mChat.Counts.friends.all > mChat.getFriendLists.length">
        {{ $t('获取更多') }}
      </b>
    </view>
    <nut-dialog ref="dialogRef" @ok="clickOk" />
  </view>
</template>

<script lang="ts" setup>
import { t } from '@/i18n';
import { useChat } from '@/store';
import type { DialogInst } from 'nutui-uniapp';
import { Item } from '..';
import { delFriend } from '@/api/im/friend';
import { onMounted, reactive, ref } from 'vue';
import {goReplace, goRoute} from '@/utils/route';
defineProps<{ share?: true }>();
const dialogRef = ref<DialogInst>();
const swipeCellRef = ref();
const Account = ref('');
const delAccount = ref('');

const mChat = useChat();
function addFriend() {
  if (mChat.getFriendLists.length < mChat.Counts.friends.all) {
    mChat.apiFriends({ Idx: mChat.Counts.friends.idx + 1 });
  }
}
const goToPage = (item: any) => {
  // mChat.ws?.close();
  goRoute({ url: '/pages/chat/chat', query: { Code: item.Account, Name: item.Remark || item.NickName || t('好友'), Type: 'friend' } });
};
const handleSearch = (val: string) => {
  mChat.apiFriends({ Idx: 1, Account: val });
};

onMounted(async () => {
  mChat.apiFriends({ Idx: 1 });
});

const showAccounts = reactive<{ [k: string]: true }>({});
const clickOk = () => {
  delFriend(delAccount.value)
    .then((x) => {
      if (x?.status?.Code == 'ES_1000') {
        mChat.apiFriends({ Idx: 1 });
      }
    })
    .finally(() => {
      delete showAccounts[delAccount.value];
    });
};
function delFriendFun(Account: string) {
  showAccounts[Account] = true;
  delAccount.value = Account;
  dialogRef.value?.showDialog({
    title: t('确认删除好友'),
    content: Account
  });
}
</script>

<style scoped lang="scss">
:deep(.nut-popup) {
  background: var(--theme-n-color-2, #ffffff) !important;
}
:deep(.nut-button--primary) {
  color: var(--theme-txt-color-1, #000000) !important;
}
.share_box {
  line-height: 60rpx;
  height: 60rpx;
  font-size: 12px;
}
.searchArea {
  height: 100rpx;
  align-items: center;
  padding: 0 20rpx;
  background-color: #fff;
}
</style>
