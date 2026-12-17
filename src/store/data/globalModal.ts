import { defineStore } from "pinia"

interface GlobalModalState {
  show: boolean;
  comp?: any;
  compProps?: {
    [key: string]: any
  }
}

interface OpenPayload {
  comp: any;
  compProps?: {
    [key: string]: any
  }
}

export const useGlobalModalStore = defineStore('globalModal', {
  state: (): GlobalModalState => ({
    show: false,
    comp: null,
    compProps: undefined
  }),
  persist: {
    paths: ['items']
  },
  getters: {
  },
  actions: {
    open(payload: OpenPayload) {
      this.show = true;
      this.comp = payload.comp;
      this.compProps = payload.compProps;
    },
    hide() {
      this.show = false;
    }
  }
})