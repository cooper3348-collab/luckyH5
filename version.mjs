import fs from 'fs';
import { execSync } from 'child_process';


const REPLACEMENTS = [
    {
        SOURCE: './src/components/umy-table.vue',
        TARGET: './node_modules/nutui-uniapp/components/table/table.vue',
    },
    {
        SOURCE: './src/components/util.js',
        TARGET: './node_modules/@dcloudio/uni-ui/lib/uni-datetime-picker/util.js',
    },
    {
        SOURCE: './src/components/umy-datetime-picker.vue',
        TARGET: './node_modules/@dcloudio/uni-ui/lib/uni-datetime-picker/uni-datetime-picker.vue',
    }
]

for (const { SOURCE, TARGET } of REPLACEMENTS) {
    const BACKUP = `${TARGET}.bak`;
    console.log(SOURCE)
    if (!fs.existsSync(SOURCE)) {
        console.error(`源文件不存在: ${SOURCE}`);
        process.exit(1);
    }

    if (!fs.existsSync(TARGET)) {
        console.error(`目标文件不存在: ${TARGET}`);
        process.exit(1);
    }

    if (!fs.existsSync(BACKUP)) {
        fs.copyFileSync(TARGET, BACKUP);
        console.log(`备份已创建: ${BACKUP}`);
    }

    fs.copyFileSync(SOURCE, TARGET);
    console.log('NutTable.vue 已被替换为 umy-table.vue 的内容！');
}


const commitId = execSync('git rev-parse --short HEAD').toString().trim();

fs.writeFileSync(
  './src/version.ts',
  `const gitCommit = '${commitId}'\nexport default gitCommit\n`
);

fs.writeFileSync('./version', commitId);

console.log('Version:', commitId);
