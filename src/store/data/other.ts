import { defineStore } from 'pinia';

export const useOther = defineStore('app-other', {
  state() {
    //一般用来绑定全局弹窗
    const modelAll = {} as Record<string, { open: (msg: PopupModel) => void; close: (type?: 'cancel' | 'confirm') => void }>;
    const modelPopAll = {} as Record<string, { open: (msg: PopupModelPage) => void; close: () => void }>;

    return {
      modelAll,
      modelPopAll,
      loadH5State: {
        loading: false,
        percent: '0%',
        call: (str: string) => {}
      }
    };
  },
  getters: {
    getModelKeys(store) {
      return Object.keys(store.modelAll);
    },
    getPopKeys(store) {
      return Object.keys(store.modelPopAll);
    },
    getDownH5State(store) {
      return store.loadH5State.loading;
    },
    getDownLoadH5Per(store) {
      return store.loadH5State.percent;
    }
  },
  actions: {
    openPop(key: string, msg: PopupModelPage) {
      if (this.modelPopAll[key]) {
        this.modelPopAll[key].open(msg);
      }
    },
    bindPop(val: string, open: (msg: PopupModelPage) => void, close: () => void) {
      this.modelPopAll[val] = { open, close };
    },
    closePop(key?: string) {
      if (key && this.modelPopAll[key]) {
        this.modelPopAll[key].close();
      } else {
        this.getPopKeys.forEach((x) => {
          this.modelPopAll[x]?.close();
        });
      }
    },

    openModel(key: string, msg: PopupModel) {
      if (this.modelAll[key]) {
        this.modelAll[key].open(msg);
      }
    },
    bindModel(val: string, open: (msg: PopupModel) => void, close: (type?: 'cancel' | 'confirm') => void) {
      this.modelAll[val] = { open, close };
    },
    closeModel(key?: string) {
      if (key && this.modelAll[key]) {
        this.modelAll[key].close();
      } else {
        this.getModelKeys.forEach((x) => {
          this.modelAll[x].close();
        });
      }
    }
  }
});
