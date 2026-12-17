import {type IPwdCfgInfo, pwdCfg, register} from '@/api/user';
import {getLangApi, t} from '@/i18n';
import {useConfig, useUser} from '@/store';
import {goRoute} from '@/utils/route';
import {reactive, watch} from 'vue';
import {validateInput} from '@/utils/loginTypes';

export default function (suc: () => void,err:(res)=>void) {
    const mConfig = useConfig();
    const sexList = [{text: t('男'), value: 1}, {text: t('女'), value: 2}];
    const registerData = reactive({
        Name: '',
        Account: '',
        Password: '',
        ConfirmPassword: '',
        DeviceId:uni.getDeviceInfo().deviceId,
        Lang: getLangApi(),
        Currency: '',
        Code: '',
        DevOs: 1,
        Gender: -1,
        Answer: '',
        PuzzleCaptchaKey: '',
        X: 0,
        Y: 0,
        ID: '',
        SpreadCode: '',
        Uid: 0,
        AgentUid: 0,
        PromoId: 0,
        NickName: '',
        Email: '',
        Birthday: '',
        Tips: {} as IPwdCfgInfo,
        save: false,
        loading: false
    });

    const mUser = useUser();

    function signIn() {
        const {save: _s, loading: _l, ...registerApi} = registerData;
        registerApi.Account = registerApi.Account.trim();
        if (!validateInput(registerApi.Account)) {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({icon: 'none', title: t('账户应为字母和数字且长度为4~20')});
        }
        /* if (registerData.Tips.length>0) {
           uni.showToast({ icon: 'none', title: registerData.Tips[0] });
           return true;
         }*/
        if (mConfig.showInputRegister(2)) {
            if (registerApi.Password != registerApi.ConfirmPassword) {
                if(registerData.PuzzleCaptchaKey!=''){
                    err()
                }
                return uni.showToast({icon: 'none', title: t('两次密码不一致！')});
            }
        }
        if (mConfig.showInputRegister(3) && !registerApi.Answer && !mConfig.showPuzzleCaptchaKey) {
            return uni.showToast({
                title: t('请输入验证码'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(4) && registerApi.Name.trim() == '') {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请输入真实姓名'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(5) && registerApi.Gender == -1) {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请选择性别'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(6) && registerApi.Birthday.trim() == '') {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请选择生日'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(7) && registerApi.NickName.trim() == '') {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请输入昵称'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(8) && registerApi.Email.trim() == '') {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请输入邮箱'),
                icon: 'none'
            });
        }
        if (mConfig.requiredInputs(9) && registerApi.SpreadCode.trim() == '') {
            if(registerData.PuzzleCaptchaKey!=''){
                err()
            }
            return uni.showToast({
                title: t('请输入推广码'),
                icon: 'none'
            });
        }
        registerData.loading = true;
        register(registerApi)
            .then((res) => {
                if (res.status.Code === 'ES_1000') {
                    mUser.setUser(res.data);
                    uni.removeStorageSync('popup_Date');
                    uni.removeStorageSync('registerUid');
                    uni.removeStorageSync('registerAgentUid');
                    uni.removeStorageSync('registerPromoId');
                    uni.removeStorageSync('registerCode');
                    uni.removeStorageSync('showUp');
                    // uni.setStorageSync('token', res.data.Token);
                    // uni.setStorageSync('mkToken', res.data.Token);
                    uni.showToast({
                        title: t('注册成功'),
                        icon: 'none',
                        duration: 2000
                    });
                    mConfig.popupNotices()
                    // goRoute('/pages/view/home/index');
                    registerData.Name = '';
                    registerData.Account = '';
                    registerData.Password = '';
                    registerData.ConfirmPassword = '';
                    registerData.Code = '';
                    registerData.Gender = -1;
                    registerData.Answer = '';
                    registerData.PuzzleCaptchaKey = '';
                    registerData.X = 0;
                    registerData.Y = 0;
                    registerData.ID = '';
                    registerData.SpreadCode = '';
                    registerData.Uid = 0;
                    registerData.AgentUid = 0;
                    registerData.PromoId = 0;
                    registerData.NickName = '';
                    registerData.Email = '';
                    registerData.Birthday = '';
                    suc();
                } else {
                    if(res.status.Code === 'ES_1006'){
                        if(registerData.PuzzleCaptchaKey!=''){
                            registerData.PuzzleCaptchaKey = ''
                        }else{
                            registerData.ID = '';
                        }
                    }else{
                        uni.showToast({
                            title: res.status.Msg,
                            icon: "none",
                            //   position: "top",
                            duration: 2000,
                        })
                        if(registerData.PuzzleCaptchaKey!=''){
                            err()
                        }else{
                            registerData.ID = '';
                        }
                    }
                    // throw new Error(res.status.Msg);
                }
            })
            .catch((err) => {
                if(registerData.PuzzleCaptchaKey!=''){
                    err()
                }else{
                    registerData.ID = '';
                }
                console.error(err);
            })
            .finally(() => {
                registerData.loading = false;
            });
    }

    function goSignIn() {
        goRoute({
            url: '/pages/view/sign/in'
        });
    }

    function initRegisterData() {
        mConfig.apiShowList().then(() => {
            if (mConfig.showInputRegister(10)) {
                mConfig.apiCurrencyList().then(() => {
                    if (mConfig.currencyList.length > 0) {
                        mConfig.Currency = mConfig.currencyList[0].value;
                        registerData.Currency = mConfig.Currency;
                    }
                });
            } else {
                registerData.Currency = mConfig.Currency;
            }
        });
        pwdCfg({Typ: 1}).then((res) => {
            registerData.Tips = res;
        });
        registerData.SpreadCode = uni.getStorageSync('registerCode') || '';
        registerData.Uid = parseFloat(uni.getStorageSync('registerUid') || '0');
        registerData.AgentUid = parseFloat(uni.getStorageSync('registerAgentUid') || '0');
        registerData.PromoId = parseFloat(uni.getStorageSync('registerPromoId') || '0');
    }

    // 真正进入注册态（点击"注册"弹窗）才拉取已选属性列表/提现密码规则，而不是组件常驻挂载就请求
    watch(() => mUser.getSign, (val) => {
        if (val === 'up' || val === 'up1') {
            initRegisterData();
        }
    }, { immediate: true });

    watch(() => mUser.getSign, (val, oldVal) => {
        if ((oldVal === 'up' || oldVal === 'up1') && val !== 'up' && val !== 'up1') {
            registerData.Uid = 0;
            registerData.AgentUid = 0;
            uni.removeStorageSync('registerUid');
            uni.removeStorageSync('registerAgentUid');
            registerData.PromoId = 0;
            uni.removeStorageSync('registerPromoId');
        }
    });

    return {
        registerData,
        signIn,
        signUp: signIn,
        goSignIn,
        mConfig,
        sexList
    };
}
