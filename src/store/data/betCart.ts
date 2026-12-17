import { t } from '@/i18n';
import { defineStore } from 'pinia';
import type { IBetMultipleData, ListItem, OddsMarket, MarketOp, OddsList } from '@/api/fb';
interface BetCartState {
  show: boolean;
  matchTyp: number;
  items: IBetCartItem[];
  successItems: IBetCartItem[];
  amount: string;
  betMultipleData: IBetMultipleData[];
  visible: boolean;
}

export const showToast = (msg: string) => {
  uni.showToast({ title: msg, icon: 'none' });
};

// 注單信息
export interface IBetCartItem {
  // type: string; //t('足球') | t('籃球') | t('網球') | t('棒球')
  gameItem: ListItem;
  unitStake: string; // 投注金额
  showKeyboard: boolean;
  mksChild: OddsMarket;
  opSon: MarketOp;
  mgItem: OddsList;
}

export const useBetCart = defineStore('betCart', {
  state: (): BetCartState => ({
    show: false,
    items: [],
    successItems: [],
    amount: '0',
    matchTyp: 1,
    visible: true,
    betMultipleData: [
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 0,
        thirdRemark: '',
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 2,
        thirdRemark: t('2串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 3,
        thirdRemark: t('3串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 4,
        thirdRemark: t('4串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 5,
        thirdRemark: t('5串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 6,
        thirdRemark: t('6串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 7,
        thirdRemark: t('7串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 8,
        thirdRemark: t('8串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 9,
        thirdRemark: t('9串1'),
        showKeyboard: false
      },
      {
        oddsChange: 0,
        unitStake: '',
        seriesValue: 10,
        thirdRemark: t('10串1'),
        showKeyboard: false
      }
    ]
  }),
  persist: {
    paths: ['items']
  },
  getters: {
    itemCounts(state) {
      return state.items.length;
    }
  },
  actions: {
    showCart() {
      this.show = true;
    },
    hideCart() {
      this.show = false;
    },
    changeMatchTyp(value: number) {
      this.matchTyp = value;
    },
    // 列表的数据，可能不是一个完整对象
    checkHasItem(mksId: number, opSon: any) {
      let has = false;
      const findItem = this.items.find((item) => item.mksChild?.id === mksId && item.opSon.nm === opSon.nm && item.opSon.na === opSon.na);
      if (findItem) {
        // console.log("findItem", findItem);
        has = true;
      }
      return has;
    },
    addItems(newItems: IBetCartItem[]) {
      //   if (this.items.length === 0) {
      //   this.show = true;
      // }
      if (!newItems[0].gameItem) {
        return;
      }
      newItems[0].unitStake = '';
      newItems[0].showKeyboard = false;
      const { id } = newItems[0].mksChild;
      console.log('newItems', newItems);
      // 有添加。则移除
      if (this.checkHasItem(id, newItems[0].opSon)) {
        const findIndex = this.items.findIndex(
          (item) => item.mksChild?.id === id && item.opSon.nm === newItems[0].opSon.nm && item.opSon.na === newItems[0].opSon.na
        );
        this.items.splice(findIndex, 1);
      } else if (this.items.length === 10) {
        showToast(t('投注项数量已达上限(10项)'));
      }
      {
        this.items = [...this.items, ...newItems];
        this.show = true;
      }
    },
    // 检测选中的对象一致
    compareItem(item1: any, item2: any) {
      return item1.mksChild?.id === item2.mksChild?.id && item1.opSon.nm === item2.opSon.nm && item1.opSon.na === item2.opSon.na;
    },
    removeItem(chooseItem: IBetCartItem) {
      const findIndex = this.items.findIndex((item) => this.compareItem(item, chooseItem));
      this.items.splice(findIndex, 1);
    },

    showItemKeyboard(chooseItem: any, isParlayMode: boolean, hideAll?: boolean) {
      console.log('chooseItem', chooseItem);
      const list = isParlayMode ? this.betMultipleData : this.items;
      list.forEach((item: any) => {
        const flag = isParlayMode ? item?.seriesValue === chooseItem?.seriesValue : this.compareItem(item, chooseItem);
        if (item.showKeyboard) {
          item.showKeyboard = false;
        } else if (!hideAll && flag) {
          item.showKeyboard = true;
        } else {
          item.showKeyboard = false;
        }
        console.log('flag', flag, item.opSon, chooseItem.opSon);
      });
    },
    setItemBetMoney(chooseItem: any, value: string, isParlayMode: boolean) {
      const max = 1200000;
      const list = isParlayMode ? this.betMultipleData : this.items;
      const findIndex = list.findIndex((item: any) =>
        isParlayMode ? item?.seriesValue === chooseItem?.seriesValue : this.compareItem(item, chooseItem)
      );
      // 第一个值不能为点 或者有点了
      if (value === '.' && (!list[findIndex].unitStake || `${list[findIndex].unitStake}`.indexOf('.') > -1)) {
        return;
      }
      // X 清除
      if (value === 'cross') {
        list[findIndex].unitStake = '';
      } else if (value === 'MAX') {
        list[findIndex].unitStake = `${max}`;
      } else {
        const resultVal = Number(list[findIndex].unitStake) + Number(value);
        if (resultVal > max) {
          list[findIndex].unitStake = `${max}`;
        } else {
          list[findIndex].unitStake += value;
        }
      }
    },
    clearAllItems() {
      this.items = [];
      this.show = false;
    }
  }
});
