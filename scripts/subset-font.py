"""把中文界面字体子集化，生成 src/sass/myfont-subset.woff2。

背景
----
src/sass/myfont.woff2 是完整的思源黑体 SC（3.35 MB），但界面只用到其中一千多个字。
本脚本按「实际用到哪些字」裁剪，产物约 200~500 KB，首屏字体下载量大幅下降。

字符集来源（取并集）
--------------------
  1. ASCII 可打印字符（该字体本身不含拉丁字形，留作占位）
  2. locale/langs/*.json 全部语言包
  3. src/ 下 .vue/.ts/.js/.scss/.json 中出现的字符
  4. 常用中文标点

缺失字符的处理
--------------
字体里没有的字符会被直接丢弃；浏览器渲染时按 CSS 规则自动回退到系统字体，
不会出现豆腐块。代价是这类文字（如后台下发的公告、玩家昵称）会显示为系统字体。

用法
----
    pip install fonttools brotli
    python scripts/subset-font.py

跑完检查打印出来的体积，然后确认 src/sass/init.scss 里的 url 指向 myfont-subset.woff2。

什么时候需要重跑
----------------
新增界面文案引入了子集之外的生僻字时（表现为该处文字变成系统字体）。
把新文案合进来后重跑一次即可。
"""
import os
import sys
import glob

# 允许通过环境变量指定 fonttools 的安装位置（例如装在项目内的临时目录）
extra_path = os.environ.get('FONTTOOLS_PATH')
if extra_path:
    sys.path.insert(0, extra_path)

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_FONT = os.path.join(ROOT, 'src', 'sass', 'myfont.woff2')
OUT_FONT = os.path.join(ROOT, 'src', 'sass', 'myfont-subset.woff2')

EXTRA_PUNCTUATION = '、。！？；：“”‘’（）《》【】…—·～￥％‰°±×÷≤≥≠'


def collect_chars(cmap):
    chars = set(chr(i) for i in range(0x20, 0x7F))

    locale_files = glob.glob(os.path.join(ROOT, 'locale', 'langs', '*.json'))
    for path in locale_files:
        with open(path, encoding='utf-8', errors='ignore') as fh:
            chars.update(fh.read())

    src_files = 0
    for dirpath, _dirnames, filenames in os.walk(os.path.join(ROOT, 'src')):
        for name in filenames:
            if name.endswith(('.vue', '.ts', '.js', '.scss', '.json')):
                src_files += 1
                try:
                    with open(os.path.join(dirpath, name), encoding='utf-8', errors='ignore') as fh:
                        chars.update(fh.read())
                except OSError:
                    pass

    chars.update(EXTRA_PUNCTUATION)
    present = {c for c in chars if ord(c) in cmap}
    return present, len(locale_files), src_files


def main():
    probe = TTFont(SRC_FONT)
    cmap = probe.getBestCmap()
    print('[font] glyphs = %d, cmap = %d' % (probe['maxp'].numGlyphs, len(cmap)))
    probe.close()

    present, locale_count, src_count = collect_chars(cmap)
    print('[charset] %d chars from %d locale file(s) + %d src files'
          % (len(present), locale_count, src_count))

    opts = subset.Options()
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.name_legacy = True
    opts.notdef_outline = True
    opts.drop_tables += ['DSIG']

    font = subset.load_font(SRC_FONT, opts)
    subsetter = subset.Subsetter(options=opts)
    subsetter.populate(text=''.join(sorted(present)))
    subsetter.subset(font)
    font.flavor = 'woff2'
    subset.save_font(font, OUT_FONT, opts)

    src_size = os.path.getsize(SRC_FONT)
    out_size = os.path.getsize(OUT_FONT)
    print('[result] %.1f KB -> %.1f KB (saved %.1f%%)'
          % (src_size / 1024, out_size / 1024, 100.0 * (1 - out_size / src_size)))


if __name__ == '__main__':
    main()
