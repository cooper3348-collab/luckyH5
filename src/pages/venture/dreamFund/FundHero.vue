<template>
    <view class="hero" :class="{ 'hero-plain': plain, 'hero-has-icon': !!icon }">
        <image v-if="line" :src="img('title_line')" mode="scaleToFill" class="hero-line" />
        <view class="hero-title">
            <image :src="img('title_laurels')" mode="scaleToFill" class="laurels" />
            <text class="hero-text">{{ title }}</text>
        </view>
        <image v-if="line" :src="img('title_line')" mode="scaleToFill" class="hero-line hero-line-flip" />
        <image v-if="icon" :src="img(icon)" mode="aspectFit" class="hero-icon" :class="'hero-icon-' + icon" />
    </view>
</template>
<script setup lang="ts">
import { getImgUrl } from '@/utils/staticimg';

defineProps<{ title: string; icon: string; line?: boolean; plain?: boolean }>();
const img = (name: string) => getImgUrl(`/static/venture/dream_fund/${name}.png`);
</script>
<style scoped lang="scss">
.hero {
    position: relative;
    height: 154rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(180deg, #fdf3ea 0%, #fcd6b8 60%, #fdb98c 100%);
    border-radius: 0 0 50% 50% / 0 0 24rpx 24rpx;
}

.hero-plain {
    background: none;
    border-radius: 0;
}

// 有插画时标题向左偏移约 80rpx，给右侧插画让位
.hero-has-icon {
    padding-right: 160rpx;
}

.hero-line {
    flex: 1;
    min-width: 0;
    height: 2rpx;
}

.hero-line-flip {
    transform: scaleX(-1);
}

.hero-title {
    position: relative;
    min-width: 244rpx;
    height: 72rpx;
    padding: 0 70rpx;
    display: flex;
    align-items: center;
    justify-content: center;
}

.laurels {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.hero-text {
    position: relative;
    font-size: 40rpx;
    font-weight: 700;
    color: #a54b17;
}

.hero-icon {
    position: absolute;
    right: 68rpx;
    top: 23rpx;
    width: 153rpx;
    height: 111rpx;
}

.hero-icon-hero_claims {
    right: 40rpx;
    top: 8rpx;
    width: 134rpx;
    height: 138rpx;
}
</style>
