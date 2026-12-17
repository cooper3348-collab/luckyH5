import type { App, Directive } from 'vue';
import { numfmt, numcomma } from './numfmt';
import { timefmt } from './timefmt';
import { downtime } from './downtime';
import { timemillis } from './timemillis';
import { numChild } from './numchild';

export default (app: App) => {
  const obj: { [key in string]: Directive } = {
    numfmt,
    timefmt,
    downtime,
    timemillis,
    numChild,
    numcomma
  };
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const element = obj[key];
      app.directive(key, element);
    }
  }
  return app;
};
