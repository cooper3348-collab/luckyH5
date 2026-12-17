/** @type {import('tailwindcss').Config} */

module.exports = {
  corePlugins: {
    // 预设样式
    // preflight: false, // 一般uniapp都有预设样式，所以不需要tailwindcss的预设

    // 以下功能小程序不支持
    space: false, // > 子节点选择器
    divideWidth: false,
    divideColor: false,
    divideStyle: false,
    divideOpacity: false
  },
  content: [
    './pages/**/*.{vue,js,ts,jsx,tsx}',
    './components/**/*.{vue,js,ts,jsx,tsx}',
    './uni_modules/**/*.{vue,js,ts,jsx,tsx}',
    './App.{vue,js,ts,jsx,tsx}',
    '!./vueh5/**/*',
    '!./src/static/**/*'
  ],
  theme: {
    extend: {}
  },
  plugins: []
};
