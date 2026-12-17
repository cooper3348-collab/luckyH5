<script setup lang="ts">
import noData from '@/static/chat/noData.png';
// import {t} from '@/lang/index'

interface Props {
  des?: string;
}

defineProps<Props>();
</script>

<template>
  <nut-empty :image="noData" :description="des || $t('暂无数据')" image-size="100px" />
</template>

<style scoped></style>
