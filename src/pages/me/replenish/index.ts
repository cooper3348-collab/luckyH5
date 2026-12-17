import replenish from './replenish.vue';
import electric from './electric.vue';

export const mReplenishDoms = {
  light_green: replenish,
  electric_purple: electric,
  orange: electric,
  def: replenish
} as { [theme in string]: any };
