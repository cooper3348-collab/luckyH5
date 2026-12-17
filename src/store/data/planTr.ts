import { lotteryPlanGet, lotteryPlayTr, lotteryPlayReverse,lotteryPlanPeriod } from '@/api/lottery';
import { defineStore } from 'pinia';

export const usePlan = defineStore('plantr_store', {
  state() {
    return {
      Tr: {} as { [TypCode in string]: { [v in string]: string } },
      Load: {} as { [TypCode in string]: boolean },
      Period: {} as { [TypCode in string]: { [v in string]: string } },
    };
  },
  getters: {
    loading(store) {
      return (TypCode: string) => {
        return store.Load[TypCode];
      };
    },
    treeName(store) {
      return (TypCode: string, Code: string) => {
        const data = store.Tr[TypCode];
        if (data) {
          return data[Code];
        }
        return '';
      };
    },
    treeInfo(store) {
      return (Id: number, Key: string) => {
        const data = store.Tr[Id];
        if (data) {
          return data[Key];
        }
        return '';
      };
    },
    periodInfo(store) {
      return (Id: number, Key: string) => {
        const data = store.Period[Id];
        if (data) {
          return data[Key];
        }
        return '';
      };
    }
  },
  actions: {
    async apiTr(TypCode: string) {
      if (this.Load[TypCode] || this.Tr[TypCode]) {
        return;
      }
      this.Load[TypCode] = true;
      const data = await lotteryPlayTr({ TypCode });
      if (data?.status?.Code == 'ES_1000') {
        this.Tr[TypCode] = data.data?.Result;
      }
      this.Load[TypCode] = false;
    },

    async apiReverse(Code: string, PlayCodes: string[]) {
      const data = await lotteryPlayReverse([
        {
          LotteryCode: Code,
          PlayCodes: PlayCodes
        }
      ]);
      if (data?.status?.Code == 'ES_1000') {
        data.data.map((item: any) => {
          if (item.PlayCodes != null) {
            item.PlayCodes.map((value: any) => {
              this.Tr[value] = item.Tr;
            });
          }
        });
      }
      return data;
    },
    async apiPlanGet(Id: number, PlanId: number) {
      if (this.Load[Id] || this.Tr[Id]) {
        return;
      }
      this.Load[Id] = true;
      const data = await lotteryPlanGet(PlanId);
      if (data?.status?.Code == 'ES_1000') {
        this.Tr[Id] = data.data;
      }
      this.Load[Id] = false;
    },
    async apiPlanGetPeriod( Ids: number[]) {
      const data = await lotteryPlanPeriod(Ids);
      if (data?.status?.Code == 'ES_1000') {
        this.Period = Object.assign({}, this.Period, data.data);
      }
    }
  }
});
