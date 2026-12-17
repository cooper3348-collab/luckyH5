import gameBalanceDetail from './Detail.vue';
import electric from './electric.vue';


export const mThemegameBalanceDetailDoms = {
    light_green: gameBalanceDetail,
    electric_purple: electric,
    orange: electric,
    def: gameBalanceDetail
} as { [theme in string]: any };
