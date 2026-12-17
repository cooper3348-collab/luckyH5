import electric from './electricPop.vue';
import def from './dePop.vue';

export const mPopDoms = {
  light_green: def,
  electric_purple: electric,
  orange: electric,
  def: def
} as { [theme in string]: any };
