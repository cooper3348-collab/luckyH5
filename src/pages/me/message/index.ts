
import message from './message.vue';
import electric from './electric.vue';

export const mThemeMessageDoms = {
  light_green: message,
  electric_purple: electric,
  orange: electric,
  def: message
} as { [theme in string]: any };
