// 运行：node scripts/test-token-refresh.cjs（需项目开发依赖typescript）。不请求真实接口。
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const ts=require('typescript');
let now=0;
const source=fs.readFileSync('src/utils/tokenRefreshGate.ts','utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText;
const context={exports:{},Date:{now:()=>now},Promise,Error};vm.runInNewContext(js,context);
(async()=>{
 const gate=context.exports.createTokenRefreshGate();let count=0;
 await Promise.all(Array.from({length:30},()=>gate.run('pair',async()=>{count++;return 'new'})));
 assert.equal(count,1);
 const failing=context.exports.createTokenRefreshGate();let failures=0;
 for(let i=0;i<5;i++){
  await assert.rejects(failing.run('old',async()=>{failures++;throw Error('temporary')}));
  await assert.rejects(failing.run('old',async()=>{failures++;return 'should-not-run'}));now+=60001;
 }
 assert.equal(failures,5);
 await assert.rejects(failing.run('old',async()=> 'blocked'));
 assert.equal(await failing.run('new-login',async()=> 'ok'),'ok');
 console.log('PASS: concurrent single flight, cooldown, retry limit, new-session reset');
})().catch(error=>{console.error(error);process.exit(1)});
