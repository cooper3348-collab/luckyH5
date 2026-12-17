<script setup lang="ts">
import { onMounted, ref, computed, nextTick } from 'vue';
import { useUser } from '@/store';
import { getSystemConfig, invitationRcdTotal } from '@/api/user';
import { getInviteConfigList, getUserInviteInfo } from '@/api/user';
import { t } from '@/i18n';
import QueryString from 'qs';
import { baseUrl } from '@/api/axios';
const copy = (data: string) => {
  uni.setClipboardData({
    data,
    showToast: true
  });
};

const show = ref(false);
const userStore = useUser();

const detailData = ref({
  Level1Count: 0, // 一级会员数量
  Level1Kickback: '', // 一级会员佣金
  Level2Count: 0, // 二级会员数量
  Level2Kickback: '', // 二级会员佣金
  SpreadCode: '',
  AppURL: ''
});

const textToCopy = computed(() => {
  const destination = {
    name: 'register',
    query: { uid: userStore.user.Id }
  };

  // #ifdef H5
  return baseUrl + '/#/' + destination.name + '?' + QueryString.stringify(destination.query);
  // #endif

  // #ifdef APP-PLUS
  if (detailData.value.AppURL == '') {
    // 获取准备跳转的完整路径
    return baseUrl + '/#/' + destination.name + '?' + QueryString.stringify(destination.query);
  } else {
    return detailData.value.AppURL + '/' + destination.name + '?' + QueryString.stringify(destination.query);
  }
  // #endif

});

const copyToClipboard = () => {
  copy(textToCopy.value);
};
const invitationRcd = ref<{
  Commission1: string;
  Commission2: string;
}>();
const container = ref<HTMLDivElement>();
onMounted(() => {
  getUserInviteInfo({}).then((res) => {
    detailData.value = res.data;
  });
  invitationRcdTotal().then((x) => {
    if (x.status.Code == 'ES_1000') invitationRcd.value = x.data;
  });
});

const goPage = (name: string, title: string) => {
  // router.push({ name });
  uni.navigateTo({
    url: `/pages/me/menu?name=${name}&title=${title}`
  });
};

const inviteConfig = ref<any[]>([]);
getInviteConfigList().then((x) => {
  console.log(x);
  if (x?.status?.Code == 'ES_1000') {
    inviteConfig.value = (x?.data?.Rows || []).map((x: any) => ({ ...x, FirstLevel: x.FirstLevel * 100, SecondLevel: x.SecondLevel * 100 }));
  }
});
</script>

<template>
  <div class="common—content" ref="container">
    <div class="shareContent">
      <div class="line1">
        <div class="item1" style="background: rgb(246, 190, 70)" @tap="copyToClipboard">
          <div class="icon">
            <nut-icon size="40rpx" name="link" />
          </div>
          <div>{{ $t('复制链接') }}</div>
        </div>
        <div class="item1" style="background: rgb(226, 139, 119)" @tap="show = true">
          <div class="icon">
            <nut-icon size="40rpx" name="scan" />
          </div>
          <div>{{ $t('面对面扫码') }}</div>
        </div>
      </div>
      <div class="shareCard">
        <div class="title" @tap="goPage('memberList', $t('会员列表'))">
          <div class="text">{{ $t('会员列表') }}</div>
          <nut-icon name="right" class="icon" />
        </div>
        <div class="flex" style="justify-content: space-around; height: 220rpx; align-items: center">
          <div>
            <div class="numTitle">{{ $t('一级会员') }}</div>
            <div class="num1">{{ detailData.Level1Count ?? 0 }} {{ $t('人') }}</div>
          </div>
          <div>
            <div class="numTitle">{{ $t('二级会员') }}</div>
            <div class="num1">{{ detailData.Level2Count ?? 0 }} {{ $t('人') }}</div>
          </div>
        </div>
      </div>
      <div class="shareCard">
        <div class="title" @tap="goPage('commission', $t('佣金记录'))">
          <div class="text">{{ $t('本月回馈给您的佣金') }}</div>
          <nut-icon name="right" class="icon" />
        </div>
        <div class="box1">
          <div class="boxCard" style="margin-bottom: 22rpx">
            <div class="numTitle">
              {{ $t('一级佣金') }}
            </div>
            <div class="num2">
              {{ userStore.user.Currency }}
              <span v-numfmt="invitationRcd?.Commission1 ?? 0"></span>
            </div>
          </div>
          <div class="boxCard">
            <div class="numTitle">
              {{ $t('二级佣金') }}
            </div>
            <div class="num2">
              {{ userStore.user.Currency }}
              <span v-numfmt="invitationRcd?.Commission2 ?? 0"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- <div style="padding: 24rpx 16rpx 0">
        <nut-button type="primary" block>{{ $t('了解更多') }}</nut-button>
      </div> -->
      <div class="shareCard">
        <div class="title">
          <div class="text">{{ $t('回馈给您的佣金机制') }}</div>
          <!-- <nut-icon name="arrow" class="icon" /> -->
        </div>
        <div style="text-align: center; color: rgb(153, 153, 153)">
          <nut-row class="commonRow">
            <nut-col span="8">{{ $t('类型') }}</nut-col>
            <nut-col span="8">{{ $t('一级会员') }}</nut-col>
            <nut-col span="8">{{ $t('二级会员') }}</nut-col>
          </nut-row>
        </div>
        <div class="tableArea">
          <nut-row class="commonRow" v-for="config in inviteConfig" :key="config.Name">
            <nut-col span="8">{{ config.TypeName }}</nut-col>
            <nut-col span="8"> <span v-numcomma="config.FirstLevel"></span>%</nut-col>
            <nut-col span="8"> <span v-numcomma="config.SecondLevel"></span>%</nut-col>
          </nut-row>
        </div>
        <div class="remark">
          <div class="title3">{{ $t('备注') }}</div>
          <div class="text3">
            {{
              $t(
                '通过分享方式给好友注册，注册成功且充值之后，只要会员有下注，您就可以获得收益，假如会员下注1000000的有效投注额，马上就有1000000*0.30%=3000额度转入您的会员账号。轻松滑动您的小手，分享您的快乐，既让您的好友享受游戏的乐趣，又可让自己享有快乐的成果。欢迎您的加入！共创双赢！'
              )
            }}
          </div>
        </div>
      </div>
    </div>

    <nut-popup v-model:visible="show">
      <div class="qrCode p-[20rpx] bg-[#fff]">
        <umy-qr :value="textToCopy" size="336rpx" />
      </div>
    </nut-popup>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .shareContent {
    background-color: #31343b;

    .shareCard {
      background-color: #202125;
      color: #fff;

      .tableArea {
        border-top-color: #7e7f83;
      }

      .title {
        border-bottom-color: #7e7f83;
      }
    }
  }
}

.dark_green {
  .shareContent {
    background-color: #31343b;

    .shareCard {
      background-color: #202125;
      color: #fff;

      .tableArea {
        border-top-color: hsl(228, 2%, 50%);
      }

      .title {
        border-bottom-color: #7e7f83;
      }
    }
  }
}

.shareContent {
  padding: 24rpx 20rpx;
}

.line1 {
  display: flex;

  .item1 {
    width: 150rpx;
    height: 150rpx;
    border-radius: 16rpx;
    color: #fff;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-right: 16rpx;
    font-size: 24rpx;

    .icon {
      font-size: 44rpx;
    }
  }
}

.shareCard {
  background-color: #fff;
  border-radius: 16rpx;
  margin-top: 24rpx;

  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 32rpx;
    height: 96rpx;
    padding: 0 20rpx;
    border-bottom: 2rpx solid rgb(238, 238, 238);

    .text {
      font-weight: bold;
    }

    .icon {
      font-size: 28rpx;
    }
  }

  .numTitle {
    color: rgb(153, 153, 153);
    font-size: 24rpx;
  }

  .num1 {
    font-size: 48rpx;
    font-weight: bold;
  }

  .box1 {
    padding: 32rpx 28rpx;

    .boxCard {
      height: 112rpx;
      border: 2rpx solid rgb(238, 238, 238);
      padding: 20rpx 30rpx;
      border-radius: 20rpx;

      .num2 {
        font-weight: bold;
      }
    }
  }

  .tableArea {
    border-top: 2rpx solid rgb(238, 238, 238);
    text-align: center;
  }

  .commonRow {
    height: 84rpx;
    align-items: center;
  }

  .remark {
    padding: 12rpx 20rpx;

    .title3 {
      font-weight: bold;
      font-size: 32rpx;
      margin-bottom: 8rpx;
    }

    .text3 {
      font-size: 24rpx;
      line-height: 40rpx;
    }
  }
}

.qrCode {
  padding: 40rpx;
  border-radius: 20rpx;
}
</style>
