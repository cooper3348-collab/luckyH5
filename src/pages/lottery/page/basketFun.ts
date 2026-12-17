import type { BasketData } from './basket';

export function getRule(type: string, data?: { basketData: BasketData[]; allValue: number }) {
  function SSC_G3(d: BasketData[], allValue: number) {
    // 由2组3
    const mlis: BasketData[] = [];

    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);
    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));

    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const Clis: BasketData[] = [];

      for (let i = 0; i < lis.length; i++) {
        const { code: code1 } = lis[i];
        mlis.push(lis[i]);
        for (let j = i + 1; j < lis.length; j++) {
          const { code: code2 } = lis[j];
          const c112 = _lis.findIndex((x) => x.code == [code1, code1, code2].join(','));
          const c122 = _lis.findIndex((x) => x.code == [code1, code2, code2].join(','));
          Clis.push({
            code: [code1, code1, code2].join(','),
            disabled: false,
            value: _lis[c112]?.value || 0
          });
          Clis.push({
            code: [code1, code2, code2].join(','),
            disabled: false,
            value: _lis[c122]?.value || 0
          });
        }
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((x) => x.code).join(','),
          value: allValue,
          Fss: Clis,
          disabled: false
        });
      }
    });

    return mlis;
  }

  function SSC_G6(d: BasketData[], allValue: number) {
    // 由3组3
    const mlis: BasketData[] = [];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));
    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const Clis: BasketData[] = [];
      for (let i = 0; i < lis.length; i++) {
        const { code: code1 } = lis[i];
        mlis.push(lis[i]);
        for (let j = i + 1; j < lis.length; j++) {
          const { code: code2 } = lis[j];
          for (let k = j + 1; k < lis.length; k++) {
            const { code: code3 } = lis[k];
            const c123 = _lis.findIndex((x) => x.code == [code1, code2, code3].join(','));
            Clis.push({
              code: [code1, code2, code3].join(','),
              disabled: false,
              value: _lis[c123]?.value || 0
            });
          }
        }
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((x) => x.code).join(','),
          value: allValue,
          Fss: Clis,
          disabled: false
        });
      }
    });
    return mlis;
  }

  function C11X5_GROUP(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    // const _lis = [...d];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));
    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const Clis: BasketData[] = [];
      for (let i = 0; i < lis.length; i++) {
        const { code: code1 } = lis[i];
        mlis.push(lis[i]);
        for (let j = i + 1; j < lis.length; j++) {
          const { code: code2 } = lis[j];
          if (code1.includes('_TWO_')) {
            const c12 = _lis.findIndex((x) => x.code == [code1, code2].join(','));
            Clis.push({
              code: [code1, code2].join(','),
              disabled: false,
              value: _lis[c12]?.value || 0
            });
          } else {
            for (let k = j + 1; k < lis.length; k++) {
              const { code: code3 } = lis[k];
              const c123 = _lis.findIndex((x) => x.code == [code1, code2, code3].join(','));
              Clis.push({
                code: [code1, code2, code3].join(','),
                disabled: false,
                value: _lis[c123]?.value || 0
              });
            }
          }
        }
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((X) => X.code).join(','),
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      }
    });

    return mlis;
  }

  function generateCombinations<T>(arr: T[], n: number) {
    const result: T[][] = [];

    function combine(current: T[], start: number) {
      if (current.length === n) {
        result.push([...current]);
        return;
      }

      for (let i = start; i < arr.length; i++) {
        current.push(arr[i]);
        combine(current, i + 1);
        current.pop();
      }
    }

    combine([], 0);

    return result;
  }

  function BTSSC_2M(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    const typeC11X5 = [
      { code: '_TWO', num: 2 },
      { code: '_THREE', num: 3 },
      { code: '_FOUR', num: 4 },
      { code: '_FIVE', num: 5 },
      { code: '_SIX', num: 6 },
      { code: '_SEVEN', num: 7 },
      { code: '_EIGHT', num: 8 },
      { code: '2M_B3', num: 2 },
      { code: '2M_F3', num: 2 },
      { code: '2M_M3', num: 2 },
      { code: '2M_B4', num: 2 },
      { code: '2M_F4', num: 2 },
      { code: '1M_B3', num: 1 },
      { code: '1M_F3', num: 1 },
      { code: '1M_M3', num: 1 },
      { code: '1M_B4', num: 1 },
      { code: '1M_F4', num: 2 }
    ];
    // const _lis = [...d];
    const _lis = [...d].filter((r) => r.disabled);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));
    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const index = typeC11X5.findIndex((x) => _code.includes(x.code));
      mlis.push(...lis);
      const Clis: BasketData[] = [];
      generateCombinations(
        lis.map((x) => x.code),
        typeC11X5[index].num
      )
        .map((x) => x.join(','))
        .forEach((code) => {
          Clis.push({
            value: _lis[_lis.findIndex((x) => x.code == code)]?.value || 0,
            code,
            disabled: false
          });
        });
      if (Clis.length) {
        mlis.push({
          code: lis.map((x) => x.code).join(','),
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      }
    });
    return mlis;
  }

  function KC3_2DN(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    // const _lis = [...d];
    const _lis = [...d].filter((r) => r.disabled);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));
    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const Clis: BasketData[] = [];
      for (let i = 0; i < lis.length; i++) {
        const { code: code1 } = lis[i];
        mlis.push(lis[i]);
        for (let j = i + 1; j < lis.length; j++) {
          const { code: code2 } = lis[j];
          const c12 = _lis.findIndex((x) => x.code == [code1, code2].join(','));

          Clis.push({
            code: [code1, code2].join(','),
            disabled: false,
            value: _lis[c12]?.value || 0
          });
        }
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((X) => X.code).join(','),
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      }
    });
    return mlis;
  }

  function eaveFun(ls: BasketData[][], lss: BasketData[][]) {
    const data = lss.shift();
    if (data) {
      if (!ls.length) {
        ls = data.map((x) => [x]);
      } else {
        const dd = [...ls];
        ls = [];
        data.forEach((c) => {
          dd.forEach((res) => {
            ls.push([...res, c]);
          });
        });
      }
      return eaveFun(ls, lss);
    }
    return ls;
  }
  function KC3_2SN(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    // const _lis = [...d];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);

    //两球选择
    const l1 = _lis.filter((x) => +(x.code.split('_').pop() || '-1') < 10 && x.code.indexOf(',') == -1);

    const l2 = _lis.filter((x) => +(x.code.split('_').pop() || '-1') > 10 && x.code.indexOf(',') == -1);
    mlis.push(...l1, ...l2);
    const Clis: BasketData[] = [];
    eaveFun([], [l1, l2])
      .filter((x) => x.length == 2)
      .forEach((x) => {
        Clis.push({
          code: x.map((_x) => _x.code).join(','),
          disabled: false,
          value: d[d.findIndex((x) => x.code == x.code)]?.value || 0
        });
      });

    if (Clis.length) {
      mlis.push({
        code: mlis.map((x) => x.code).join(','),
        value: allValue,
        disabled: false,
        Fss: Clis
      });
    }

    return mlis;
  }
  function KLSF_OPT(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    // const _lis = [...d];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));

    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const len = +(_code.split('_').pop() || '-1');
      mlis.push(...lis);
      const Clis: BasketData[] = [];
      if (len > -1) {
        generateCombinations(
          lis.map((x) => x.code),
          len
        )
          .map((x) => x.join(','))
          .forEach((code) => {
            Clis.push({
              value: _lis[_lis.findIndex((x) => x.code == code)]?.value || 0,
              code,
              disabled: false
            });
          });
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((x) => x.code).join(','),
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      }
    });
    return mlis;
  }

  function generateAllCombinations(matrix: BasketData[][]): BasketData[][] {
    const rowCount = matrix.length; // 获取行数
    const result: BasketData[][] = []; // 存储结果

    // 回溯函数
    function backtrack(row: number, currentCombination: BasketData[]) {
      if (row === rowCount) {
        result.push([...currentCombination]); // 完成一组组合，加入结果
        return;
      }

      // 遍历当前行的每列（列数可能不一样）
      for (let col = 0; col < matrix[row].length; col++) {
        currentCombination.push(matrix[row][col]); // 选择当前元素
        backtrack(row + 1, currentCombination); // 递归处理下一行
        currentCombination.pop(); // 回溯，撤销当前选择
      }
    }

    backtrack(0, []); // 从第0行开始递归
    return result; // 返回所有组合
  }

  function C11X5_DIRECT1(d: BasketData[], allValue: number) {
    const mList = [];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);
    mList.push(..._lis);
    const orderPos = ['FIRST', 'SECOND', 'THREE', 'FOUR', 'FIVE'];
    //两球选择
    const flis = {} as { [k: string]: BasketData[] };
    _lis
      .filter((x) => x.code.indexOf('_F2') > -1 && x.code.indexOf(',') == -1)
      .forEach((x) => {
        const datas = x.code.split('_');
        const key = datas.slice(0, -1).join('_');
        if (flis[key]) {
          flis[key].push({ ...x });
        } else {
          flis[key] = [{ ...x }];
        }
      });

    _lis
      .filter((x) => x.code.indexOf('_F3') > -1 && x.code.indexOf(',') == -1)
      .forEach((x) => {
        const datas = x.code.split('_');
        const key = datas.slice(0, -1).join('_');
        if (flis[key]) {
          flis[key].push({ ...x });
        } else {
          flis[key] = [{ ...x }];
        }
      });

    const listF2s = Object.keys(flis)
      .filter((x) => x.includes('_F2'))
      .sort((a, b) => orderPos.findIndex((x) => a.includes(x)) - orderPos.findIndex((x) => b.includes(x)));

    if (listF2s.length == 2) {
      const F2s = generateAllCombinations(listF2s.map((x) => flis[x])).filter((x) => {
        if (x.filter((x) => x).length == listF2s.length && new Set(x.map((c) => (c?.code || '').match(/(\d+)$/)?.[1])).size == listF2s.length) {
          return true;
        }
        return false;
      });
      if (F2s.length) {
        _lis.push({
          code: [...new Set(F2s.flat(2).map((x) => x.code))].join(','),
          bool: false,
          disabled: false,
          value: allValue,
          Fss: F2s.map((x) => ({
            code: x.map((x) => x.code).join(','),
            value: allValue,
            disabled: true,
            bool: false
          }))
        });
      }
    }
    const listF3s = Object.keys(flis)
      .filter((x) => x.includes('_F3'))
      .sort((a, b) => orderPos.findIndex((x) => a.includes(x)) - orderPos.findIndex((x) => b.includes(x)));
    if (listF3s.length == 3) {
      const F3s = generateAllCombinations(listF3s.map((x) => flis[x])).filter((x) => {
        if (x.filter((x) => x).length == listF3s.length && new Set(x.map((c) => (c?.code || '').match(/(\d+)$/)?.[1])).size == listF3s.length) {
          return true;
        }
        return false;
      });
      if (F3s.length) {
        _lis.push({
          code: [...new Set(F3s.flat(2).map((x) => x.code))].join(','),
          bool: false,
          disabled: false,
          value: allValue,
          Fss: F3s.map((x) => ({
            code: x.map((x) => x.code).join(','),
            value: allValue,
            disabled: true,
            bool: false
          }))
        });
      }
    }

    return _lis;
  }

  function C3D_TWOP(d: BasketData[], allValue: number, num = 'TWOP') {
    const mlis: BasketData[] = [];

    const _lis = d.filter((r) => r.disabled && r.code.indexOf(',') == -1);

    const group = ['HUNDREDS', 'TENTH', 'ONE'];
    const datas = group
      .map((_code) => {
        return _lis.filter((x) => x.disabled && x.code.includes(_code));
      })
      .sort((a, b) => b.length - a.length)
      .map((c) => {
        if (c.length) {
          return c;
        } else if (num == 'TWOP') {
          return [{ code: '*', disabled: true, value: allValue }];
        } else {
          return [];
        }
      });

    const mdata = new Map<string, BasketData[][]>();
    const c = eaveFun([], [...datas]);

    c.forEach((res) => {
      const [a1, a2, a3] = res;
      if (num == 'TWOP') {
        const str1 = [a1.code, '-', a3.code].join(',');
        const str2 = [a1.code, a2.code, '-'].join(',');
        const str3 = ['-', a2.code, a3.code].join(',');
        [str1, str2, str3].forEach((x) => {
          const das = mdata.get(x) || [];
          das.push(res);
          mdata.set(x, das);
        });
      } else {
        const str = [a1.code, a2.code, a3.code].join(',');
        const das = mdata.get(str) || [];
        das.push(res);
        mdata.set(str, das);
      }
    });
    Array.from(mdata.keys())
      .filter((x) => x.indexOf('*') > -1)
      .forEach((x) => {
        mdata.delete(x);
      });
    mlis.push(...datas.flat(1).filter((x) => x.code != '*'));
    const Clis: BasketData[] = Array.from(mdata.keys()).map((code) => ({
      code,
      value: allValue,
      disabled: true,
      bool: false
    }));
    if (Clis.length) {
      mlis.push({
        code: _lis.map((x) => x.code).join(','),
        bool: false,
        disabled: false,
        value: allValue,
        Fss: Clis
      });
    }
    return mlis;
  }

  function LHC_SEQ(d: BasketData[], allValue: number) {
    const LHCS: { [a in string]: number | Array<number> } = {
      LHC_SEQ_THREE: 3,
      LHC_SEQ_TWO: 2,
      LHC_SEQ_SPEC: 2,
      LHC_SEQ_FOUR_ONE: 4,
      LHC_SEQ_FOUR: 4,
      LHC_SEQ_TT_TWO: 3,
      LHC_SEQ_TT_THREE: 3,
      LHC_SEQ_T_TWO: 2,
      LHC_SEQ_T_SPEC: 2,
      LHC_SEQ_TT: 3
    };
    const mlis: BasketData[] = [];
    for (const key in LHCS) {
      if (Object.prototype.hasOwnProperty.call(LHCS, key)) {
        const num = LHCS[key];

        const das = [...d].filter((x) => x.disabled && x.code.match(new RegExp('^' + key + '_[0-9]{1,}$'))).slice(-10);
        mlis.push(...das);

        const Clis: BasketData[] = [];
        if (typeof num == 'number') {
          generateCombinations(
            das.map((x) => x.code),
            num
          )
            .map((x) => x.join(','))
            .forEach((code) => {
              Clis.push({
                value: d.find((x) => x.code == code)?.value || 0,
                code,
                disabled: false
              });
            });
        } else {
          num.forEach((n) => {
            generateCombinations(
              das.map((x) => x.code),
              n
            )
              .map((x) => x.join(','))
              .forEach((code) => {
                Clis.push({
                  value: d.find((x) => x.code == code)?.value || 0,
                  code,
                  disabled: false
                });
              });
          });
        }

        if (Clis.length) {
          mlis.push({
            code: das.map((x) => x.code).join(','),
            bool: false,
            disabled: false,
            value: allValue,
            Fss: Clis
          });
        }
      }
    }
    return mlis;
  }

  function LHC_COMBZ(d: BasketData[], allValue: number, bool = false) {
    const mlis: BasketData[] = [];
    // 'LHC_COMBZ_2', 'LHC_COMBZ_3', 'LHC_COMBZ_4', 'LHC_COMBZ_5', 'LHC_COMBZ_6', 'LHC_COMBZ_7', 'LHC_COMBZ_8', 'LHC_COMBZ_9', 'LHC_COMBZ_10', 'LHC_COMBZ_11'
    const sels: { [k in string]: BasketData[] } = {};
    d.filter((x) => x.disabled).forEach((x) => {
      const codekey = x.code.split('_').slice(0, -1).join('_');
      if (sels[codekey]) {
        sels[codekey].push(x);
      } else {
        sels[codekey] = [x];
      }
    });
    for (const key in sels) {
      if (Object.prototype.hasOwnProperty.call(sels, key)) {
        let das = sels[key];
        if (bool) {
          console.log(key, 'key-=-=');

          switch (key) {
            case 'LHC_OPT_NOK_9':
              das = das.slice(-11);
              break;
            case 'LHC_OPT_NOK_10':
              das = das.slice(-12);
              break;
            case 'LHC_OPT_NOK_11':
              das = das.slice(-13);
              break;
            case 'LHC_OPT_NOK_12':
              das = das.slice(-14);
              break;
            default: {
              das = das.slice(-10);
            }
          }
        }
        const num = +(key.split('_').pop() || '-1');
        mlis.push(...das);
        if (num > 0) {
          const Clis: BasketData[] = [];
          generateCombinations(
            das.map((x) => x.code),
            num
          ).forEach((code) => {
            Clis.push({
              value: [...d][d.findIndex((x) => x.code == code.join(','))]?.value || 0,
              code: code.join(','),
              disabled: false
            });
          });
          if (Clis.length) {
            mlis.push({
              code: das.map((x) => x.code).join(','),
              value: allValue,
              disabled: false,
              Fss: Clis
            });
          }
        }
      }
    }
    return mlis;
  }

  function LHC_TAILSEQ(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    // 'LHC_COMBZ_2', 'LHC_COMBZ_3', 'LHC_COMBZ_4', 'LHC_COMBZ_5', 'LHC_COMBZ_6', 'LHC_COMBZ_7', 'LHC_COMBZ_8', 'LHC_COMBZ_9', 'LHC_COMBZ_10', 'LHC_COMBZ_11'
    const sels: { [k in string]: BasketData[] } = {};
    d.filter((x) => x.disabled).forEach((x) => {
      const codekey = x.code.split('_').slice(0, -1).join('_');
      if (sels[codekey]) {
        sels[codekey].push(x);
      } else {
        sels[codekey] = [x];
      }
    });
    for (const key in sels) {
      if (Object.prototype.hasOwnProperty.call(sels, key)) {
        const das = sels[key];
        const num = +(key.split('_').at(-2) || '-1');
        mlis.push(...das);
        if (num > 0) {
          const Clis: BasketData[] = [];
          generateCombinations(
            das.map((x) => x.code),
            num
          ).forEach((code) => {
            Clis.push({
              value: [...d][d.findIndex((x) => x.code == code.join(','))]?.value || 0,
              code: code.join(','),
              disabled: false
            });
          });
          if (Clis.length) {
            mlis.push({
              code: das.map((X) => X.code).join(','),
              value: allValue,
              disabled: false,
              Fss: Clis
            });
          }
        }
      }
    }
    return mlis;
  }

  function C11X5_OPT(d: BasketData[], allValue: number) {
    const typeC11X5 = [
      { code: '_TWO', num: 2 },
      { code: '_THREE', num: 3 },
      { code: '_FOUR', num: 4 },
      { code: '_FIVE', num: 5 },
      { code: '_SIX', num: 6 },
      { code: '_SEVEN', num: 7 },
      { code: '_EIGHT', num: 8 },
      { code: '2M_B3', num: 2 },
      { code: '2M_F3', num: 2 },
      { code: '2M_M3', num: 2 },
      { code: '2M_B4', num: 2 },
      { code: '2M_F4', num: 2 },
      { code: '1M_B3', num: 1 },
      { code: '1M_F3', num: 1 },
      { code: '1M_M3', num: 1 },
      { code: '1M_B4', num: 1 },
      { code: '1M_F4', num: 2 }
    ];
    const OPTNum = [{ code: '_ONE', num: 1 }, ...typeC11X5];
    const mlis: BasketData[] = [];
    const _lis = [...d].filter((r) => r.code.indexOf(',') == -1);

    const group = new Set(_lis.map((x) => x.code.split('_').slice(0, -1).join('_')));

    group.forEach((_code) => {
      const lis = _lis.filter((x) => x.disabled && x.code.includes(_code));
      const len = OPTNum.find((x) => _code.includes(x.code))?.num || -1;
      mlis.push(...lis);
      const Clis: BasketData[] = [];
      if (len > -1) {
        generateCombinations(
          lis.map((x) => x.code),
          len
        )
          .map((x) => x.join(','))
          .forEach((code) => {
            Clis.push({
              value: _lis[_lis.findIndex((x) => x.code == code)]?.value || 0,
              code,
              disabled: false
            });
          });
      }
      if (Clis.length) {
        mlis.push({
          code: lis.map((x) => x.code).join(','),
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      }
    });
    return mlis;
  }

  function PK6_OPT(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    const mList = [...d].filter((r) => r.code.indexOf(',') != -1);
    const group = ['NUM'];

    group.forEach((_code) => {
      const lis1 = mList.filter((x) => x.disabled && x.code.includes(_code));
      mlis.push(...lis1);
      lis1.map((item) => {
        const Clis: BasketData[] = [];
        Clis.push({
          code: item.code,
          value: allValue,
          disabled: false
        });
        mlis.push({
          code: item.code,
          value: allValue,
          disabled: false,
          Fss: Clis
        });
      });
    });
    return mlis;
  }
  function PK6_FS(d: BasketData[], allValue: number, len: 2 | 3 | 4 | 5 = 2) {
    const mlis: BasketData[] = d.filter((x) => !x.disabled && x.code.indexOf(',') == -1);

    const _lis = d.filter((r) => r.disabled && r.code.indexOf(',') == -1 && r.code.indexOf('NUM') == -1);

    const group = ['FIRST', 'SECOND', 'THIRD', 'FOURTH', 'FIFTH'];
    group.length = len;
    const datas = group
      .map((_code) => {
        return _lis.filter((x) => x.disabled && x.code.includes(_code));
      })
      .sort((a, b) => b.length - a.length)
      .map((c) => {
        if (c.length) {
          return c;
        } else {
          return [];
        }
      });
    const c = eaveFun([], [...datas]);
    const cFss = [] as string[][];
    c.forEach((arr) => {
      const ll = arr.map((x) => ({ num: x.code.match(/[0-9]+$/)?.[0], code: x.code }));
      if (new Set(ll.map((x) => x.num)).size == len) {
        cFss.push(ll.map((x) => x.code));
      }
    });

    mlis.push(...datas.flat(1).filter((x) => x.code != '*'));
    if (cFss.length) {
      mlis.unshift({
        code: _lis.map((x) => x.code).join(','),
        bool: false,
        disabled: false,
        value: allValue,
        Fss: cFss.map((x) => ({
          code: x.join(','),
          bool: false,
          disabled: true,
          value: allValue
        }))
      });
    }
    const mlist1 = PK6_OPT(d, allValue);
    if (mlist1.length > 0) {
      mlis.push(...mlist1);
    }
    return mlis;
  }

  interface BSSCBasketData {
    number: number;
    list: string[];
    disabled?: boolean;
    groupSizes: number[];
  }

  function eaveFun2(ls: BasketData[][], lss: BasketData[][], groupSizes: number[]): BasketData[][] {
    // 如果所有组都处理完毕，返回最终组合
    if (lss.length === 0 && groupSizes.length === 0) {
      return ls;
    }

    // 如果 lss 或 groupSizes 为空，说明组数不匹配，返回空结果
    if (lss.length === 0 || groupSizes.length === 0) {
      return [];
    }

    // 取出当前组的物品
    const data = lss.shift();

    // 取出当前组需要的物品数量
    const groupSize = groupSizes.shift();

    // 如果当前组没有数据或 groupSize 无效，返回空结果
    if (!data || groupSize === undefined || groupSize < 0 || groupSize > data.length) {
      return [];
    }

    // 生成当前组的所有 groupSize 个物品的组合

    const combinations: BasketData[][] = [];
    generateCombinationsGroup(data, groupSize, [], 0, combinations);
    // 如果还没有开始生成组合
    if (!ls.length) {
      // 初始化组合，每个组合作为一个新组合
      ls = combinations.map((comb) => [...comb]);
    } else {
      // 如果已经有组合，将当前组的组合追加到每个现有组合中
      const dd = [...ls]; // 复制现有组合
      ls = []; // 重置 ls 以存储新组合
      combinations.forEach((comb) => {
        dd.forEach((res) => {
          // 将当前组合追加到每个现有组合中
          ls.push([...res, ...comb]);
        });
      });
    }

    // 递归处理剩余的组
    return eaveFun2(ls, lss, groupSizes);
  }

  function eaveFun5(ls: BasketData[][], lss: BasketData[][], groupSizes: number[]): BasketData[][] {
    // 如果所有组都处理完毕，返回最终组合
    if (lss.length === 0 && groupSizes.length === 0) {
      return ls;
    }

    // 如果 lss 或 groupSizes 为空，说明组数不匹配，返回空结果
    if (lss.length === 0 || groupSizes.length === 0) {
      return [];
    }

    // 取出当前组的物品
    const data = lss.shift();

    // 取出当前组需要的物品数量
    const groupSize = groupSizes.shift();

    // 如果当前组没有数据或 groupSize 无效，返回空结果
    if (!data || groupSize === undefined || groupSize < 0 || groupSize > data.length) {
      return [];
    }

    // 生成当前组的所有 groupSize 个物品的组合

    const combinations: BasketData[][] = [];
    console.log(groupSize);
    if (groupSize == 3) {
      generateCombinationsGroup(data, groupSize, [], 0, combinations);
    } else {
      generatePermutationsGroup(data, groupSize, [], combinations); // 改用排列生成
    }

    // 如果还没有开始生成组合
    if (!ls.length) {
      // 初始化组合，每个组合作为一个新组合
      ls = combinations.map((comb) => [...comb]);
    } else {
      // 如果已经有组合，将当前组的组合追加到每个现有组合中
      const dd = [...ls]; // 复制现有组合
      ls = []; // 重置 ls 以存储新组合
      combinations.forEach((comb) => {
        dd.forEach((res) => {
          // 将当前组合追加到每个现有组合中
          ls.push([...res, ...comb]);
        });
      });
    }

    // 递归处理剩余的组
    return eaveFun5(ls, lss, groupSizes);
  }
  function generatePermutationsGroup(data: BasketData[], k: number, currentComb: BasketData[], result: BasketData[][]) {
    if (currentComb.length === k) {
      result.push([...currentComb]); // 存储当前排列
      return;
    }

    for (let i = 0; i < data.length; i++) {
      if (currentComb.includes(data[i])) continue; // 避免重复选择同一个元素
      currentComb.push(data[i]);
      generatePermutationsGroup(data, k, currentComb, result); // 继续递归
      currentComb.pop(); // 回溯
    }
  }
  // 辅助函数：生成从数组中选取 k 个物品的所有组合
  function generateCombinationsGroup(data: BasketData[], k: number, currentComb: BasketData[], startIndex: number, result: BasketData[][]) {
    if (currentComb.length === k) {
      result.push([...currentComb]);
      return;
    }

    for (let i = startIndex; i < data.length; i++) {
      currentComb.push(data[i]);
      generateCombinationsGroup(data, k, currentComb, i + 1, result);
      currentComb.pop();
    }
  }

  // 生成组合的函数
  function eaveFun3(datas: BasketData[][], M: number): BasketData[][] {
    const combinations: BasketData[][] = [];

    // 递归函数：生成笛卡尔积
    function generateCartesianProduct(selectedArrays: BasketData[][], currentCombination: BasketData[], index: number) {
      if (index === selectedArrays.length) {
        // 如果已经遍历完所有子数组，将当前组合添加到结果中
        combinations.push([...currentCombination]);
        return;
      }

      // 遍历当前子数组的所有元素
      for (const item of selectedArrays[index]) {
        currentCombination.push(item); // 将当前元素添加到组合中
        generateCartesianProduct(selectedArrays, currentCombination, index + 1); // 递归处理下一个子数组
        currentCombination.pop(); // 回溯，移除当前元素
      }
    }

    // 递归函数：从 datas 中任选 M 个子数组
    function selectMArrays(selectedArrays: BasketData[][], startIndex: number, remaining: number) {
      if (remaining === 0) {
        // 如果已经选够 M 个子数组，生成它们的笛卡尔积
        generateCartesianProduct(selectedArrays, [], 0);
        return;
      }

      // 遍历 datas，选择子数组
      for (let i = startIndex; i <= datas.length - remaining; i++) {
        selectedArrays.push(datas[i]); // 选择当前子数组
        selectMArrays(selectedArrays, i + 1, remaining - 1); // 递归选择剩余的子数组
        selectedArrays.pop(); // 回溯，移除当前子数组
      }
    }

    // 开始选择 M 个子数组
    selectMArrays([], 0, M);
    return combinations;
  }
  function BTSSC_OP(d: BasketData[], allValue: number, codeType: number) {
    const mlis: BasketData[] = [];
    const _lis = d.filter((r) => r.disabled && r.code.indexOf(',') == -1);
    const groupMap: Map<string, BSSCBasketData> = new Map<string, BSSCBasketData>();
    if (codeType == 1) {
      groupMap.set('_O2_', { number: 2, list: ['W', 'K', '_H_', '_T_', '_U_'], groupSizes: [2] });
      groupMap.set('_O3_', { number: 2, list: ['W', 'K', '_H_', '_T_', '_U_'], groupSizes: [3] });
      groupMap.set('_O4_', { number: 2, list: ['W', 'K', '_H_', '_T_', '_U_'], groupSizes: [4] });
      groupMap.set('_O2SM_', { number: 2, list: ['_M', '_N'], groupSizes: [2, 1] });
      groupMap.set('_O3SM_', { number: 2, list: ['_M', '_N'], groupSizes: [3, 1] });
      groupMap.set('_O2S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [2, 0] });
      groupMap.set('_O3S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [3, 0] });
      groupMap.set('_O4S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [4, 0] });
    } else if (codeType == 2) {
      groupMap.set('_F2_', { number: 2, list: ['W', 'K'], groupSizes: [2] });
      groupMap.set('_B2_', { number: 2, list: ['_T_', '_U_'], groupSizes: [2] });
      groupMap.set('_F3_', { number: 2, list: ['W', 'K', '_H_'], groupSizes: [3] });
      groupMap.set('_B3_', { number: 2, list: ['K', '_H_', '_U_'], groupSizes: [3] });
    } else if (codeType == 3) {
      groupMap.set('_O2_', { number: 2, list: ['M', 'N'], groupSizes: [2, 2] });
      groupMap.set('_O3_', { number: 2, list: ['M', 'N'], groupSizes: [3, 2] });
      groupMap.set('_24_', { number: 2, list: ['M', 'N'], groupSizes: [4, 4] });
      groupMap.set('_O6_', { number: 2, list: ['M', 'N'], groupSizes: [3, 3] });
      groupMap.set('_12_', { number: 3, list: ['M', 'N', '_S'], groupSizes: [4, 1, 2] });
      groupMap.set('_C6_', { number: 2, list: ['M', 'N'], groupSizes: [4, 2] });
      groupMap.set('_C4_', { number: 3, list: ['M', 'N', '_S'], groupSizes: [4, 1, 1] });
      groupMap.set('_O2SM_', { number: 2, list: ['_M', '_S'], groupSizes: [2, 1] });
      groupMap.set('_O3SM_', { number: 2, list: ['_M', '_S'], groupSizes: [3, 1] });
      groupMap.set('_O2S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [2, 0] });
      groupMap.set('_O3S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [3, 0] });
      groupMap.set('_O6S_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [3, 0] });
      groupMap.set('_O3MX_', { number: 2, list: ['_M', '_N'], disabled: true, groupSizes: [3, 0] });
    }
    // 遍历每个分组

    groupMap.forEach((groupInfo: BSSCBasketData, _number) => {
      // 过滤出符合条件的物品
      const datas = groupInfo.list
        .map((_code) => {
          return _lis.filter((x) => x.disabled && x.code.indexOf(_number + '') > -1 && x.code.includes(_code));
        })
        .map((c) => {
          if (c.length) {
            return c;
          } else {
            return [];
          }
        });
      // 生成组合
      const mdata = new Map<string, BasketData[][]>();
      if (groupInfo.number == 3) {
        const c = eaveFun2([], [...datas], groupInfo.groupSizes);
        // 去重逻辑：优先保留 type 为 1 的对象
        const letterToNumMap: { [k in string]: number } = {
          W: -1,
          K: -2,
          H: -3,
          T: -4,
          U: -5
        };

        c.forEach((res) => {
          const ll = res.map((x) => {
            // 提取最后一个字母
            const lastLetter = x.code.match(/[A-Za-z]$/)?.[0];
            // 提取最后一个数字
            const lastNumber = Number(x.code.match(/\d$/)?.[0]) || 0;

            // 如果最后一个字母在映射表中，则使用映射值；否则使用最后一个数字
            const num = lastLetter !== undefined && lastLetter in letterToNumMap ? letterToNumMap[lastLetter] : lastNumber;
            return {
              num,
              code: x.code
            };
          });
          const deduplicatedArr = deduplicateByNum1(ll);
          if (deduplicatedArr.length == ll.length) {
            // 每组选 2 个，组合的代码为所有物品的 code 拼接
            const str = res.map((x) => x.code).join(',');
            const das = mdata.get(str) || [];
            das.push(res);
            if (_number.includes('SM')) {
              let betNum = 0;
              res.map((x) => {
                if (x.code.includes('_N') || x.code.includes('_S')) {
                  if (x.betNum != undefined && x.betNum > 0) {
                    betNum = x.betNum;
                  }
                }
              });
              if (betNum > 0) {
                // 更新 Map
                for (let i = 0; i < betNum; i++) {
                  // 更新 Map
                  mdata.set(str + '-' + i, das);
                }
              } else {
                mdata.set(str, das);
              }
            } else {
              mdata.set(str, das);
            }
          }
        });
      } else if (groupInfo.groupSizes.length > 1) {
        let c = [];
        if (_number.includes('_O3_') && codeType == 3) {
          c = eaveFun5([], [...datas], groupInfo.groupSizes);
        } else {
          c = eaveFun2([], [...datas], groupInfo.groupSizes);
        }
        c.forEach((res) => {
          // 每组选 2 个，组合的代码为所有物品的 code 拼接
          const str = res.map((x) => x.code).join(',');
          const das = mdata.get(str) || [];
          das.push(res);
          if (_number.includes('SM')) {
            let betNum = 0;
            res.map((x) => {
              if (x.code.includes('_N') || x.code.includes('_S')) {
                if (x.betNum != undefined && x.betNum > 0) {
                  betNum = x.betNum;
                }
              }
            });
            if (betNum > 0) {
              // 更新 Map
              for (let i = 0; i < betNum; i++) {
                // 更新 Map
                mdata.set(str + '-' + i, das);
              }
            } else {
              mdata.set(str, das);
            }
          } else {
            mdata.set(str, das);
          }
        });
      } else {
        const c = datas.filter((r) => r.length > 0);
        const combinations = eaveFun3(c, groupInfo.groupSizes[0]);
        combinations.forEach((res) => {
          const str = res.map((x) => x.code).join(',');
          const das = mdata.get(str) || [];
          das.push(res);
          mdata.set(str, das);
        });
      }

      let type = '';

      // 过滤掉包含 '*' 的组合
      Array.from(mdata.keys())
        .filter((x) => x.indexOf('*') > -1)
        .forEach((x) => {
          mdata.delete(x);
        });

      // 将有效组合添加到结果中
      mlis.push(
        ...datas.flat(1).filter((x) => {
          if (x.code != '*') {
            type = x.type;
          }
          return x.code != '*';
        })
      );

      // 生成最终组合列表
      const Clis: BasketData[] = Array.from(mdata.keys()).map((code) => ({
        code,
        value: allValue,
        disabled: true,
        bool: false
      }));

      if (Clis.length) {
        mlis.push({
          code: _lis
            .filter((x) => x.disabled && x.code.indexOf(_number + '') > -1)
            .map((x) => x.code)
            .join(','),
          bool: false,
          type: type,
          disabled: groupInfo.disabled || false,
          needInput: groupInfo.disabled,
          value: allValue,
          Fss: Clis
        });
      }
    });

    return mlis;
  }
  function deduplicateByNum(arr: any[]) {
    const numMap = new Map(); // 用于存储 num 和对应的对象
    for (const item of arr) {
      if (!numMap.has(item.num)) {
        // 如果 num 未出现过，直接存储
        numMap.set(item.num, item);
      } else if (item.code.includes('_M_')) {
        // 如果 num 已存在，且当前对象的 type 为 1，则替换
        numMap.set(item.num, item);
      }
    }
    return Array.from(numMap.values());
  }
  function deduplicateByNum1(arr: any[]) {
    const numMap = new Map(); // 用于存储 num 和对应的对象
    for (const item of arr) {
      if (!numMap.has(item.num)) {
        // 如果 num 未出现过，直接存储
        numMap.set(item.num, item);
      } else if (item.code.includes('_N_')) {
        // 如果 num 已存在，且当前对象的 type 为 1，则替换
        numMap.set(item.num, item);
      }
    }
    return Array.from(numMap.values());
  }
  function generateCombinationsEave4(deduplicatedArr: any[]) {
    const type1Items = deduplicatedArr.filter((item: any) => item.code.includes('_M_')); // type 为 1 的对象
    const type0Items = deduplicatedArr.filter((item: any) => !item.code.includes('_M_')); // type 为 0 的对象
    const combinations = [];
    // 遍历 type 为 1 的对象
    for (const type1Item of type1Items) {
      // 遍历 type 为 0 的对象，生成两两组合
      for (let i = 0; i < type0Items.length; i++) {
        for (let j = i + 1; j < type0Items.length; j++) {
          combinations.push([type1Item, type0Items[i], type0Items[j]]);
        }
      }
    }
    return combinations;
  }

  function eaveFun4(ls: BasketData[][], groupSizes: number[]): string[][] {
    const c = eaveFun2([], [...ls], groupSizes);
    const cFss = [] as string[][];
    // 去重逻辑：优先保留 type 为 1 的对象
    c.forEach((arr) => {
      const ll = arr.map((x) => ({
        num: Number(x.code.match(/\d$/)?.[0]) || 0, // 提取最后一个数字，并将空值替换为 '0'
        code: x.code
      }));
      const deduplicatedArr = deduplicateByNum(ll);
      const combinations = generateCombinationsEave4(deduplicatedArr);
      combinations.forEach((item) => {
        cFss.push(item.map((x) => x.code));
      });
    });
    return cFss;
  }

  function BTSSC_F2(d: BasketData[], allValue: number, codeType: number) {
    const mlis: BasketData[] = [];
    const _lis = d.filter((r) => r.disabled && r.code.indexOf(',') == -1);
    const groupMap: Map<string, BSSCBasketData> = new Map<string, BSSCBasketData>();
    if (codeType == 1) {
      groupMap.set('_M33_', { number: 2, list: ['_T_', '_U_'], groupSizes: [2] });
      groupMap.set('_M31_', { number: 3, list: ['_M31_'], groupSizes: [2] });
      groupMap.set('_MCB', { number: 2, list: ['_T_', '_U_'], groupSizes: [2] });
      groupMap.set('_MSP', { number: 3, list: ['_MSP'], groupSizes: [1] });
      groupMap.set('_MO1', { number: 3, list: ['_MO1'], groupSizes: [1] });
    } else if (codeType == 2) {
      groupMap.set('_M33_', { number: 2, list: ['_W_', '_K_'], groupSizes: [2] });
      groupMap.set('_M31_', { number: 3, list: ['_M31_'], groupSizes: [2] });
      groupMap.set('_MCB', { number: 2, list: ['_W_', '_K_'], groupSizes: [2] });
      groupMap.set('_MSP', { number: 3, list: ['_MSP'], groupSizes: [1] });
      groupMap.set('_MO1', { number: 3, list: ['_MO1'], groupSizes: [1] });
    } else if (codeType == 3) {
      groupMap.set('_M33_', { number: 2, list: ['_W_', '_K_', '_H_'], groupSizes: [3] });
      groupMap.set('_M31_', { number: 3, list: ['_M31_'], groupSizes: [3] });
      groupMap.set('_MCB', { number: 2, list: ['_W_', '_K_', '_H_'], groupSizes: [3] });
      groupMap.set('_MSP', { number: 3, list: ['_MSP'], groupSizes: [1] });
      groupMap.set('_MO1', { number: 3, list: ['_MO1'], groupSizes: [1] });
    } else if (codeType == 4) {
      groupMap.set('_M33_', { number: 2, list: ['_K_', '_H_', '_T_'], groupSizes: [3] });
      groupMap.set('_M31_', { number: 3, list: ['_M31_'], groupSizes: [3] });
      groupMap.set('_MCB', { number: 2, list: ['_K_', '_H_', '_T_'], groupSizes: [3] });
      groupMap.set('_MSP', { number: 3, list: ['_MSP'], groupSizes: [1] });
      groupMap.set('_MO1', { number: 3, list: ['_MO1'], groupSizes: [1] });
    } else if (codeType == 5) {
      groupMap.set('_B33_', { number: 2, list: ['_H_', '_T_', '_U_'], groupSizes: [3] });
      groupMap.set('_B31_', { number: 3, list: ['_B31_'], groupSizes: [3] });
      groupMap.set('_BCB', { number: 2, list: ['_H_', '_T_', '_U_'], groupSizes: [3] });
      groupMap.set('_BSP', { number: 3, list: ['_BSP'], groupSizes: [1] });
      groupMap.set('_BO1', { number: 3, list: ['_BO1'], groupSizes: [1] });
    } else if (codeType == 6) {
      groupMap.set('_S44_', { number: 2, list: ['_K_', '_H_', '_T_', '_U_'], groupSizes: [4] });
      groupMap.set('_SCB', { number: 2, list: ['_K_', '_H_', '_T_', '_U_'], groupSizes: [4] });
      groupMap.set('_S41_', { number: 3, list: ['_S41_'], groupSizes: [4] });
      groupMap.set('_S24_', { number: 3, list: ['_S24_'], groupSizes: [4] });
      groupMap.set('_S24_', { number: 3, list: ['_S24_'], groupSizes: [4] });
      groupMap.set('_SC6_', { number: 3, list: ['_SC6_'], groupSizes: [2] });
      groupMap.set('_S12_', { number: 5, list: ['_M_', '_S_'], groupSizes: [1, 2] });
      groupMap.set('_SC4_', { number: 4, list: ['_M_', '_S_'], groupSizes: [2] });
    } else if (codeType == 7) {
      groupMap.set('_PO', { number: 3, list: ['_PO'], groupSizes: [1] });
      groupMap.set('_NPO', { number: 3, list: ['_NPO'], groupSizes: [1] });
    } else if (codeType == 8) {
      groupMap.set('_PO', { number: 3, list: ['_PO'], groupSizes: [1] });
    }

    groupMap.forEach((groupInfo: BSSCBasketData, _number) => {
      // 过滤出符合条件的物品
      const datas = groupInfo.list
        .map((_code) => {
          return _lis.filter((x) => x.disabled && x.code.indexOf(_number + '') > -1 && x.code.includes(_code));
        })
        .map((c) => {
          if (c.length) {
            return c;
          } else {
            return [];
          }
        });
      // 生成组合
      const mdata = new Map<string, BasketData[][]>();
      if (groupInfo.number == 3) {
        const c = eaveFun2([], [...datas], groupInfo.groupSizes);
        c.forEach((res) => {
          // 每组选 2 个，组合的代码为所有物品的 code 拼接
          const str = res.map((x) => x.code).join(',');
          const das = mdata.get(str) || [];
          das.push(res);
          if (_number.includes('SP') || _number.includes('O1') || _number.includes('_SM_')) {
            if (res.length > 0) {
              const betNum = res[0].betNum;
              if (betNum != undefined && betNum > 0) {
                // 更新 Map
                for (let i = 0; i < betNum; i++) {
                  // 更新 Map
                  mdata.set(str + '-' + i, das);
                }
              } else {
                mdata.set(str, das);
              }
            }
          } else {
            mdata.set(str, das);
          }
        });
      } else if (groupInfo.number == 2) {
        const c = datas.filter((r) => r.length > 0);
        const sortedC = c.map((subArray) =>
          subArray.sort((a, b) => {
            // 使用 includes 判断 code 中是否包含 H, T, M, N
            const aChar = groupInfo.list.find((char) => a.code.includes(char)); // 找到第一个匹配的字符
            const bChar = groupInfo.list.find((char) => b.code.includes(char)); // 找到第一个匹配的字符
            // 根据 order 中的优先级排序
            // 如果找不到匹配的字符，返回 0（保持顺序不变）
            if (aChar === undefined || bChar === undefined) {
              return 0;
            }
            return groupInfo.list.indexOf(aChar) - groupInfo.list.indexOf(bChar);
          })
        );
        const combinations = eaveFun3(sortedC, groupInfo.groupSizes[0]);
        if (_number.includes('CB')) {
          combinations.forEach((res) => {
            const pre = res.map((item) => item.code).join(',');
            // 生成从 n 到 1 的所有组合
            for (let i = 0; i < res.length; i++) {
              // 获取当前长度的组合
              // 去掉最后 i-1 个元素，保留前面的元素
              const remaining = res.slice(i);
              // 将组合转换为字符串
              const str = pre + remaining.map((x) => x.code).join(',');

              // 获取或初始化当前字符串对应的数组
              const das = mdata.get(str) || [];
              // 将组合添加到数组中
              das.push(remaining);
              // 更新 Map
              mdata.set(str, das);
            }
          });
        } else {
          combinations.forEach((res) => {
            const str = res.map((x) => x.code).join(',');
            const das = mdata.get(str) || [];
            das.push(res);
            mdata.set(str, das);
          });
        }
      } else if (groupInfo.number == 5) {
        const cFss = eaveFun4([...datas], groupInfo.groupSizes);
        mlis.push(...datas.flat(1).filter((x) => x.code != '*'));
        if (cFss.length) {
          // 将每个子数组转换为字符串
          const stringified = cFss.join(',');
          const uniqueStrings = [...new Set(stringified.split(','))];
          mlis.unshift({
            code: uniqueStrings.join(','),
            bool: false,
            disabled: false,
            value: allValue,
            Fss: cFss.map((x) => ({
              code: x.join(','),
              bool: false,
              disabled: true,
              value: allValue
            }))
          });
        }
      } else {
        const c = eaveFun([], [...datas]);
        const cFss = [] as string[][];
        c.forEach((arr) => {
          const ll = arr.map((x) => ({
            num: Number(x.code.match(/\d$/)?.[0]) || 0, // 提取最后一个数字，并将空值替换为 '0'
            code: x.code
          }));
          if (new Set(ll.map((x) => x.num)).size == 2) {
            cFss.push(ll.map((x) => x.code));
          }
        });
        mlis.push(...datas.flat(1).filter((x) => x.code != '*'));
        if (cFss.length) {
          const stringified = cFss.join(',');
          const uniqueStrings = [...new Set(stringified.split(','))];
          mlis.unshift({
            code: uniqueStrings.join(','),
            bool: false,
            disabled: false,
            value: allValue,
            Fss: cFss.map((x) => ({
              code: x.join(','),
              bool: false,
              disabled: true,
              value: allValue
            }))
          });
        }
      }

      if (groupInfo.number < 4) {
        let type = '';

        // 过滤掉包含 '*' 的组合
        Array.from(mdata.keys())
          .filter((x) => x.indexOf('*') > -1)
          .forEach((x) => {
            mdata.delete(x);
          });
        if (!_number.includes('O1')) {
          // 将有效组合添加到结果中
          mlis.push(
            ...datas.flat(1).filter((x) => {
              if (x.code != '*') {
                type = x.type;
              }
              return x.code != '*';
            })
          );
        }
        // 生成最终组合列表
        const Clis: BasketData[] = Array.from(mdata.keys()).map((code) => ({
          code,
          value: allValue,
          disabled: true,
          bool: false
        }));

        if (Clis.length) {
          mlis.push({
            code: _lis
              .filter((x) => x.disabled && x.code.indexOf(_number + '') > -1)
              .map((x) => x.code)
              .join(','),
            bool: false,
            type: type,
            disabled: false,
            value: allValue,
            Fss: Clis
          });
        }
      }
    });

    return mlis;
  }

  function BTSSC_SM(d: BasketData[], allValue: number) {
    const mlis: BasketData[] = [];
    const _lis = d.filter((r) => r.disabled && r.code.indexOf(',') == -1);

    let type = '';
    mlis.push(
      ..._lis.flat(1).filter((x) => {
        if (x.code != '*') {
          type = x.type;
        }
        return x.code != '*';
      })
    );
    const groupMap: Map<string, BSSCBasketData> = new Map<string, BSSCBasketData>();
    groupMap.set('_B3_', { list: ['_S_', '_C_', '_T_'], number: 0, groupSizes: [] });
    groupMap.set('_M3_', { list: ['_S_', '_C_', '_T_'], number: 0, groupSizes: [] });
    groupMap.set('_F3_', { list: ['_S_', '_C_', '_T_'], number: 0, groupSizes: [] });
    groupMap.set('_F2_', { list: ['_S_', '_C_', '_T_'], number: 0, groupSizes: [] });
    groupMap.set('_B2_', { list: ['_S_', '_C_', '_T_'], number: 0, groupSizes: [] });
    groupMap.forEach((groupInfo: BSSCBasketData, _number) => {
      // 过滤出符合条件的物品

      const datas = groupInfo.list
        .map((_code) => {
          return _lis.filter((x) => x.disabled && x.code.indexOf(_number + '') > -1 && x.code.includes(_code));
        })
        .map((c) => {
          if (c.length) {
            return c;
          } else {
            return [];
          }
        });
      datas.map((items) => {
        const mdata = new Map<string, BasketData[][]>();
        items.forEach((item) => {
          // 生成组合
          // 将组合转换为字符串
          const str = item.code;

          const das = mdata.get(str) || [];
          // 将组合添加到数组中
          das.push([item]);
          if (item.betNum != undefined && item.betNum > 0) {
            // 更新 Map
            for (let i = 0; i < item.betNum; i++) {
              // 更新 Map
              mdata.set(str + '-' + i, das);
            }
          } else {
            mdata.set(str, das);
          }
        });

        const Clis: BasketData[] = Array.from(mdata.keys()).map((code) => ({
          code,
          value: allValue,
          disabled: true,
          bool: false
        }));

        if (Clis.length) {
          mlis.push({
            code: items.map((x) => x.code).join(','),
            bool: false,
            type: type,
            disabled: false,
            value: allValue,
            Fss: Clis
          });
        }
      });
    });
    return mlis;
  }

  const rule: {
    [k in string]: (d: BasketData[], allValue: number) => BasketData[];
  } = {
    SSC_G3,
    SSC_G6,
    C11X5_GROUP,
    C11X5_OPT,
    C11X5_DIRECT: C11X5_DIRECT1,
    C11X5_PO: (d, allValue) => BTSSC_F2(d, allValue, 7),
    C11X5_NPO: (d, allValue) => BTSSC_F2(d, allValue, 7),
    KLSF_OPT,
    KC3_3DN: SSC_G6,
    KC3_2DN,
    KC3_2SN,
    C3D_TWOP: (d, allValue) => C3D_TWOP(d, allValue, 'TWOP'),
    C3D_THREEP: (d, allValue) => C3D_TWOP(d, allValue, 'THREEP'),
    LHC_SEQ,
    LHC_COMBZ,
    LHC_OPT_NOK: (d, allValue) => LHC_COMBZ(d, allValue, true),
    LHC_TAILSEQ,
    LUK28_PO: (d, allValue) => BTSSC_F2(d, allValue, 7),
    PK6_FS,
    PK6_F3: (d, allValue) => PK6_FS(d, allValue, 3),
    PK6_F4: (d, allValue) => PK6_FS(d, allValue, 4),
    PK6_F5: (d, allValue) => PK6_FS(d, allValue, 5),
    BTSSC_G6: SSC_G6,
    BTSSC_G3: SSC_G3,
    BTSSC_BSSD: (d, allValue) => BTSSC_OP(d, allValue, 2),
    BTSSC_CB: (d, allValue) => BTSSC_OP(d, allValue, 3),
    BTSSC_OP: (d, allValue) => BTSSC_OP(d, allValue, 1),
    BTSSC_PO: (d, allValue) => BTSSC_F2(d, allValue, 7),
    BTSSC_1M: BTSSC_2M,
    BTSSC_2M,
    BTSSC_B2: (d, allValue) => BTSSC_F2(d, allValue, 1),
    BTSSC_F2: (d, allValue) => BTSSC_F2(d, allValue, 2),
    BTSSC_F3: (d, allValue) => BTSSC_F2(d, allValue, 3),
    BTSSC_B3: (d, allValue) => BTSSC_F2(d, allValue, 5),
    BTSSC_M3: (d, allValue) => BTSSC_F2(d, allValue, 4),
    BTSSC_S4: (d, allValue) => BTSSC_F2(d, allValue, 6),
    BTSSC_SM
  };
  if (data) {
    return rule[type]?.(data.basketData, data.allValue);
  }
  return rule[type];
}
// 丢及到webview 进行计算  仅app处理
