<script setup lang="ts">
import { t } from '@/i18n';
import AddInvitation from './add.vue';
import AddInvitationUser from './addInvitationUser.vue';
import { ref } from 'vue';
import { goRoute } from '@/utils/route';
const selectItem = ref({
  name: '',
  code: '',
  id: 0,
  SubRebate: 0,
  typ: 2
});
const showAdd = ref(false);
const showAddUser = ref(false);
const items = [
  {
    title: t('新增邀请码'),
    label: 'add'
  },
  {
    title: t('邀请码'),
    label: 'invitationCode'
  },
  {
    title: t('团队成员'),
    label: 'termMemberList'
  },
  {
    title: t('团队报表'),
    label: 'termCommission'
  },
  {
    title: t('开户中心'),
    label: 'addInvitationUser'
  }
];

const goFeat = (module: string) => {
  if (module === 'add') {
    showAdd.value = true;
  } else if (module == 'addInvitationUser') {
    showAddUser.value = true;
  } else {
    goRoute({
      url: '/pages/me/term/' + module
    });
    // router.push({
    //     name: module
    // });
  }
};
</script>

<template>
  <div class="commonContent">
    <!-- <van-nav-bar :title="t('我的团队')" fixed placeholder left-arrow @tap-left="() => router.back()"
            :border="false" /> -->
    <div class="bg-white text-left commonPad">
      <nut-cell
        title=""
        v-for="(item, index) in items"
        :key="index"
        is-link
        class="border-b border-[#eee] pt-[48rpx] pb-[48rpx]"
        @tap="() => goFeat(item.label)"
      >
        <template #title>
          <div class="flex items-center">
            <div class="listText">{{ $t(item.title) }}</div>
          </div>
        </template>
      </nut-cell>
    </div>
    <AddInvitation :select-item="selectItem" v-model:show="showAdd" />
    <AddInvitationUser v-model:show="showAddUser" />
  </div>
</template>

<style lang="scss" scoped>
.topTitle {
  margin-bottom: 16rpx;

  .bigText {
    font-size: 40rpx;
    color: var(--theme-color, #0c186c);
    margin-bottom: 16rpx;
  }

  .logText {
    color: rgb(102, 102, 102);
    font-size: 24rpx;
    line-height: 44rpx;
  }
}

.listText {
  color: rgb(51, 51, 51);
  font-size: 28rpx;
  margin-left: 20rpx;
}

.listRight {
  color: rgb(51, 51, 51);
  font-size: 24rpx;
}

.commonText {
  font-size: 36rpx;
  margin-bottom: 16rpx;
  line-height: 108rpx;
  color: rgb(51, 51, 51);
  margin-left: 30rpx;
}

.commonPad {
  margin-bottom: 16rpx;
}

.dark {
  img {
    filter: invert(78%) sepia(9%) saturate(1139%) hue-rotate(1deg) brightness(84%) contrast(86%);
  }

  .commonContent {
    background-color: #31343b;

    .commonPad {
      background-color: #31343b;

      .commonText {
        color: #b7bbcc;
      }

      .listText {
        color: #fff;
      }

      .listRight {
        color: #b7bbcc;
      }
    }

    .topTitle {
      .bigText {
        color: #b9a37a;
      }

      .logText {
        color: #b7bbcc;
      }
    }

    .van-cell {
      background-color: #202125;
    }
  }
}

.dark_green {
  img {
    filter: invert(57%) sepia(5%) saturate(7014%) hue-rotate(26deg) brightness(105%) contrast(106%);
  }

  .commonContent {
    background-color: #31343b;

    .commonPad {
      background-color: #31343b;

      .commonText {
        color: #b7bbcc;
      }

      .listText {
        color: #fff;
      }

      .listRight {
        color: #b7bbcc;
      }
    }

    .topTitle {
      .bigText {
        color: #c9fc01;
      }

      .logText {
        color: #b7bbcc;
      }
    }

    .van-cell {
      background-color: #202125;
    }
  }
}
</style>
