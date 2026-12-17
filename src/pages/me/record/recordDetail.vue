<script setup lang="ts">
import { onMounted, ref } from 'vue';
// import { getNoticeList, INoticeData } from "@/api/user";
import dayjs from 'dayjs';
import { goRoute } from '@/utils/route';
// import { t } from '@/lang/index'

const props = defineProps({
  matchResultDetail: {
    type: Object,
    default: () => ({})
  }
});
// const detailData: any = ref({});

const goDetail = (id: number) => {
  // uni.showModal({
  //   title: '提示',
  //   content: '跳转原本的sport-detail (未做)' + id,
  //   showCancel: false
  // });
  goRoute('/pages/sport/detail', { id });
};

const getResult = (item: any, type: number) => {
  const obj1: any = {
    1: 1002,
    3: 3003,
    5: 5003,
    7: 7003
  };
  const obj2: any = {
    1: 1003,
    3: 3004,
    5: 5005,
    7: 7012
  };
  let val = 0;
  if (type === 1) {
    val = obj1[item.sid];
  } else {
    val = obj2[item.sid];
  }

  const findItem = item.nsg?.find((child: any) => child.pe === val);
  return findItem || { sc: ['-', '-'] };
};
</script>

<template>
  <div class="p-a card_content w-[100%] fz-14">
    <p class="py-[20rpx] w-[100%] fz-16 text-center text-[32rpx]">
      {{ matchResultDetail.title }}
    </p>
    <div class="p-a right-[30rpx] top-[20rpx]">
      <nut-icon name="close" size="32rpx" @tap="$emit('close')" />
    </div>
    <div class="cardPad">
      <div class="cardTitle">
        <nut-row>
          <nut-col span="8" class="title">{{ matchResultDetail.title }}</nut-col>
          <nut-col span="5" class="textTh">{{ $t('上半场') }}</nut-col>
          <nut-col span="5" class="textTh">{{ $t('下半场') }}</nut-col>
          <nut-col span="6" class="textTh">{{ $t('开赛时间') }}</nut-col>
        </nut-row>
      </div>
      <div class="line" v-for="item in matchResultDetail.list" :key="item.id" @tap="goDetail(item.id)">
        <nut-row>
          <nut-col span="8">
            <div v-for="child in item.ts" :key="child.id">{{ child.na }}</div>
          </nut-col>
          <nut-col span="5">
            <div class="num" v-for="child in getResult(item, 1)?.sc || []" :key="child">{{ child }}</div>
          </nut-col>
          <nut-col span="5">
            <div class="num" v-for="child in getResult(item, 2)?.sc || []" :key="child">{{ child }}</div>
          </nut-col>
          <nut-col span="6">
            <div>
              <span class="time">{{ dayjs.unix(item.bt / 1000).format('YYYY-MM-DD HH:mm') }}</span>
              <nut-icon name="arrow-right" />
            </div>
          </nut-col>
        </nut-row>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dark {
  .card_content {
    background-color: #202125;
  }
  .cardPad {
    background-color: #31343b;
    color: #fff;
    .textTh {
      color: #fff;
    }
  }
}
.dark_green {
  .card_content {
    background-color: #202125;
  }
  .cardPad {
    background-color: #31343b;
    color: #fff;
    .textTh {
      color: #fff;
    }
  }
}
.card_content {
  background-color: rgb(238, 238, 238);
  padding-bottom: 20rpx;
  height: 100%;
}

.cardPad {
  background-color: #fff;
  padding: 24rpx 20rpx;
  margin: 20rpx 0;

  .cardTitle {
    line-height: 40rpx;
    padding-bottom: 16rpx;
  }

  .title {
    font-weight: bold;
  }

  .textTh {
    font-size: 24rpx;
    color: rgb(153, 153, 153);
    text-align: center;
  }

  .line {
    border-top: 2rpx solid rgb(238, 238, 238);
    padding: 16rpx 0;
    .num {
      text-align: center;
    }

    .time {
      color: rgb(153, 153, 153);
    }
  }
}
</style>
