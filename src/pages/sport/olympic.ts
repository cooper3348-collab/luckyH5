import { t } from '@/i18n';

// 查找对应赔率
export const findItemFun = (listItem: any, type: number) => {
  const obj: any = {
    // 讓球/讓分
    1000: {
      1: 1000, // 足球
      3: 3002, // 篮球
      5: 5002, // 网球
      7: 7001 // 棒球
    },
    // 大小
    1007: {
      1: 1007,
      3: 3003,
      5: 5003, //？？网球总局数
      7: 7002
    },
    // 獨贏
    1005: {
      1: 1005,
      3: 3004,
      5: 5001, // 网球独赢（两项）
      7: 7003
    }
  };
  const realType = obj?.[type]?.[listItem.sid] || type;

  return listItem.mg?.find((item: any) => item.mty === realType);
};

// 奥运会球赛 sid: 球类， id：联赛id // sportTypeName
export const olympicGame = [
  {
    id: 20967, // 足球
    sid: 1
  },
  {
    id: 20968,
    sid: 1
  },
  {
    id: 21121, // 篮球
    sid: 3
  },
  {
    id: 21122,
    sid: 3
  },
  {
    id: 21123,
    sid: 3
  },
  {
    id: 21124,
    sid: 3
  },
  {
    id: 21068, // 手球
    sid: 8
  },
  {
    id: 21069,
    sid: 8
  },
  {
    id: 21070, // 沙滩排球
    sid: 51
  },
  {
    id: 21071,
    sid: 51
  },
  {
    id: 21126, // 排球
    sid: 13
  },
  {
    id: 21127,
    sid: 13
  },
  {
    id: 21074, // 水球
    sid: 24
  },
  {
    id: 21075,
    sid: 24
  },
  {
    id: 21076, // 网球
    sid: 5
  },
  {
    id: 21077,
    sid: 5
  },
  {
    id: 21078,
    sid: 5
  },
  {
    id: 21079,
    sid: 5
  },
  {
    id: 21080,
    sid: 5
  },
  {
    id: 21081, // 羽毛球
    sid: 47
  },
  {
    id: 21082,
    sid: 47
  },
  {
    id: 21083,
    sid: 47
  },
  {
    id: 21084,
    sid: 47
  },
  {
    id: 21085,
    sid: 47
  },
  {
    id: 21086, // 乒乓球
    sid: 15
  },
  {
    id: 21087,
    sid: 15
  },
  {
    id: 21088,
    sid: 15
  },
  {
    id: 21089,
    sid: 15
  },
  {
    id: 21090,
    sid: 15
  }
];

interface ISportName {
  [key: number]: string;
}

interface IBetTypeObject {
  [key: number]: IBetTypeName;
}

interface IBetTypeName {
  text: string;
  value: number;
}
export const oddTypeName: ISportName = {
  1: t('让球'), // 足球
  3: t('让分'), // 篮球
  5: t('让局'), // 网球
  7: t('让分') // 棒球
};
export const oddTypeName2: ISportName = {
  1: t('让球'), // 足球
  3: t('让分'), // 篮球
  5: t('让局'), // 网球
  7: t('让分') // 棒球
};
export const orderTypeName: ISportName = {
  0: t('未确认'),
  1: t('确认中'),
  2: t('已拒单'),
  3: t('已取消'),
  4: t('已接单'),
  5: t('已结算')
};

export const sportTypeName: ISportName = {
  1: t('足球'),
  2: t('冰球'),
  3: t('篮球'),
  4: t('橄榄球'),
  5: t('网球'),
  6: t('美国足球'),
  7: t('棒球'),
  8: t('手球'),
  10: t('地板球'),
  12: t('高尔夫球'),
  13: t('排球'),
  14: t('板球'),
  15: t('乒乓球'),
  16: t('斯诺克台球'),
  17: t('五人制足球'),
  18: t('综合格斗'),
  19: t('拳击'),
  20: t('飞镖'),
  21: t('草地滚球'),
  24: t('水球'),
  25: t('自行车'),
  47: t('羽毛球'),
  51: t('沙滩排球'),
  92: t('F1赛车'),
  93: t('特殊投注'),
  94: t('赛车'),
  95: t('摩托车赛 （支持玩法：冠军）'),
  100: t('奥林匹克'),
  101: t('亚运会 （支持玩法：冠军）'),
  164: t('刀塔2'),
  165: t('英雄联盟'),
  177: t('电子足球'),
  178: t('电子篮球'),
  179: t('反恐精英'),
  180: t('王者荣耀'),
  1001: t('虚拟足球 （支持玩法：普通）'),
  1020: t('虚拟赛马 （支持玩法：普通）'),
  1021: t('虚拟赛狗 （支持玩法：普通）'),
  1022: t('虚拟沙地摩托车 （支持玩法：普通）'),
  1023: t('虚拟摩托车 （支持玩法：普通）')
};

export const betTypeName: IBetTypeObject = {
  3: {
    text: t('3串4'),
    value: 4
  },
  4: {
    text: t('4串11'),
    value: 11
  },
  5: {
    text: t('5串26'),
    value: 26
  },
  6: {
    text: t('6串57'),
    value: 57
  },
  7: {
    text: t('7串120'),
    value: 120
  },
  8: {
    text: t('8串247'),
    value: 247
  },
  9: {
    text: t('9串502'),
    value: 502
  },
  10: {
    text: t('10串1013'),
    value: 1013
  }
};
// console:log("xxxxx:",sportTypeName[1])
// export const changeTypeName: ISportName = {
//   1: "线下充值",
//   2: "后台赠送",
//   3: "后台提现",
//   4: "充值活动赠送",
//   5: "用户提现",
//   6: "注册赠送",
//   7: "用户提现回退",
//   8: "下注赢",
//   9: "下注回退",
//   10: "邀请奖励",
//   11: "下注返点扣除",
//   12: "下注",
//   13: "下注返水",
//   14: "派奖回退",
//   15: "内部提现",
//   16: "内部充值",
//   18: "下注VIP返点",
//   19: "三方下注",
//   20: "三方订单取消",
//   21: "三方赢",
//   22: "三方预扣金额",
//   23: "三方预扣返还",
//   24: "余额转入三方",
//   25: "余额转出三方",
//   26: "三方奖金",
//   27: "等级升级赠送",
//   28: "积分兑换",
//   29: "fb提前结算",
// };
