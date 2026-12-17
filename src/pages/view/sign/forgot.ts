import {
  forgotPasswordReset,
  forgotPasswordStart,
  forgotPasswordVerifySms,
  pwdCfg,
  type ForgotPasswordStartRequestBody,
  type IClickPoint,
  type IPwdCfgInfo
} from '@/api/user';
import { t } from '@/i18n';
import { useConfig } from '@/store';
import { validateInput } from '@/utils/loginTypes';
import { applyCaptcha } from '@/utils/captcha';
import { computed, reactive, ref } from 'vue';

type ForgotStep = 1 | 2 | 3;

export default function useForgotPassword(onSuccess: () => void) {
  const mConfig = useConfig();
  const form = reactive({
    step: 1 as ForgotStep,
    Account: '',
    ID: '',
    Answer: '',
    PuzzleCaptchaKey: '',
    ClickCaptchaKey: '',
    ClickPoints: [] as IClickPoint[],
    X: 0,
    Y: 0,
    GateToken: '',
    PhoneMasked: '',
    SmsCode: '',
    CommitToken: '',
    NewPass: '',
    ConfirmPassword: '',
    loading: false,
    Tips: {} as IPwdCfgInfo
  });
  const showCaptcha = ref(false);
  const password = ref<any>(null);

  const canSubmit = computed(() => {
    if (form.step === 1) {
      return !!form.Account.trim();
    }
    if (form.step === 2) {
      return !!form.SmsCode.trim();
    }
    return !!form.NewPass && !!form.ConfirmPassword;
  });

  function clearCaptchaState() {
    showCaptcha.value = false;
    form.ID = '';
    form.Answer = '';
    form.PuzzleCaptchaKey = '';
    form.ClickCaptchaKey = '';
    form.ClickPoints = [];
    form.X = 0;
    form.Y = 0;
  }

  function clearGateState() {
    form.GateToken = '';
    form.PhoneMasked = '';
    form.SmsCode = '';
  }

  function clearCommitState() {
    form.CommitToken = '';
    form.NewPass = '';
    form.ConfirmPassword = '';
  }

  function resetToFirstStep() {
    form.step = 1;
    clearGateState();
    clearCommitState();
    clearCaptchaState();
  }

  async function ensurePwdCfg() {
    if (!form.Tips.CharNum) {
      form.Tips = await pwdCfg({ Typ: 1 });
    }
  }

  function handleStartError(code?: string, message?: string) {
    if (message) {
      uni.showToast({ title: message, icon: 'none', duration: 2500 });
    }
    if (code === 'ES_1006') {
      clearCaptchaState();
      return;
    }
    if (mConfig.showPuzzleCaptchaKey) {
      clearCaptchaState();
      return;
    }
    form.ID = '';
    form.Answer = '';
  }

  function rollbackToFirstStep(message?: string) {
    if (message) {
      uni.showToast({ title: message, icon: 'none', duration: 2500 });
    }
    resetToFirstStep();
  }

  async function submitStart() {
    const account = form.Account.trim();
    form.Account = account;
    if (!validateInput(account)) {
      handleStartError(undefined, t('账户应为字母和数字且长度为4~20'));
      return;
    }
    if (!mConfig.showPuzzleCaptchaKey && !form.Answer.trim()) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }

    const requestData: ForgotPasswordStartRequestBody = {
      Account: account
    };
    if (mConfig.showPuzzleCaptchaKey) {
      requestData.PuzzleCaptchaKey = form.PuzzleCaptchaKey;
      requestData.X = form.X;
      requestData.Y = form.Y;
      requestData.ClickCaptchaKey = form.ClickCaptchaKey;
      requestData.ClickPoints = form.ClickPoints;
    } else {
      requestData.ID = form.ID;
      requestData.Answer = form.Answer.trim();
    }

    form.loading = true;
    try {
      const res = await forgotPasswordStart(requestData);
      if (res?.status?.Code === 'ES_1000') {
        form.step = 2;
        form.GateToken = res.data?.GateToken || '';
        form.PhoneMasked = res.data?.PhoneMasked || '';
        form.SmsCode = '';
        clearCaptchaState();
        uni.showToast({ title: t('验证码已发送'), icon: 'success' });
        return;
      }
      handleStartError(res?.status?.Code, res?.status?.Msg || t('操作失败，请重试'));
    } catch (error) {
      console.error(error);
      handleStartError(undefined, t('操作失败，请重试'));
    } finally {
      form.loading = false;
    }
  }

  function startNext() {
    if (form.loading) {
      return;
    }
    if (mConfig.showPuzzleCaptchaKey) {
      showCaptcha.value = true;
      return;
    }
    submitStart();
  }

  function onSliderSuccess(data: { x: number; y: number }) {
    applyCaptcha(form, data);
    form.ID = '';
    submitStart();
  }

  async function submitVerifySms() {
    if (!form.SmsCode.trim()) {
      uni.showToast({ title: t('请输入验证码'), icon: 'none' });
      return;
    }

    form.loading = true;
    try {
      const res = await forgotPasswordVerifySms({
        GateToken: form.GateToken,
        SmsCode: form.SmsCode.trim()
      });
      if (res?.status?.Code === 'ES_1000') {
        form.step = 3;
        form.CommitToken = res.data?.CommitToken || '';
        clearGateState();
        await ensurePwdCfg();
        return;
      }
      if (res?.status?.Code === 'ES_1010') {
        rollbackToFirstStep(res?.status?.Msg || t('验证已失效，请重新开始'));
        return;
      }
      uni.showToast({ title: res?.status?.Msg || t('验证码校验失败'), icon: 'none', duration: 2500 });
    } catch (error) {
      console.error(error);
      uni.showToast({ title: t('验证码校验失败'), icon: 'none' });
    } finally {
      form.loading = false;
    }
  }

  async function submitReset() {
    if (!form.NewPass || !form.ConfirmPassword) {
      uni.showToast({ title: t('请填写完整信息'), icon: 'none' });
      return;
    }
    if (form.NewPass.length < 4) {
      uni.showToast({ title: t('密码不能少于{l}位', { l: 4 }), icon: 'none' });
      return;
    }
    if (form.NewPass !== form.ConfirmPassword) {
      uni.showToast({ title: t('两次输入的新密码不一致'), icon: 'none' });
      return;
    }

    const tips = password.value?.evaluate?.tipsData || [];
    const invalidTip = tips.find((item: any) => !item.bool);
    if (invalidTip) {
      uni.showToast({
        title: (invalidTip.nums ? '' : t('密码需')) + t(invalidTip.msg, invalidTip.nums),
        icon: 'none'
      });
      return;
    }

    form.loading = true;
    try {
      const res = await forgotPasswordReset({
        CommitToken: form.CommitToken,
        NewPass: form.NewPass,
        ConfirmPassword: form.ConfirmPassword
      });
      if (res?.status?.Code === 'ES_1000') {
        uni.showModal({
          title: t('提示'),
          content: t('密码重置成功，请重新登录'),
          showCancel: false,
          confirmText: t('确认'),
          success: () => {
            onSuccess();
          }
        });
        return;
      }
      if (res?.status?.Code === 'ES_1010') {
        rollbackToFirstStep(res?.status?.Msg || t('验证已失效，请重新开始'));
        return;
      }
      uni.showToast({ title: res?.status?.Msg || t('密码重置失败'), icon: 'none', duration: 2500 });
    } catch (error) {
      console.error(error);
      uni.showToast({ title: t('密码重置失败'), icon: 'none' });
    } finally {
      form.loading = false;
    }
  }

  function submitStep() {
    if (form.step === 1) {
      startNext();
      return;
    }
    if (form.step === 2) {
      submitVerifySms();
      return;
    }
    submitReset();
  }

  return {
    canSubmit,
    form,
    mConfig,
    onSliderSuccess,
    password,
    showCaptcha,
    submitStep
  };
}