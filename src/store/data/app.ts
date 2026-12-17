import { defineStore } from 'pinia';
import { getSmsCfgApi } from '@/api/app';
export const appDataStore = defineStore('appData', {
	state() {
		return {
			needMsg: {
				BindPhone: false,
				BindWithdraw: false,
				ForgetPassword: false
			}
		};
	},
	getters: {},
	actions: {
		getSmsCfg() {
			getSmsCfgApi().then((res) => {
				if (res?.status?.Code === 'ES_1000') {
					console.log(res);
					this.needMsg = res.data
				}
			});
		}
	}
});
