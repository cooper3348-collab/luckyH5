import UmyImg from '@/components/umy-img.vue';
import { t } from '@/i18n';
import { useLottery, useOther } from '@/store';
import { goReplace } from '@/utils/route';
import { h, onMounted } from 'vue';
import { lotteryImgbgs } from '../view/casino/component';
import { signFun } from './components/result';
import { baseUrl } from '@/api/axios';

export function popSelLottery() {
  const mLot = useLottery();
  const mOther = useOther();

  onMounted(mLot.apiLotteryPeriod);

  async function openList(LotteryCode: string) {
    await uni.showLoading({mask: true, title: t('正在获取彩种')});
    await mLot.apiLotteryPeriod();
    uni.hideLoading();
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1]; // 当前页面对象

    // 获取路由地址（不含参数）
    const route = ('/' + (currentPage.route || '')) as string;
    console.log(route);

    if (!route) {
      return uni.showToast({ title: t('操作失败'), mask: true, icon: 'none' });
    }
    mOther.openModel('themeModal', {
      title: t('更换彩种'),
      message: h('view', { class: 'f-row f-w f-a-c' }, [
        mLot.periodData.map((x) =>
          h(
            'view',
            {
              class: 'f-col f-cc w-[25%]',
              onClick: () => {
                mOther.closeModel('themeModal');
                goReplace({
                  url: route,
                  query: {
                    LotteryCode: x.LotteryCode,
                    Title: x.LotteryName,
                    TypCode: x.TypCode
                  }
                });
              }
            },
            [
              h(UmyImg, { class: 'w-[92rpx] h-[92rpx]', src: 'src/static/lottery/typeicon/' + lotteryImgbgs[x.LotteryCode] }),
              h('span', { class: 'h-[68rpx] text-center fz-11 ' + (x.LotteryCode == LotteryCode ? 'text-[var(--theme-color)]' : '') }, x.LotteryName)
            ]
          )
        )
      ]),
      showConfirm: false,
      cancelTetx: t('关闭')
    });
  }

  function pk6Live(lotteryCode: string, mtime: 1 | 3 | 5 = 3) {
    if (lotteryCode.indexOf('PK6') == 0) {
      let url = import.meta.env.DEV
        ? 'https://game.bjcxe.com/?gid=' + mtime + '&uuid=' + (Date.now() - 100000) + '-d243821b-e01b-43d5-94ce-9f1f8ab474f7'
        : '';

      if (!url) {
        // #ifdef APP-PLUS
        url = baseUrl + '/static/H5/pk6/index.html?gid=' + mtime + '&uuid=' + (Date.now() - 100000) + '-d243821b-e01b-43d5-94ce-9f1f8ab474f7';
        // #endif
        // #ifdef H5
        url = '/static/H5/pk6/index.html?gid=' + mtime + '&uuid=' + (Date.now() - 100000) + '-d243821b-e01b-43d5-94ce-9f1f8ab474f7';
        // #endif
      }
      // const PK6_001 = 'static/pk6/index.html?gid=' + mtime + '&uuid=' + (Date.now() - 100000) + '-d7b29dd0-4aef-4ed4-8e74-537dd0c5b907';
      mOther.openModel('themeModal', {
        title: '运动会',
        confirmText: t('关闭直播'),
        showCancel: false,
        message() {
          return h('iframe', {
            class: 'w-[100%] h-[420rpx] PBOX',
            src: url,
            frameborder: '0',
            style: { pointerEvents: 'none' /* 确保可以响应点击 */ },
            allow: "gyroscope; accelerometer; fullscreen 'none'"
          });
        }
      });
    }
  }

  return { openList, pk6Live };
}

export const animeTyps: { [k in string]: { back: number[]; num: number } } = {
  SSC: { back: signFun(0, 9), num: 5 },
  BTSSC: { back: signFun(0, 9), num: 5 },
  PK10: { back: signFun(1, 10), num: 10 },
  C11X5: { back: signFun(1, 11), num: 5 },
  KLSF: { back: signFun(1, 20), num: 8 },
  KC3: { back: signFun(1, 6), num: 3 },
  C3D: { back: signFun(0, 9), num: 3 },
  LHC: { back: signFun(1, 49), num: 7 },
  LUK28: { back: signFun(0, 27), num: 3 },
  RGBALL: { back: signFun(0, 9), num: 1 },
  PK6: { back: signFun(1, 6), num: 6 }
};
