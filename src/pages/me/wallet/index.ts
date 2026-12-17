
import wallet from './wallet.vue';
import electric from './electric.vue';

export const mThemeWalletDoms = {
  light_green: wallet,
  electric_purple: electric,
  orange: electric,
  def: wallet
} as { [theme in string]: any };
