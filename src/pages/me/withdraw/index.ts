import withdraw from './withdraw.vue';
import electric from './electric.vue';

export const mwithdrawDoms = {
  light_green: withdraw,
  electric_purple: electric,
  orange: electric,
  def: withdraw
} as { [theme in string]: any };
