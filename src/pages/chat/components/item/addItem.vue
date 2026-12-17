<template>
  <div class="w_100 f-row f-a-c j-s-e pl-[30rpx] pr-[30rpx] bsall h-[110rpx] ">
    <div class="f-row f-a-c">
      <umy-avatar />
      <div class="name ml-[20rpx]">{{ mUser.user.NickName }}</div>
    </div>
    <div class="f-row f-cc">
      <nut-popover placement="bottom-end" v-model:visible="showPopover" :list="actions" @choose="onSelect" :offset="[0,-40]">
        <template #reference>
          <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g clip-path="url(#a6wsmq6mla)">
              <path d="M12 24.5c6.627 0 12-5.373 12-12S18.627.5 12 .5 0 5.873 0 12.5s5.373 12 12 12z" fill="var(--theme-color, #0c186c)" />
              <path d="M17 12.5H7M12 7.5v10" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </g>
            <defs>
              <clipPath id="a6wsmq6mla">
                <path fill="#fff" transform="translate(0 .5)" d="M0 0h24v24H0z" />
              </clipPath>
            </defs>
          </svg>
        </template>
      </nut-popover>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router';
import { computed, ref } from 'vue';
import {t} from "@/i18n";
import { useUser,useChat } from '@/store';
import UmyAvatar from "@/components/umy-avatar.vue";

const showPopover = ref(false);
const mChat = useChat();
const actions = computed<{ name: string; value: number }[]>(() => {
  const data = [
    { name: t('添加微友'), value: 1 },
    { name: t('添加微群'), value: 2 }
  ];
  if (mChat.createGroup) {
    data.push({
      name: t('创建微群'),
      value: 3
    });
  }
  return data;
});

const mUser = useUser();
const router = useRouter();
function onSelect(item: any) {
  console.log(item);
  switch (item.value) {
    case 1:
      router.push({ name: 'chat-add' });
      break;
    case 2:
      router.push({ name: 'chat-add', query: { typ: 'array' } });
      break;
    case 3:
      router.push({ name: 'chat-creactgroup' });
      break;
  }
}
</script>

<style scoped lang="scss">
.dark {
  .bsall {
    background-color: #31343b;
    color: #fff;
  }
  svg {
    filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
  }
}
.dark_green {
  .bsall {
    background-color: #31343b;
    color: #fff;
  }
  svg {
    filter: invert(97%) sepia(75%) saturate(7287%) hue-rotate(13deg) brightness(99%) contrast(106%);
  }
}
.bsall {
  background-color: #fff;
}
</style>
