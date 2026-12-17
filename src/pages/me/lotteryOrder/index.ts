import vip from './order.vue';
import electric from './electric.vue';

export const mOrderDoms = {
  light_green: vip,
  electric_purple: electric,
  orange: electric,
  def: vip
} as { [theme in string]: any };
