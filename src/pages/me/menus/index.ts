import electric from './electric.vue';
import details_dom from './menu.vue';

export const mMenuDoms = {
  light_green: details_dom,
  electric_purple: electric,
  orange: electric,
  def: details_dom
} as { [theme in string]: any };
