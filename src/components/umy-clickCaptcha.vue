<template>
    <nut-popup v-model:visible="popupVisible" position="center" overlay-class="nested-popup" @close="close">
        <view class="click-captcha-box">
            <view class="f-row j-s-e border-b-1 border-[#e7e7e7] py-[20rpx] px-[40rpx]">
                <view class="title">{{ $t('请完成安全验证') }}</view>
                <uni-icons type="closeempty" size="20" @tap="close" />
            </view>

            <view class="px-[20rpx] pt-[20rpx]">
                <view class="prompt-tip">{{ $t('请按顺序依次点击图中内容') }}</view>
                <image v-if="promptImg" :src="promptImg" class="prompt-img" mode="widthFix" />
            </view>

            <div class="img-area click-img-area mx-[20rpx] mt-[16rpx]" @click="onTap">
                <image v-if="bgImg" :src="bgImg" class="bg" mode="widthFix" />
                <view v-for="(p, i) in marks" :key="i" class="mark" :style="{ left: p.dx + 'px', top: p.dy + 'px' }">
                    {{ i + 1 }}
                </view>
            </div>

            <view class="f-row j-s-e px-[20rpx] py-[24rpx]">
                <view class="action" @tap="undo">{{ $t('撤销') }}</view>
                <view class="action" @tap="refresh">{{ $t('刷新') }}</view>
            </view>
        </view>
    </nut-popup>
</template>

<script setup lang="ts">
import { ref, computed, watch, getCurrentInstance } from 'vue';
import { clickCaptcha, type IClickPoint } from '@/api/user';
import { rpxToPx } from '@/utils/rpxtopx';

const instance = getCurrentInstance();

const props = defineProps<{ modelValue?: boolean; ID?: string }>();
const emit = defineEmits<{
    (e: 'update:modelValue', v: boolean): void;
    (e: 'update:ID', v: string): void;
    (e: 'success', v: { points: IClickPoint[] }): void;
    (e: 'netError'): void;
}>();

const popupVisible = computed({
    get: () => !!props.modelValue,
    set: (v) => emit('update:modelValue', v),
});

const bgImg = ref('');
const promptImg = ref('');
const originW = ref(0);
const clickCount = ref(0);
const points = ref<IClickPoint[]>([]);
const marks = ref<{ dx: number; dy: number }[]>([]);
let submitted = false;
let loading = false;

async function load() {
    if (loading) return;
    loading = true;
    points.value = [];
    marks.value = [];
    submitted = false;
    try {
        const res = await clickCaptcha();
        if (!res?.status?.Code || res.status.Code === 'ES_9999') {
            emit('netError');
            return;
        }
        const d = res.data;
        bgImg.value = d.Image;
        promptImg.value = d.PromptImage;
        originW.value = d.Width;
        clickCount.value = d.ClickCount;
        emit('update:ID', d.CaptchaKey || '');
    } finally {
        loading = false;
    }
}

// H5 主图容器是原生 div，offsetX/Y 即相对图片左上角；App 的 currentTarget.offsetLeft 不是页面坐标，改查节点位置
async function onTap(e: any) {
    if (submitted || !clickCount.value || points.value.length >= clickCount.value) return;
    let dx = 0;
    let dy = 0;
    let rate = rpxToPx(560) / originW.value;
    // #ifdef H5
    dx = e.offsetX;
    dy = e.offsetY;
    // #endif
    // #ifdef APP
    const rect = await new Promise<any>((resolve) => {
        uni.createSelectorQuery()
            .in(instance?.proxy)
            .select('.click-img-area')
            .boundingClientRect((r) => resolve(r))
            .exec();
    });
    if (!rect) return;
    const px = e.detail?.x ?? e.touches?.[0]?.clientX;
    const py = e.detail?.y ?? e.touches?.[0]?.clientY;
    dx = px - rect.left;
    dy = py - rect.top;
    rate = rect.width / originW.value;
    // #endif
    points.value.push({ X: Math.round(dx / rate), Y: Math.round(dy / rate) });
    marks.value.push({ dx, dy });
    if (points.value.length === clickCount.value) {
        submitted = true;
        emit('success', { points: points.value.map((p) => ({ ...p })) });
    }
}

function undo() {
    if (submitted) return;
    points.value.pop();
    marks.value.pop();
}

function refresh() {
    load();
}

function close() {
    popupVisible.value = false;
}

// 每次打开重新拉取：key 只能校验一次
watch(
    () => props.modelValue,
    (v) => {
        if (v) load();
    },
    { immediate: true },
);

// 提交失败后外部清空 key，弹窗仍开着时换新图
watch(
    () => props.ID,
    (v) => {
        if (!v && props.modelValue) load();
    },
);
</script>

<style scoped>
.click-captcha-box {
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    width: 600rpx;
}

.title {
    font-size: 32rpx;
    text-align: center;
    font-weight: 600;
}

.prompt-tip {
    font-size: 24rpx;
    color: #999;
    margin-bottom: 8rpx;
}

.prompt-img {
    width: 560rpx;
    display: block;
}

.img-area {
    width: 560rpx;
    position: relative;
    overflow: hidden;
    border-radius: 8rpx;
}

.bg {
    width: 100%;
    pointer-events: none;
    display: block;
}

.mark {
    position: absolute;
    width: 40rpx;
    height: 40rpx;
    margin: -20rpx 0 0 -20rpx;
    border-radius: 50%;
    background: #4a9af4;
    color: #fff;
    font-size: 24rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 2rpx solid #fff;
    pointer-events: none;
}

.action {
    font-size: 28rpx;
    color: #4a9af4;
}
</style>
