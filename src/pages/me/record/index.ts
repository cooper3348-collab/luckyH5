import record from './index.vue';
import de from './default.vue';
import electric from './electric.vue';

export const recordDom = {
  record
};


export const mThemeRecordDoms = {
  light_green: de,
  electric_purple: electric,
  orange: electric,
  def: de
} as { [theme in string]: any };
