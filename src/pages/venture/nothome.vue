<template>
  <umy-theme :type="type">
    <view class="f-col over j-s-e h-[var(--layout-page-h)] text-[#000]">
      <Head :title="title" @leftClick="goBack">
        <template #right>
          <view class="text-[#3f4451] fz-15 whitespace-nowrap mr-[27rpx] opacity-0 pointer-events-none">
            {{ t('合营制度') }}
          </view>
        </template>
      </Head>
      <view class="f-g p-r">
        <scroll-view scroll-y class="h-[100%] p-a w-[100%] ">


          <view class="f-col f-a-c p-a z-1 top-[0rpx] left-[0]">
            <view class="f-col f-a-c" v-if="getData&&topBg==''">
              <umy-img class="h-[249rpx] mt-[54rpx]" src="src/static/venture/a_a.png"></umy-img>
              <umy-img class="h-[593rpx] mt-[57rpx]" src="src/static/venture/img01.png"></umy-img>
              <umy-img class="h-[72rpx]" src="src/static/venture/c_a.png"></umy-img>
              <umy-img class="h-[55rpx] mt-[13rpx]" src="src/static/venture/c_b.png"></umy-img>
            </view>
            <view class="f-col f-a-c" v-else-if="getData&&topBg!=''">
              <umy-img :src="imgSrc(topBg)" class="w-[750rpx]"/>
            </view>
            <view class="bg-[white] f-col rounded-[20rpx] f-col f-a-c w-[100%]">
              <view v-if="coopApplyStatus != 0"
                    class="fz-16 text-[#fff] rounded-[11rpx] f-row f-cc h-[75rpx] w-[678rpx] font-[600] bgCBox mt-[30rpx]"
                    @tap="coopApply">{{
                  $t('一键申请 开通合营')
                }}
              </view>
              <view class="f-row f-cc p-[4rpx] rounded-[24rpx] bgbox mt-[30rpx]" v-if="status">
                <view class="w-[678rpx] px-[48rpx_34rpx] h-[150rpx] rounded-[23rpx] bg-[#ffff] f-row f-a-c j-s-b">
                  <view class="w-[107rpx] h-[107rpx] bgCBox rounded-[60rpx] f-row f-cc">
                    <umy-img class="h-[55rpx] mt-[13rpx]" src="src/static/venture/kf.png"></umy-img>
                  </view>
                  <view class="f-col px-[20rpx] w-[318rpx]">
                    <view class="text-[32rpx] font-[600] fz-16 text-[#000]">{{ $t('在线客服') }}</view>
                    <view class="text-[24rpx] text-[#666] fz-13 mt-[10rpx]">{{ $t('点击此处咨询') }}</view>
                  </view>
                  <view class="fz-14 text-[#fff] rounded-[11rpx] f-row f-cc h-[75rpx] w-[171rpx] font-[600] bgCBox"
                        @tap="getSerive">{{
                      $t('联系客服')
                    }}
                  </view>
                </view>
              </view>
              <view class="f-col f-wrap w-[680rpx] mt-[30rpx] pb-[30rpx]">
                <view
                    v-for="(row, rIndex) in rows"
                    :key="rIndex"
                    class="f-row j-s-e w-full"
                >
                  <view
                      v-for="(item, index) in row"
                      :key="index"
                      class="h-[265rpx] bg-[#943ef1] rounded-[15rpx] p-r p-[4rpx] w-[208rpx]"
                      :style="{ opacity: item ? 1 : 0 }"
                  >
                    <!-- 有数据的渲染 -->
                    <template v-if="item">
                      <umy-img src="src/static/venture/i_bg.png" class="w-[202rpx] h-[257rpx]"/>
                      <view class="p-a f-col f-cc w-full h-full inset-[0_0]">
                        <view class="w-[67rpx] h-[67rpx] f-row rounded-[50rpx] f-cc " >
                          <umy-img :src="imgSrc(item.icon)" class="rounded-full h-[67rpx] w-[67rpx]"/>
                        </view>
                        <span class="fz-13 text-[#6f2cb6]">{{ item.id }}</span>
                        <view
                            class="f-row mt-[20rpx] w-[149rpx] h-[40rpx] f-cc rounded-[80rpx] borderBox fz-10 text-[#373539]"
                            @tap.stop="clickCopy(item.text)">
                          <span class="truncate min-w-0 w-full text-center">{{ item.text }}</span>
                        </view>
                      </view>
                    </template>
                  </view>
                </view>
              </view>
            </view>


            <umy-img src="@/static/venture/venture_bottom.png" class="w-[750rpx]" v-if="getData&&bottomBg==''"/>
            <umy-img :src="imgSrc(bottomBg)" class="w-[750rpx]" v-else-if="getData&&bottomBg!=''"/>
          </view>

        </scroll-view>
      </view>
    </view>
  </umy-theme>
</template>

<script setup lang="ts">
import {ref, computed, watch} from 'vue';
import Head from './component/head.vue';
import {t} from '@/i18n';
import {goBack, goReplace, goRoute} from '@/utils/route';
import {useConfig, useDict, useUser} from '@/store';
import {onShow} from "@dcloudio/uni-app";
import {contact, coopgentHome, pushMess} from "@/api/user";
import {imgSrc} from "@/api/axios";
import {coopApplyStatusApi, coopApplyApi} from '@/api/venture'
const mDict = useDict();

const title = ref(t('合营开户'));
const items = ref([])
const customer = ref('')
const getData = ref(false)
const status = ref(false)
const topBg = ref('')
const bottomBg = ref('')
const mConfig=useConfig()
const type=ref(0)
const rows = computed(() => {
  const perRow = 3;
  const list = [...items.value];
  const result = [];

  for (let i = 0; i < list.length; i += perRow) {
    const row = list.slice(i, i + perRow);

    // 不够三个就补位
    while (row.length < perRow) {
      row.push(null);
    }

    result.push(row);
  }
  console.log(result)
  return result;
});

onShow(() => {
  mDict.apiDict('3pm3b').then(()=>{
    type.value = parseInt(mDict.option('3pm3b').find(x=>x.Val=="合营")?.Code||'0')
  });

  apply();
  coopgentHome().then(res => {
    getData.value = true
    if (res.status.Code == 'ES_1000') {
      title.value = res.data.Title
      customer.value = res.data.ImCustomer
      status.value=res.data.Status
      topBg.value = res.data.SpreadImage
      bottomBg.value = res.data.IntroduceImage
      items.value = []
      res?.data.ConnectList.map((x) => {
        items.value.push({id: x.ShowName, text: x.Account, icon: x.Logo,Typ:x.Typ})
      })
      res?.data.DownloadList.map((x) => {
        items.value.push({id: x.ShowName+t('下载'), text: x.Address, icon: x.Logo,Typ:x.Typ})
      })
      console.log(items.value)
    }
  })
});
const coopApplyStatus = ref(0)

function apply() {
  coopApplyStatusApi().then(res => {
    if (res.status.Code == 'ES_1000') {
      coopApplyStatus.value = res.data.status
      if(coopApplyStatus.value==3){
        goReplace('/pages/venture/index')
      }
    }
  })
}

function coopApply() {
  if (coopApplyStatus.value === 1) {
    coopApplyApi().then(res => {
      if (res.status.Code == 'ES_1000') {
        uni.showToast({
          title: t('申请成功'),
          icon: 'none'
        });
        apply()
      }
    })
  } else if (coopApplyStatus.value === 2) {
    mConfig.getPushMess([3])
    uni.showToast({
      title: t('您已申请，正在审核中'),
      icon: 'none'
    });
  }

}

const mUser = useUser();

function getSerive() {
  if (customer.value == '') {
    mUser.showService = true;
  } else {
    goRoute({url: '/pages/chat/chat', query: {Code: customer.value, Name: t('客服'), Type: 'friend'}});
  }
}

function clickCopy(text) {
  uni.setClipboardData({
    data: text,
    success: () => {
      uni.showToast({
        title: t('已复制到剪切板'),
        icon: 'none'
      });
    }
  });
}
</script>

<style lang="scss" scoped>
.bgbox {
  background: linear-gradient(90deg, #933cf0, #d783fa);
}
.orange .bgbox {
  background: linear-gradient(to top, #f0733c, #fabb83);
}

.bgCBox {
  background: linear-gradient(0deg, #933cf0, #d783fa);
}
.orange .bgCBox {
  background: linear-gradient(to top, #f0733c, #fabb83);
}

.borderBox {
  border: 2rpx solid #933cf0;
  border-radius: 30px;
}
.orange .borderBox {
  border-color: #fc5800;
}

.orange .bg-\[\#943ef1\] {
  background-color: #fc5800 !important;
}

.orange .text-\[\#6f2cb6\] {
  color: #fc5800 !important;
}
</style>
