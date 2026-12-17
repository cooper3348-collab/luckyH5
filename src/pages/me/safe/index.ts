
import user from './safe.vue';
import electric from './electric.vue';

export const mThemeSafeDoms = {
  light_green: user,
  electric_purple: electric,
  orange: electric,
  def: user
} as { [theme in string]: any };
