import memberList from './memberList.vue';
import commission from './commission.vue';
import share from './share.vue';
import electric from './electric.vue';

export const shareDom = {
  memberList,
  share,
  commission
};

export const mShareDoms = {
  light_green: share,
  electric_purple: electric,
  orange: electric,
  def: share
} as { [theme in string]: any };
