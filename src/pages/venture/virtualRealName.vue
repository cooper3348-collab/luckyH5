<template>
    <umy-theme>
        <scroll-view :scroll-y="true" class="f-col over h-[var(--layout-page-h)] text-[#000]" :show-scrollbar="false">

            <Head :title="$t(title)" :index="100">
                <template #left>
                    <view class="w-[90rpx] h-[90rpx] f-row f-cc">
                        <nut-icon name="left" @tap="goBack()"></nut-icon>
                    </view>
                </template>
            </Head>
            <view class="main px-[26rpx] py-[30rpx]" v-if="loaded">
                <template v-if="hasData">
                    <view class="card">
                        <view class="row" v-for="row in readonlyRows" :key="row.label">
                            <text class="row-label">{{ row.label }}</text>
                            <text class="row-value">{{ row.value }}</text>
                        </view>
                    </view>
                    <view class="tip-text">{{ $t('*绑定虚拟信息后将无法使用真实名下账户提现，信息提交后将无法更改，请确认无误后再操作。') }}</view>
                    <view class="tip-text">{{ $t('*暗号为验证账户的唯一编码，请牢记。') }}</view>
                    <view class="tip-text text-c mt-[20rpx] fz-14 !text-[red]" v-if="isRefused">{{
                        $t('虚拟实名未通过，如有疑问可联系客服。')
                    }}</view>
                    <view class="tip-text text-c mt-[20rpx] fz-14 !text-[red]" v-if="isStatusNo">{{
                        $t('审核中')
                    }}</view>
                </template>
                <template v-else>
                    <view class="form-card">
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('虚拟姓名') }}
                        </view>
                        <view class="text-wrap">
                            <input class="input" :placeholder="$t('请输入虚拟姓名')" v-model="form.VirName" maxlength="20" />
                        </view>
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('虚拟手机') }}
                        </view>
                        <view class="text-wrap !p-0 f-row f-a-c">
                            <view class="area-select f-row f-a-c j-s-e" @tap.stop="showAreaPop = true">
                                <text class="fz-14">{{ form.Area ? ('+' + form.Area) : $t('区号') }}</text>
                                <uni-icons type="down" size="38rpx" />
                            </view>
                            <input class="input flex-1 px-[20rpx]" :placeholder="$t('请输入虚拟手机号码')"
                                v-model="form.VirPhone" maxlength="20" />
                        </view>
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('账号类型') }}
                        </view>
                        <view class="text-wrap !p-0 f-row j-s-e f-a-c" @tap.stop="showPop = true">
                            <view class="f-row f-a-c">
                                <text class="fz-14 ml-[10rpx] ">{{ selectChannelItem?.text }}</text>
                            </view>
                            <uni-icons type="down" size="38rpx" />
                        </view>
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('提现账号') }}
                        </view>
                        <view class="text-wrap">
                            <input class="input" :placeholder="$t('请输入提现账号')" v-model="form.WdAddress" maxlength="50" />
                        </view>
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('设置暗号') }}
                        </view>
                        <view class="text-wrap">
                            <input class="input" :placeholder="$t('请输入暗号')" v-model="form.AccountSignal"
                                maxlength="50" />
                        </view>
                        <view class="span f-row f-a-c" v-if="!mUser.hasWithdrawPass">
                            <span class="text-style-1">*</span>{{ t('提现密码') }}
                        </view>
                        <view class="text-wrap1" v-if="!mUser.hasWithdrawPass">
                            <umy-password v-if="payTips" ref="wdPwdRef" :isPayPassWord="true" show-tips :tips="payTips"
                                :max-length="6" :placeholder="payPlaceholder" v-model="form.WdPassword" />
                            <umy-password v-else :placeholder="payPlaceholder" v-model="form.WdPassword" />
                        </view>
                        <view class="span f-row f-a-c">
                            <span class="text-style-1">*</span>{{ t('验证登录密码') }}
                        </view>
                        <view class="text-wrap1 ">
                            <umy-password :placeholder="$t('请输入登录密码')" v-model="form.LoginPassword" />
                        </view>
                    </view>
                    <view class="tip-text">{{ $t('*绑定虚拟信息后将无法使用真实名下账户提现，信息提交后将无法更改，请确认无误后再操作。') }}</view>
                    <view class="tip-text">{{ $t('*暗号为验证账户的唯一编码，请牢记。') }}</view>
                    <view class="!mt-[50rpx] !mx-[auto] f-a-c f-cc f-row">
                        <nut-button type="primary" class="theme-color !px-[120rpx] !h-[78rpx]" @tap="handleSubmit">{{
                            $t('确认提交') }}</nut-button>
                    </view>
                </template>
            </view>
        </scroll-view>
        <nut-popup v-model:visible="showPop" @close="showPop = false" position="bottom"
            pop-class="!bg-[#f3f4fa] rounded-[20rpx_20rpx_0_0] w-[750rpx] !p-[0]" :z-index="4002">
            <scroll-view :scroll-y="true" class="h-[60vh] ">
                <view class="bg-[#f3f4fa]  py-[26rpx] px-[26rpx] border-[#e5eaf3] border-b-1 w-[100%] f-row f-a-c j-s-e"
                    v-for="item in payCodeOptions" :key="item.value" @tap.stop="handleClick(item)">
                    <view class="f-row f-a-c">
                        <text class="fz-14 ml-[30rpx] text-[#23273d]">{{ item.text }}</text>
                    </view>
                    <umy-img src="/static/electric_purple/address_select.png" class="w-[35rpx]"
                        v-if="selectChannelItem?.value == item.value" />
                </view>
            </scroll-view>
        </nut-popup>
        <nut-popup v-model:visible="showAreaPop" @close="showAreaPop = false" position="bottom"
            pop-class="!bg-[#f3f4fa] rounded-[20rpx_20rpx_0_0] w-[750rpx] !p-[0]" :z-index="4002">
            <nut-searchbar v-model="areaKeyword" :placeholder="$t('请输入国家或区码')" :clearable="true" />
            <scroll-view :scroll-y="true" class="h-[60vh] ">
                <view class="bg-[#f3f4fa]  py-[26rpx] px-[26rpx] border-[#e5eaf3] border-b-1 w-[100%] f-row f-a-c j-s-e"
                    v-for="item in filterAreaList" :key="item.PhoneCode + item.Country"
                    @tap.stop="handleAreaClick(item)">
                    <view class="f-row f-a-c">
                        <text class="fz-14 ml-[30rpx] text-[#23273d]">{{ item.text }}</text>
                    </view>
                    <umy-img src="/static/electric_purple/address_select.png" class="w-[35rpx]"
                        v-if="form.Area == item.PhoneCode" />
                </view>
            </scroll-view>
        </nut-popup>
    </umy-theme>
</template>

<script setup lang="ts">
defineOptions({ name: 'VentureVirtualRealName' });
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import Head from './component/head.vue';
import { t } from '@/i18n';
import { goBack } from '@/utils/route';
import { useUser } from '@/store';
import { countryPhoneCode, pwdCfg, type IPwdCfgInfo } from '@/api/user';
import { virtualOrderInfoApi, virtualOrderAddApi, payPlatChannelListApi, VIRTUAL_STATUS_REFUSE, VIRTUAL_STATUS_NO, type IVirtualOrderInfo, type IVirtualOrderAddReq, type IPayPlatChannelItem } from '@/api/venture';

const mUser = useUser();
const title = ref('<t=虚拟实名信息');
const hasData = ref(false);
const loaded = ref(false);
const showPop = ref(false);
const info = ref<IVirtualOrderInfo>({} as IVirtualOrderInfo);
const selectChannelItem = ref<{ value: string; text: string } | null>(null)
// 账号类型下拉：接口 /v2/pay_plat_channel_list，字段映射待后端确认真实响应结构后再核对调整
const payCodeOptions = ref<{ value: string; text: string }[]>([]);

const form = ref({
    VirName: '',
    VirPhone: '',
    Area: '',
    PayCode: '',
    WdAddress: '',
    AccountSignal: '',
    WdPassword: '',
    LoginPassword: ''
});

// 提现密码规则：Limit==2 为 6 位纯数字，否则不限制
const payTips = ref<IPwdCfgInfo | null>(null);
const payPlaceholder = ref(t('请输入提现密码'));
const wdPwdRef = ref<any>(null);
function getPwdRule() {
    pwdCfg({ Typ: 2 }).then((res) => {
        if (res?.Limit == 2) {
            payTips.value = res;
        } else {
            payTips.value = null;
        }
    });
}

// 区号列表与选择逻辑参考 me/modify/modifyPhone.vue
const showAreaPop = ref(false);
const areaKeyword = ref('');
const areaList = ref<{ PhoneCode: string; Country: string; text: string }[]>([]);
const filterAreaList = computed(() => {
    const k = areaKeyword.value.trim().toLowerCase();
    if (!k) return areaList.value;
    return areaList.value.filter((c) => String(c.PhoneCode).includes(k) || String(c.Country).toLowerCase().includes(k));
});
function handleAreaClick(item: { PhoneCode: string }) {
    form.value.Area = item.PhoneCode;
    areaKeyword.value = '';
    showAreaPop.value = false;
}
function getCountryCodes() {
    if (areaList.value.length) return;
    countryPhoneCode().then((res: any) => {
        if (res?.status?.Code === 'ES_1000') {
            areaList.value = (res.data || []).map((x: any) => ({ ...x, text: x.Country + '(' + x.PhoneCode + ')' }));
            if (!form.value.Area) {
                const match = areaList.value.find((x) => x.PhoneCode == mUser.user.Area);
                if (match) form.value.Area = match.PhoneCode;
            }
        }
    });
}
function handleClick(item: { value: string; text: string }) {
    selectChannelItem.value = item
    showPop.value = false
    form.value.PayCode = item.value;
}

function maskMiddle(str: string, head: number, tail: number) {
    if (!str) return '';
    if (str.length <= head + tail) return '*'.repeat(str.length);
    return str.slice(0, head) + '*'.repeat(str.length - head - tail) + str.slice(-tail);
}

const readonlyRows = computed(() => [
    { label: t('虚拟姓名'), value: info.value.VirName },
    { label: t('虚拟手机'), value: ['+', info.value.Area, maskMiddle(info.value.VirPhone, 3, 4)].filter(Boolean).join(' ') },
    { label: t('账号类型'), value: payCodeOptions.value.find((x) => x.value === info.value.PayCode)?.text || info.value.PayCode },
    { label: t('提现账号'), value: maskMiddle(info.value.WdAddress, 4, 4) },
    // 暗号是验证身份的密文凭证，只读态下不透出任何原文/长度信息
    { label: t('账户暗号'), value: '******' }
]);

const isRefused = computed(() => info.value.ReviewStatus === VIRTUAL_STATUS_REFUSE);
const isStatusNo = computed(() => info.value.ReviewStatus === VIRTUAL_STATUS_NO);

function getInfo() {
    virtualOrderInfoApi().then((res) => {
        if (res?.status?.Code === 'ES_1000') {
            info.value = res.data || ({} as IVirtualOrderInfo);
            hasData.value = !!info.value.VirName;
        }
        loaded.value = true;
    });
}

function getPayPlatChannelList() {
    payPlatChannelListApi().then((res) => {
        if (res?.status?.Code === 'ES_1000') {
            payCodeOptions.value = (res.data || []).map((item: IPayPlatChannelItem) => ({ value: item.PlatPayCode, text: item.PlatPayName }));
            if (payCodeOptions.value.length > 0) {
                form.value.PayCode = payCodeOptions.value[0].value;
                selectChannelItem.value = payCodeOptions.value[0]
            }
        }
    });
}

function handleSubmit() {
    if (!form.value.VirName.trim()) return uni.showToast({ icon: 'none', title: t('请输入虚拟姓名') });
    if (!form.value.Area) return uni.showToast({ icon: 'none', title: t('请输入区号') });
    if (!form.value.VirPhone.trim()) return uni.showToast({ icon: 'none', title: t('请输入虚拟手机号码') });
    if (!form.value.PayCode) return uni.showToast({ icon: 'none', title: t('请选择账号类型') });
    if (!form.value.WdAddress.trim()) return uni.showToast({ icon: 'none', title: t('请输入提现账号') });
    if (!form.value.AccountSignal.trim()) return uni.showToast({ icon: 'none', title: t('请输入暗号') });
    if (!mUser.hasWithdrawPass && !form.value.WdPassword.trim()) return uni.showToast({ icon: 'none', title: t('请输入提现密码') });
    if (!mUser.hasWithdrawPass && wdPwdRef.value) {
        const failTip = wdPwdRef.value.evaluate?.tipsData?.find((x: any) => !x.bool);
        if (failTip) return uni.showToast({ icon: 'none', title: t(failTip.msg, failTip.nums) });
    }
    if (!form.value.LoginPassword.trim()) return uni.showToast({ icon: 'none', title: t('请输入登录密码') });

    const data: IVirtualOrderAddReq = {
        VirName: form.value.VirName,
        VirPhone: form.value.VirPhone,
        Area: form.value.Area,
        PayCode: form.value.PayCode,
        WdAddress: form.value.WdAddress,
        AccountSignal: form.value.AccountSignal,
        LoginPassword: form.value.LoginPassword
    };
    if (!mUser.hasWithdrawPass) {
        data.WdPassword = form.value.WdPassword;
    }
    uni.showLoading();
    virtualOrderAddApi(data).then((res) => {
        uni.hideLoading();
        if (res?.status?.Code === 'ES_1000') {
            uni.showToast({ icon: 'none', title: t('提交成功') });
            getInfo();
        } else {
            uni.showToast({ icon: 'none', title: res?.status?.Msg || t('提交失败') });
        }
    });
}

onShow(() => {
    if (!mUser.isLogin) return;
    mUser.apiRechargeInfo();
    getInfo();
    getPayPlatChannelList();
    getCountryCodes();
    getPwdRule();
});
</script>

<style lang="scss" scoped>
.main {
    .card {
        border-radius: 20rpx;
        background: #fff;
        padding: 0 26rpx;
    }

    .form-card {
        padding: 0;
    }

    .text-wrap {
        border-radius: 10rpx;
        height: 99rpx;
        border: 1px solid rgb(238, 238, 238);
        width: 100%;
        background: #fff;
        padding: 0 30rpx;
        color: rgb(51, 51, 51);

        .input {
            height: 100%;
            font-size: 28rpx;
        }

        .select {
            width: 100%;
        }

        .area-select {
            min-width: 180rpx;
            height: 100%;
            padding: 0 20rpx 0 30rpx;
            border-right: 1px solid rgb(238, 238, 238);
        }
    }

    .text-wrap1 {
        border-radius: 10rpx;
        min-height: 99rpx;
        border: 1px solid rgb(238, 238, 238);
        width: 100%;
        background: #fff;

        color: rgb(51, 51, 51);
        margin-top: 32rpx;

        .input {
            height: 100%;
            font-size: 28rpx;
        }

        .select {
            width: 100%;
        }
    }

    :deep(.uni-select) {
        border-color: transparent !important;
    }

    :deep(.uni-input-input) {
        font-size: 28rpx !important;

    }

    :deep(.uni-easyinput) {
        font-size: 28rpx !important;
        height: 99rpx !important;
    }

    :deep(.uni-input-placeholder) {
        font-size: 28rpx !important;
        color: gray !important;
    }


    .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 26rpx 0;
        border-bottom: 1px solid #f2f2f2;

        &:last-child {
            border-bottom: none;
        }

        .row-label {
            color: #999;
            font-size: 26rpx;
        }

        .row-value {
            color: #333;
            font-size: 26rpx;
        }
    }

    .tip-text {
        color: #b3b4c1;
        font-size: 22rpx;
        line-height: 1.6;
        margin-top: 20rpx;
    }
}

.span {
    font-family: SourceHanSansSC;
    font-size: 27rpx;
    text-align: left;
    color: #454349;
    margin-bottom: 18rpx;
    margin-top: 29rpx;
}

.text-style-1 {
    color: #d70707;
}
</style>
