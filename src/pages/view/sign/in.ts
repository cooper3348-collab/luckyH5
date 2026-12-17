import {login, type IClickPoint} from "@/api/user";
import {t} from "@/i18n";
import {useConfig, useUser, useChat} from "@/store";
import {goRoute} from "@/utils/route";
import {reactive, ref, watch} from "vue";
import {openOther} from '@/utils/openOther';
export default function (suc: () => void, err: (res) => void) {

	const mUser = useUser();
    const _savedPasswords = uni.getStorageSync('save-login') || {};
    const _lastAccount = Object.keys(_savedPasswords)[0] || '';
    const _savedPwd = _lastAccount ? (_savedPasswords[_lastAccount] || '') : '';
    const loginData = reactive({
        Account: _lastAccount,
        DeviceId:uni.getDeviceInfo().deviceId,
        Password: _savedPwd,

        DevOs: 1,
        ID: "",
        PuzzleCaptchaKey: "",
        ClickCaptchaKey: "",
        ClickPoints: [] as IClickPoint[],
        X: 0,
        Y: 0,
        Answer: "",
        save: !!_savedPwd,
        loading: false,
    });
    const showPlay = ref(false);
    const mConfig = useConfig();
    const mChat = useChat();

    function signIn() {
        const {Account, Password, DevOs, ID,DeviceId, Answer, PuzzleCaptchaKey, ClickCaptchaKey, ClickPoints, X, Y} = loginData;
		const RealName = mUser.RealName || undefined;
		const SmsCode = mUser.SmsCode || undefined;
        if (!Account) {
            if(loginData.PuzzleCaptchaKey!=''){
                err()
            }
            uni.showToast({
                title: t("请输入账号"),
                icon: "none",
                duration: 2000,
            });
            return;
        }
        if (!Password || Password.length < 6) {
            if(loginData.PuzzleCaptchaKey!=''){
                err()
            }
            uni.showToast({
                title: Password ? t("密码不能少于{l}位", {l: 6}) : t("请输入密码"),
                icon: "none",
                //   position: "top",
                duration: 2000,
            });
            return;
        }
        loginData.loading = true;
        login({
            Account,
            Password,
            DeviceId,
			RealName,
			SmsCode,
            DevOs,
            ID,
            Answer,
            PuzzleCaptchaKey,
            ClickCaptchaKey,
            ClickPoints,
            X,
            Y
        })
            .then((res) => {
                const saveLogin = uni.getStorageSync('save-login') || {};
                if (loginData.save) {
                    saveLogin[Account] = Password;
                } else {
                    delete saveLogin[Account];
                }
                uni.setStorageSync('save-login', saveLogin);
                mChat.clear()
                if (res.status.Code === 'ES_1000') {
					if(res.data.NeedLoginValid){
						err(res)
					}else{
						mUser.setUser(res.data);
                        uni.removeStorageSync( 'serviceState');
						//登录不同账号
						if (Account.toLocaleLowerCase() != (uni.getStorageSync('popup_Date_out') || '').toLocaleLowerCase()) {
						    uni.removeStorageSync('popup_Date');
                            mConfig.popupNotices()
						}

						uni.showToast({
						    title: '登录成功',
						    icon: 'none',
						    duration: 2000
						});
						loginData.Account = '';
						loginData.Password = '';
						loginData.ID = '';
						loginData.PuzzleCaptchaKey = '';
						loginData.ClickCaptchaKey = '';
						loginData.ClickPoints = [];
						loginData.Answer = '';
						loginData.X = 0;
						loginData.Y = 0;
						suc();
					}
                } else {
                    loginData.ID = '';
                    if(res.status.Code === 'ES_1006'){
                        if(loginData.PuzzleCaptchaKey!=''){
                            loginData.PuzzleCaptchaKey = ''
                        }else{
                            loginData.ID = '';
                        }
                    }else{
                        uni.showToast({
                            title: res.status.Msg,
                            icon: "none",
                            //   position: "top",
                            duration: 2000,
                        })
						if(res.status.Code === 'ES_1007' || res.status.Code === 'ES_1008'){
							err(res)
						}
                        if(loginData.PuzzleCaptchaKey!=''){
                            err()
                        }else{
                            loginData.ID = '';
                        }
                    }
                }
            })
            .catch((err) => {
                if (loginData.PuzzleCaptchaKey != '') {
                    err()
                } else {
                    loginData.ID = '';
                }
                console.error(err);
            })
            .finally(() => {
				mUser.RealName = ''
				mUser.SmsCode = ''
                loginData.loading = false;
            });
    }

    const startPlay = () => {
        const data = uni.getStorageSync("UNIPGMIDATA")
        const {ID, Answer} = loginData;
        const gameObject = {
            GameId: parseInt(uni.getStorageSync("PGMIID")),
            Account: uni.getStorageSync("PGMIACCOUNT") || '',
            ID: ID,
            Answer: Answer,
        }
        uni.setStorageSync('gameDemo', gameObject)
        openOther({
            GameCode: data.GameCode,
            ParentCode: data.PlatformCode,
            Id: 0,
            GameName: uni.getStorageSync("PGMIID") || '',
        });
    }

    const goPlay = () => {
        mUser.popupSign('game')
    };

    function showPlayInfo() {
        if (uni.getStorageSync("PGMIID")) {
            showPlay.value = true;
        } else {
            showPlay.value = false;
        }
    }

    watch(() => uni.getStorageSync("PGMIID"), (val) => {
        showPlayInfo()
    });

    return {
        showPlayInfo,
        loginData,
        signIn,
        goPlay,
        startPlay,
        showPlay,
    };
}
