
import withAddress from './withAddress.vue';
import electric from './electric.vue';

export const mThemeWithAddressDoms = {
  light_green: withAddress,
  electric_purple: electric,
  orange: electric,
  def: withAddress
} as { [theme in string]: any };
