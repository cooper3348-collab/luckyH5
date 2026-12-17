
import lotteryRule from './lotteryRule.vue';
import electric from './electric.vue';

export const mThemeLotteryRuleDoms = {
  light_green: lotteryRule,
  electric_purple: electric,
  orange: electric,
  def: lotteryRule
} as { [theme in string]: any };
