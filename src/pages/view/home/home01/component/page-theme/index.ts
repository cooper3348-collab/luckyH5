
import electricIndex from './electric-index.vue';
import page from './page.vue';
import pageIndex from './page-index.vue';

export const mThemeHomeDoms = {
  light_green: page,
  def: page
} as { [theme in string]: any };

export const mThemeIndexDoms = {
  light_green: pageIndex,
  electric_purple: electricIndex,
  orange: electricIndex,
  def: pageIndex
} as { [theme in string]: any };
