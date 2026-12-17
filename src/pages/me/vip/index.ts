import vip from './vip.vue';
import electric from './electric.vue';

export const mVipDoms = {
  light_green: vip,
  electric_purple: electric,
  orange: electric,
  def: vip
} as { [theme in string]: any };
