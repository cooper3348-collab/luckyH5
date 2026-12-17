import electric from './electric.vue';
import details_dom from './default.vue';

export const mActDoms = {
  light_green: details_dom,
  electric_purple: electric,
  orange: electric,
  def: details_dom
} as { [theme in string]: any };
