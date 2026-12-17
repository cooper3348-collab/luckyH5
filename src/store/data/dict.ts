import { dict } from '@/api/user';
import { defineStore } from 'pinia';
export const useDict = defineStore('dict', {
  state() {
    return {
      dicts: {} as { [k in string]: { Code: string; Val: string }[] }
    };
  },
  getters: {
    option(store) {
      return (Code: string) => store.dicts[Code] || [];
    },
    getName(store) {
      return (Code: string, Value: string) => store.dicts[Code].find((X) => X.Val == Value)?.Code || '-';
    }
  },
  actions: {
    async apiDict(Code: string) {
      if (this.dicts?.[Code]) {
        return this.dicts[Code];
      }
      const dicts = await dict(Code);

      if (dicts.status?.Code == 'ES_1000' && dicts.data?.length) {
        this.dicts[Code] = dicts.data || [];
      }

      return this.dicts[Code];
    }
  }
});
