import { LHCDom } from './LHC';
import Fallow from './Fallow.vue';
import { LUCK28Dom } from './LUK28';
import { SSCDom } from './SSC';
import { KC3Dom } from './KC3';
import { PK6Dom } from './PK6';
import { PK10Dom } from './PK10';
import { KLSFDom } from './KLSF';
import { C3DDom } from './C3D';
import { BTSSCDom } from './BTSSC';
import { C11X5Dom } from './C11X5';
import RGBALLWIN from './WIN/index.vue';
import betFoot from './betFoot.vue';

const Page = {
  Fallow,
  ...SSCDom,
  ...LUCK28Dom,
  ...LHCDom,
  ...KC3Dom,
  ...PK6Dom,
  ...PK10Dom,
  ...KLSFDom,
  ...C3DDom,
  ...BTSSCDom,
  ...C11X5Dom,
  RGBALLWIN,
  betFoot
};

export default Page;
