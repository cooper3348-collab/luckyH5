import Home01 from './home01/index.vue';


const _CUSTOMHOME = {
  THEME_CODE_06: Home01,
  THEME_CODE_07: Home01,
  THEME_CODE_08: Home01,
  THEME_CODE_09: Home01,
  THEME_CODE_10: Home01,
}

// ✅ 包装为带默认组件的映射表
export const CUSTOMHOME = new Proxy(_CUSTOMHOME, {
  get(target, key) {
    const k = String(key)

    // 永远只检查自身属性
    if (Object.prototype.hasOwnProperty.call(target, k)) {
      return target[k]
    }

    // 其他全部走默认
    console.log(`[CUSTOMHOME] 未找到 ${k}，使用默认组件`)
    return Home01
  },
})

