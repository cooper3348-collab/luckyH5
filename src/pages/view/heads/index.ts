import viewHead from './head.vue';
import headElectric from './head_electric.vue';
import electricHead from './electric.vue';

export { electricHead };

export const mHeadDoms = {
  light_green: viewHead,
  electric_purple: headElectric,
  orange: headElectric,
  def: viewHead
} as { [theme in string]: any };
