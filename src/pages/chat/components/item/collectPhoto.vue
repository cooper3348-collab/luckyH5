<script setup lang="ts">
import { ref, onMounted, h, reactive } from 'vue';
import { getExpressionList, expressionDel } from '@/api/user';
import { startUpload } from '@/utils/pasteImg';
import {imgSrc, imImagSrc} from '@/api/axios';
import {t} from "@/i18n";
interface Props {
  sendPhotoMsg?: any;
}

const props = defineProps<Props>();

const list: any = ref([]);
const getData = () => {
  getExpressionList().then((res: any) => {
    if (res.status?.Code === 'ES_1000') {
      list.value = res.data?.FilePaths || [];
      list.value.map((item: string) => {
        showItems[item] = false;
      });
    }
  });
};

onMounted(() => {
  getData();
});

const uploadFile = async (target: any, call?: { start: () => void; end: (a?: any) => void }) => {
  await startUpload(
    target,
    {
      start: () => {
        if (call?.start) {
          call.start();
        }
      },
      end: (e) => {
        if (call?.end) {
          call.end(true);
        }
        getData();
      }
    },
    ['/v2/expression_upload', '/v2/upload_chunk_v2', '/v2/expression_merge']
  );
};

const sendStar = (src: string) => {
  console.log(src);
  props.sendPhotoMsg(src);
  delete showItems[src];
};
const showItems = reactive<{ [l in string]: boolean }>({});
const show = ref(false);
const dialogImg = ref('');

// 外部调用这个函数来弹出 dialog
function openDeleteDialog(img) {
  dialogImg.value = img;
  show.value = true;
}

// 删除逻辑
function onConfirm() {
  expressionDel(dialogImg.value).then((res) => {
    if (res.status?.Code === 'ES_1000') {
      getData();
    }
  });
}
const delStar = (src: string) => {
  // endTime.value = new Date().getTime();
  delete showItems[src];
  dialogImg.value = src;
  show.value = true;
};

const clickAdd =()=>{
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const file = res.tempFiles[0];
      const max = 10 * 1024 * 1024;
      if (file.size > max) {
        uni.showToast({ icon: 'none', title: t('图片文件大小不能超过 10Mb') });
        return;
      }
      let fileName = '';
      // #ifdef H5
      fileName = file.name.split('.').pop();
      // #endif
      // #ifdef APP
      fileName = file.path.split('.').pop();
      // #endif
      uploadFile({
        tempFile: res.tempFiles[0],
        tempFilePath: res.tempFilePaths[0],
        name: Date.now() + '.' + fileName,
        size: file.size
      }, {
        start: () => {   uni.showToast({ title: '正在收藏中...', icon: 'loading', duration: 10000 });},
        end: () => {
          uni.showToast({ title: '收藏成功' });
        }
      })
    }
  });
}

defineExpose({
  uploadFile,
  list
});
</script>

<template>
  <div class="collectBox">
    <div class="listBox">
      <div class="imgItems">
        <div class="imgs" style="background-color: #fff" @tap="clickAdd">
          <umy-img src="@/static/chat/addIcon.png" />
        </div>
      </div>
      <div span="5" v-for="item in list" :key="item" class="imgItems">
        <nut-popover v-model:visible="showItems[item]" theme="dark" location="top" actions-direction="horizontal" custom-class="!fixed">
          <template #reference>
            <div class="imgs" @tap.stop="showItems[item] = true">
              <umy-img :src="imImagSrc(item)" />
            </div>
          </template>
          <template #content>
            <div class="f-col f-a-c over rounded-[8rpx] fz-14">
              <div class="f-row f-a-c p-[16rpx] text-n-e" @tap="sendStar(item)">
                <uni-icons size="16" type="paperplane" />
                <span class="ml-[12rpx]">
                  {{ $t('发送') }}
                </span>
              </div>
              <div class="f-row f-a-c p-[16rpx] text-n-e" @tap="delStar(item)" style="border-top: 2rpx solid #6f6f6f">
                <uni-icons size="16" type="trash" />
                <span class="ml-[12rpx]">
                  {{ $t('移除') }}
                </span>
              </div>
            </div>
          </template>
        </nut-popover>
      </div>
    </div>
    <nut-dialog v-model:visible="show" :title="$t('收藏图片删除提醒')" :confirm-text="$t('删除')" :cancel-text="$t('取消')" @ok="onConfirm">
      <view class="f-col f-cc">
        <view
          class="h-[360rpx] w-[100%] my-[12rpx]"
          :style="{
            backgroundImage: 'url(' + imgSrc(dialogImg) + ')',
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }"
        ></view>
        <text>{{ $t('确认删除当前收藏图片！') }}</text>
      </view>
    </nut-dialog>
  </div>
</template>

<style lang="scss" scoped>
.collectBox {
  padding: 30rpx;
  padding-right: 6rpx;
  background-color: #fff;
  max-height: 460rpx;
  overflow: auto;
  .listBox {
    display: flex;
    flex-wrap: wrap;
  }
  .imgItems {
    width: 20%;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 120rpx;
    margin-bottom: 24rpx;
    padding-right: 24rpx;
  }

  .imgs {
    display: flex;
    width: 116rpx;
    height: 116rpx;
    align-items: center;
    justify-content: center;
    background-color: rgb(217, 217, 217);

    img {
      max-width: 116rpx;
      max-height: 116rpx;
    }
  }
}
</style>
