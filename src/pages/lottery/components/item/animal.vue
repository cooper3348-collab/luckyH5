<template>
  <div class="h-[56px] f-col f-cc rounded-[16rpx] animal" :class="[{ isSel }]">
    <div class="w-[50px] h-[50px] animal_img" :class="[typNum ? 'animal_img_num_' + +name : 'animal_img_' + +name]"></div>
    <!--    <span class="text-[12px]" v-if="showAdd">{{ odd || 1 }}</span>-->
  </div>
</template>

<script lang="ts" setup>
// 引入 China Calendar 库
defineProps<{
  name: string | number;
  odd?: string | number;
  isSel?: boolean;
  showAdd?: boolean;
  typNum?: boolean;
}>();
</script>

<style lang="scss" scoped>
$url: url(data:image/png;base64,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);

.animal {
  background-color: #f5f5f5;
  &.isSel {
    $o: linear-gradient(90deg, #0c176c 0%, #5054ff 100%);
    background-image: $url, $o;
    background-size: 100% 100%, 100% 100%;
    span {
      color: rgb(255, 255, 255);
      &:last-of-type {
        color: rgb(193, 193, 193);
      }
    }
  }

  spna {
    color: #444;
  }

  &_img {
    background-size: contain;
    background-position: bottom center;
    background-repeat: no-repeat;
  }
  &_img_num_1 {
    background-image: url(@/assets/images/home/pk6/image1.png);
  }
  &_img_num_2 {
    background-image: url(@/assets/images/home/pk6/image2.png);
  }
  &_img_num_3 {
    background-image: url(@/assets/images/home/pk6/image3.png);
  }
  &_img_num_4 {
    background-image: url(@/assets/images/home/pk6/image4.png);
  }
  &_img_num_5 {
    background-image: url(@/assets/images/home/pk6/image5.png);
  }
  &_img_num_6 {
    background-image: url(@/assets/images/home/pk6/image6.png);
  }
  &_img_1 {
    background-image: url(@/assets/images/home/pk6/01.png);
  }
  &_img_2 {
    background-image: url(@/assets/images/home/pk6/02.png);
  }
  &_img_3 {
    background-image: url(@/assets/images/home/pk6/03.png);
  }
  &_img_4 {
    background-image: url(@/assets/images/home/pk6/04.png);
  }
  &_img_5 {
    background-image: url(@/assets/images/home/pk6/05.png);
  }
  &_img_6 {
    background-image: url(@/assets/images/home/pk6/06.png);
  }
}
</style>
