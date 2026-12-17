
import user from './userInfo.vue';
import electric from './electric.vue';

export const mThemeUserDoms = {
  light_green: user,
  electric_purple: electric,
  orange: electric,
  def: user
} as { [theme in string]: any };
