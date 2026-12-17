import electric from './electric.vue';
import page from './nav.vue';

export const mThemeNavDoms = {
  light_green: page,
  electric_purple: electric,
  orange: electric,
  def: page
} as { [theme in string]: any };
