import electric_card from './electric_card.vue';
import signCard from './sign-card.vue';

export const mThemeDoms = {
  light_green: signCard,
  electric_purple: electric_card,
  orange: electric_card,
  def: signCard
} as { [theme in string]: any };
