<template>
    <umy-theme class="text-[#000]">
        <scroll-view :scroll-y="true" class="w-[100%] h-[var(--layout-page-h)]" :show-scrollbar="false">
            <view v-if="loading" class="f-row f-cc p-[60rpx]">
                <umy-loading />
            </view>
            <view v-else class="f-col pb-[var(--umy-nav-bottom)]">
                <!-- 宣传图 + 浮层标题栏 -->
                <view class="rec-banner p-r">
                    <image v-if="cfg?.AdImage" :src="imgSrc(cfg.AdImage)" mode="widthFix" class="w-[100%] block" />
                    <view class="rec-banner-header p-a f-row f-a-c">
                        <view class="rec-banner-header-side f-row f-a-c" @tap="goBack()">
                            <uni-icons type="left" size="20" color="#0e032c" />
                        </view>
                        <text class="rec-banner-header-title flex-1 text-center truncate">{{ $t('绑定推荐') }}</text>
                        <view class="rec-banner-header-side"></view>
                    </view>
                </view>

                <!-- 邀请直属下级 -->
                <view class="rec-card  bg-[#fff] px-[30rpx] py-[30rpx]">
                    <view class="f-row f-a-c mb-[24rpx]">
                        <view class="rec-title-bar" :class="{ orange: isOrange }"></view>
                        <text class="fz-14 font-[600] text-[#121212] ml-[16rpx]">{{ $t('邀请直属下级') }}</text>
                    </view>
                    <view class="f-row f-a-c rec-input-wrap" style="gap: 16rpx">
                        <view class="f-g f-row f-a-c" :class="{ orange: isOrange }">
                            <image :src="getImgUrl('/static/venture/agent_rec_input_icon.png')" mode="aspectFit"
                                class="rec-input-icon shrink-0" />
                            <nut-input v-model="userAccount" :placeholder="t('请输入直属下级的账号')" clearable :border="false"
                                class="f-g rec-input" />
                        </view>
                        <view class="rec-submit-btn f-row f-cc shrink-0" :class="{ orange: isOrange }"
                            @tap="handleSubmit">
                            {{ $t('确认提交') }}
                        </view>
                    </view>
                    <view class="f-row f-a-c mt-[33rpx]">
                        <view class="f-col f-g" style="gap: 14rpx">
                            <view class="f-row f-a-c" v-for="(rule, index) in rules" :key="index">
                                <view class="rec-dot shrink-0" :class="{ orange: isOrange }" />
                                <text class="fz-10 text-[#4c4c4c] ml-[14rpx]">{{ rule }}</text>
                            </view>
                        </view>
                        <image :src="getImgUrl('/static/venture/agent_rec_rule_icon.png')" mode="widthFix"
                            class="rec-rule-icon shrink-0 ml-[16rpx] pointer-events-none" />
                    </view>
                </view>

                <!-- 活动描述 -->
                <view class="rec-card rec-desc-card  mt-[25rpx]  px-[30rpx] py-[30rpx] p-r over"
                    :class="{ orange: isOrange }">
                    <view class="f-row f-a-c mb-[24rpx] ">
                        <view class="rec-title-bar" :class="{ orange: isOrange }"></view>
                        <text class="fz-14 font-[600] text-[#121212] ml-[16rpx]">{{ $t('代理介绍代理可得丰厚奖励！') }}</text>
                        <text class="fz-11 text-[#cecae7] ml-[auto] mr-[16rpx]">{{ $t('多邀多得 收益同行') }}</text>

                    </view>
                    <view class="p-r min-h-[582rpx]">
                        <image :src="getImgUrl('/static/venture/agent_rec_desc_bg.png')" mode="aspectFill"
                            class="w-[685rpx] h-[100%] p-a t0 l0 pointer-events-none z-[0]" />
                        <image :src="getImgUrl('/static/venture/agent_rec_desc_corner.png')" mode="widthFix"
                            class="rec-desc-corner p-a pointer-events-none z-[0]" />
                        <rich-text v-if="cfg?.Desc" :nodes="formatDesc(cfg.Desc)"
                            class="fz-14 text-[#333] z-[10] p-r block py-[49rpx] px-[34rpx]" />
                        <view v-else
                            class="fz-14 text-[#999] text-center py-[40rpx] z-[1] p-r pt-[49rpx] pl-[17rpx] pr-[17rpx]">
                            {{
                                $t('暂无活动说明') }}
                        </view>
                    </view>
                </view>
            </view>
        </scroll-view>
    </umy-theme>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureBindRecommend' })
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { t } from '@/i18n';
import { imgSrc, imgSrcUrl } from '@/api/axios';
import { goBack } from '@/utils/route';
import { getImgUrl } from '@/utils/staticimg';
import { useTheme } from '@/store';
import { activityAgentRecCfgApi, activityAgentRecUidAddApi, type IActivityAgentRecCfg } from '@/api/venture';

const loading = ref(true);
const submitting = ref(false);
const userAccount = ref('');
const cfg = ref<IActivityAgentRecCfg | null>(null);
const theme = useTheme();
// store 的 getTheme 类型定义暂未收录 orange，实际运行时是合法主题值，此处按字符串比较
const isOrange = computed(() => (theme.getTheme as string) === 'orange');

const rules = computed(() => [
    t('限邀请直属下级代理'),
    `${t('被邀请直属账号限开通合营')}${cfg.value?.Hour ?? 0}${t('小时内')}`,
    t('邀请直属账号不可有下级')
]);

// 富文本里的相对路径图片补全为完整地址，同 spreadDetail.vue 的处理方式
function formatDesc(html: string) {
    if (!html) return '';
    return html.replace(/<img\b[^>]*\bsrc=['"]([^'"]+)['"][^>]*>/gi, (match, src) => {
        if (!/^https?:\/\//i.test(src)) {
            return match.replace(src, imgSrcUrl(src.replace(/^\/+/, '')));
        }
        return match;
    });
}

function fetchData() {
    loading.value = true;
    activityAgentRecCfgApi().then((res) => {
        if (res?.status?.Code == 'ES_1000') {
            cfg.value = res.data;
        }
    }).finally(() => {
        loading.value = false;
    });
}

function handleSubmit() {
    if (submitting.value) return;
    const account = userAccount.value.trim();
    if (!account) {
        uni.showToast({ title: t('请输入直属下级的账号'), icon: 'none' });
        return;
    }
    submitting.value = true;
    uni.showLoading();
    activityAgentRecUidAddApi({ UserAccount: account }).then((res) => {
        if (res?.status?.Code === 'ES_1000') {
            uni.showToast({ title: t('提交成功'), icon: 'none' });
            userAccount.value = '';
        } else {
            uni.showToast({ title: res?.status?.Msg || t('提交失败'), icon: 'none' });
        }
    }).finally(() => {
        uni.hideLoading();
        submitting.value = false;
    });
}

onShow(() => {
    fetchData();
});
</script>

<style lang="scss" scoped>
.rec-banner {
    width: 100%;
    overflow: hidden;

    .rec-banner-header {
        left: 0;
        right: 0;
        top: 0;
        z-index: 2;
        height: 88rpx;
        padding: 0 24rpx;

        .rec-banner-header-side {
            width: 96rpx;
        }

        .rec-banner-header-title {
            font-size: 32rpx;
            font-weight: 600;
            color: #0e032c;
        }
    }
}

.rec-title-bar {
    width: 6rpx;
    height: 28rpx;
    border-radius: 4rpx;
    background: #8b38ef;

    &.orange {
        background: #fc5800;
    }
}

.rec-dot {
    width: 10rpx;
    height: 10rpx;
    border-radius: 50%;
    background: #8b38ef;

    &.orange {
        background: #fc5800;
    }
}

.rec-submit-btn {
    width: 214rpx;
    height: 98rpx;
    border-radius: 30rpx;
    color: #fff;
    font-size: 26rpx;
    font-weight: 600;
    background-image: linear-gradient(to top, #be7efd, #9d45f6, #af4cfb), linear-gradient(to top, #7e50f8, #9231f5);

    &.orange {
        background-image: linear-gradient(to top, #f6b85f, #f58927, #f36516), linear-gradient(to top, #f36416, #9231f5);
    }
}

.rec-input-wrap {
    height: 97rpx;
    padding-left: 20rpx;
    gap: 10rpx;
    border: 2rpx solid #dbd5f5;
    border-top-left-radius: 10rpx;
    border-bottom-left-radius: 10rpx;
    border-top-right-radius: 30rpx;
    border-bottom-right-radius: 30rpx;


    &.orange {
        border-color: #eccba8;
    }
}

:deep(.uni-input-placeholder) {
    color: #dec3ab !important;
}

.rec-input {
    background: transparent !important;

}

.rec-input-icon {
    width: 43rpx;
    height: 43rpx;
}

.rec-rule-icon {
    width: 165rpx;

}

.rec-desc-card {
    background: #ffffff;


}

.rec-desc-corner {
    right: 54rpx;
    bottom: 0;
    width: 350rpx;
}
</style>
