<template>
  <!-- 提现账号 -->
  <div class="f-col main_body bg-[#fff]">
    <view class="f-row f-a-c mb-[10rpx] fz-14">
      <view class="text-wrap !bg-[#f5f3fd]  !py-[20rpx] px-[26rpx] mx-[29rpx] flex-1" >
        <input type="text" :placeholder="$t('请输入银行名称')" v-model="name" />
      </view>
      <view class="mr-[26rpx] ml-[50rpx] text-[#843cb5]" @tap.stop="search">{{$t("搜索")}}</view>
    </view>
    <div class="f-row f-a-c j-s-e p-[30rpx_26rpx] bxsall " @tap.stop="clickItem(deposit.text)" v-for="deposit in wCfg" :key="deposit.Id">
     <view class="text-[#1b1a1a]  font-[700]">
       {{ deposit.text }}
     </view>
      <umy-item-right/>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent,  ref } from 'vue';
import {onLoad, onShow} from '@dcloudio/uni-app';
import {getBankList} from "@/api/cash";


export default defineComponent({
  setup() {
    const wCfg = ref([] as any[]);
    const list = ref([] as any[]);
    const name=ref('')
    const currencyCode=ref("")
    onLoad((options) => {
      if(options?.code!=undefined&&options?.code!='undefined'){
        currencyCode.value=options?.code||''
      }
    })
    onShow(() => {
      // uni.setNavigationBarTitle({ title: t('提现账户') });
      getBankList().then((res: any) => {
        if (res?.status?.Code === 'ES_1000') {
          const { Rows } = res.data;
          if (Rows?.length > 0) {
            if (currencyCode.value !== '') {
              wCfg.value = Rows.filter((x: any) => x.Currency ==currencyCode.value).map((item: any) => {
                return {
                  ...item,
                  text: item.Name,
                  value: item.Code
                };
              });
            } else {
              wCfg.value = Rows.map((item: any) => {
                return {
                  ...item,
                  text: item.Name,
                  value: item.Code
                };
              });
            }
            list.value=[...wCfg.value]
          }
        }
      });
    });



    return {
      search(){
        if(name.value==""){
          wCfg.value=[...list.value]
        }else{
          wCfg.value=[...list.value].filter((x)=>x.text.includes(name.value))
          console.log([...list.value].filter((x)=>x.text.includes(name)),name.value,list.value)
        }
      },
      clickItem(item:any){
        uni.setStorageSync("selectBank",item)
        uni.navigateBack()
      },
      name,
      wCfg,
    };
  }
});
</script>

<style lang="scss" scoped>
.bxsall {
  border-top: 6rpx #eee8 solid;
  & + .bxsall {
    border-bottom: 2rpx #eee8 solid;
  }
}
.text-wrap {
  border-radius: 12rpx;
  border: 1px solid rgb(238, 238, 238);
  background: #f5f3fd;
  color: rgb(51, 51, 51);
  input {
    background: #f5f3fd;
  }

}
.orange .text-\[\#843cb5\] {
  color: #fc5800 !important;
}
</style>
