<template>
  <div class="f-row f-a-c w-[100%]">
    <nut-input v-model="msg" autocomplete="off" @input="changeValue"
      :placeholder="disabled ? $t('封盘中禁止下注') : $t('输入文字指令下注')" @keypress="send" :disabled="disabled" id="messageInput"
      class="rounded-[60rpx] ml-[27rpx]" @focus="emits('update:Input', true)" @blur="emits('update:Input', false)" />
    <view class="chat_send sendBtn fz-12  f-row text-[var(--theme-txt-color-3)]" @tap="sendMessage">
      <view class=" f-g f-row flex-1 flex-shrink-0 whitespace-nowrap" :class="msg == '' ? 'opacity-45' : ''">
        {{ $t('发送') }}
      </view>

    </view>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { getBasket } from '@/pages/lottery/page/basket';
import { lotterybetLiveAdd, lotteryVerify } from '@/api/lottery';
import { useUser, useLotteryData } from '@/store';
import { t } from '@/i18n';
import Decimal from "decimal.js";
const mUser = useUser();
const mOldLottery = useLotteryData();
const msg = ref('');
const emits = defineEmits(['update:Input', 'update:send']);
const { mSelNume, basketsVal, getRebate } = getBasket();

const props = defineProps<{
  disabled: boolean;
  Code: string;
  Mul: number;
  TypCodeList: OLotteryListOdd[];
}>();

const changeValue = (t, event) => {
  parseInput(event.detail.value);
};

// 监听键盘事件
const send = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
};

async function sendMessage() {
  if (!parseError.value && !props.disabled) {
    const mergedBets = parsedBets.value
      .filter((x) => x.type !== 'POINT') // 1. 先过滤掉点数类型
      .reduce((acc, current) => {
        // 2. 查找是否已存在相同类型
        const existing = acc.find((item) => item.type === current.type);
        if (existing) {
          // 3. 如果存在则累加金额
          existing.value += parseFloat(current.value);
          existing.original.push(current.original); // 保留原始记录
        } else {
          // 4. 不存在则添加新条目
          acc.push({
            ...current,
            original: [current.original] // 转为数组保存所有原始记录
          });
        }
        return acc;
      }, [] as Array<{ code: string; type: string; name: string; value: number; original: string[] }>);
    if (mergedBets.length > 0) {
      const data = await lotteryVerify({
        PlayCodes: mergedBets.map((x: any) => x.type),
        LotteryCode: props.Code
      });
      if (data?.status?.Code == 'ES_1000' ? data.data.CanBet : false) {
        bet(mergedBets);
      }
    }
  }
}

const parsedBets = ref<any[]>([]);
const parseError = ref(false);
// shortcutMap.js
const shortcutMap = {
  // 大 / 小
  da: 'da', '大': 'da',
  x: 'x', xiao: 'x', '小': 'x',

  // 单 / 双
  d: 'd', dan: 'd', '单': 'd',
  s: 's', shuang: 's', '双': 's',

  // 组合
  dd: 'dd', dadan: 'dd', dad: 'dd', ddan: 'dd', 'd单': 'dd', 'da单': 'dd', '大dan': 'dd', '大单': 'dd', '大d': 'dd',
  ds: 'ds', dashuang: 'ds', 'das': 'ds', 'dshuang': 'ds', 'd双': 'ds', 'da双': 'ds', '大shuang': 'ds', '大双': 'ds', '大s': 'ds',
  xd: 'xd', xiaodan: 'xd', xdan: 'xd', '小单': 'xd', '小d': 'xd', '小dan': 'xd', 'x单': 'xd', 'xiao单': 'xd',
  xs: 'xs', xiaoshuang: 'xs', '小双': 'xs', '小shuang': 'xs', 'x双': 'xs', 'xiao双': 'xs', 'xiaos': 'xs',

  // 牌型
  sz: 'sz', shunzi: 'sz', shun: 'sz', '顺子': 'sz', '顺': 'sz', '顺z': 'sz', '顺zi': 'sz', 'shun子': 'sz', 'szi': 'sz', 'shunz': 'sz', 's子': 'sz',
  bz: 'bz', 'b子': 'bz', 'bzi': 'bz', baozi: 'bz', baoz: 'bz', 'bao子': 'bz', '豹子': 'bz', '豹zi': 'bz', '豹z': 'bz',
  dz: 'dz', duizi: 'dz', dzi: 'dz', dui: 'dz', 'dui子': 'dz', 'd子': 'dz', '对子': 'dz', '对zi': 'dz', '对': 'dz', '对z': 'dz',

  // 极值
  jd: 'jd', jida: 'jd', jda: 'jd', jid: 'jd', '极大': 'jd', '极da': 'jd', '极d': 'jd', 'j大': 'jd', 'ji大': 'jd',
  jx: 'jx', jixiao: 'jx', '极xiao': 'jx', '极x': 'jx', '极小': 'jx', 'j小': 'jx', 'ji小': 'jx', 'jix': 'jx',

  // 龙虎豹
  l: 'l', long: 'l', '龙': 'l',
  h: 'h', hu: 'h', '虎': 'h',
  b: 'b', bao: 'b', '豹': 'b'
}

// 计算支持的玩法类型
const supportedTypes = computed(() => {
  return props.TypCodeList.filter((item) => item.PlayType.includes('BS') || item.PlayType.includes('SUM')).flatMap(
    (item) =>
      item.PalySubType?.[0]?.PlayCodeOdd?.map((odd) => ({
        code: odd.PlayCode,
        name: odd.Name,
        patterns: [odd.Name]
      })) || []
  );
});

// 创建玩法映射表
const playPatternMap = computed(() => {
  const map = new Map();
  supportedTypes.value.forEach((type) => {
    type.patterns.forEach((pattern) => {
      map.set(pattern, type.code);
    });
  });
  return map;
});

const parseInput = (text: string) => {
  if (!text.trim()) {
    parsedBets.value = [];
    parseError.value = false;
    return;
  }

  const bets: any[] = [];
  let hasError = false;

  // 统一处理分隔符（支持更多分隔符）
  const normalizedText = text
    .replace(/[【】\[\],，、|\s]/g, '|') // 添加更多可能的分隔符
    .split('|')
    .filter((item) => item.trim());

  const allPatterns: [string, string][] = Array.from(playPatternMap.value.entries());

  for (let item of normalizedText) {
    let remaining = item.trim();

    while (remaining) {
      let matched = false;

      for (const [pattern, playCode] of allPatterns) {
        const patternKey =
          shortcutMap[pattern] ||
          shortcutMap[pattern.toLowerCase()] ||
          null;

        const aliases = new Set<string>([pattern]);

        if (patternKey) {
          Object.entries(shortcutMap).forEach(([k, v]) => {
            if (v === patternKey) aliases.add(k);
          });
        }

        const aliasPattern = Array.from(aliases)
          .sort((a, b) => b.length - a.length) // 长的在前
          .map(a => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('|');

        const regexBS = new RegExp(`^(${aliasPattern})(?:\\s*[:：]?\\s*|)(\\d+)`, 'i');
        const regexSUM = new RegExp(`^(${aliasPattern})点[:：]?(\\d+)`, 'i');

        let match: RegExpMatchArray | null = null;

        if (playCode.includes('BS')) {
          match = remaining.match(regexBS);
          if (match) {
            bets.push({
              type: playCode,
              code: playCode,
              name: pattern,
              value: parseInt(match[2]),
              original: match[0]
            });
          }
        }

        if (!match && playCode.includes('SUM')) {
          match = remaining.match(regexSUM);
          if (match) {
            bets.push({
              type: playCode,
              code: playCode,
              name: pattern,
              value: parseInt(match[2]),
              original: match[0]
            });
          }
        }

        if (match) {
          remaining = remaining.slice(match[0].length).trim();
          matched = true;
          break;
        }
      }

      if (!matched) {
        // 无法匹配的前缀
        const unknownLen = 1;
        bets.push({
          type: 'UNKNOWN',
          original: remaining.slice(0, unknownLen),
          error: true
        });
        remaining = remaining.slice(unknownLen);
        hasError = true;
      }
    }
  }

  parsedBets.value = bets;
  parseError.value = hasError;
};

function bet(addList: any[]) {
  const LotteryCode = props.Code as string;
  if (basketsVal.value.gt(mUser.getWalletItem().Balance)) {
    return uni.showToast({ icon: 'fail', title: t('余额不足') });
  }


  const baskLis = addList
    .map((x) => {
      const { TabCode, PageCode } = mSelNume.value(x.code);
      if (TabCode) {
        let rebate = getRebate(PageCode || '');
        return {
          Bets: x.code.split(','),
          Amount: x.value,
          Mul: 1,
          Rebate: rebate,
          LotteryCode,
          PlayCode: [TabCode, PageCode].join(',')
        };
      }
    })
    .filter((X) => X) as ILotteryBetAdd['List'];
  mOldLottery.oldBasket = {
    List: baskLis.map((x) => ({ ...x })),
    Currency: mUser.user.Currency,
    LiveMul: parseFloat(props.Mul),
    LotteryCode
  };
  lotterybetLiveAdd(mOldLottery.oldBasket)
    .then((x) => {
      if (x.status?.Code == 'ES_1000') {
        let sendStr = addList
          .map((x) => x.name + ':' + x.value)
          .filter(Boolean)
          .join(' | ');
        emits('update:send', {
          content: sendStr,
          extra: baskLis.map((x) => ({ ...x }))
        });
        msg.value = '';
        parseError.value = false;
        parsedBets.value = [];
        mUser.apiWallet();
      } else {
        uni.showToast({ icon: 'none', title: x.status.Msg });
      }
    })
    .finally(() => { });
}
</script>

<style lang="scss" scoped>
.line2 {
  background-color: rgb(246, 246, 246);
  align-items: center;
  border-bottom: 2rpx solid rgb(236, 236, 236);
}

.sendBtn {
  height: 72rpx;
  margin: 20rpx;
}

:deep(#messageInput) {
  height: 92rpx;
  --nut-input-padding: 0 0 0 20rpx;

  .nut-input__input {
    height: 100%;
  }
}

:deep(.uni-input-placeholder) {
  text-align: center;
  color: #3c3c3c73
}
</style>
