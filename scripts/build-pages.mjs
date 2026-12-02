import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, '_site');
const basePath = '/mamoriya-kujo-lp/';
const excluded = new Set(['.git', '.github', '_site', 'scripts', 'tests']);

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (excluded.has(entry.name) || entry.name === '.gitignore' || entry.name === 'README.md') continue;
  fs.cpSync(path.join(root, entry.name), path.join(output, entry.name), {
    recursive: true,
    filter(source) {
      return !source.split(path.sep).some((part) => excluded.has(part)) && !/\.(?:md|py|swift|log)$/i.test(source) && !/(?:generation-record|source-manifest)\.json$/.test(source);
    },
  });
}

function rewrite(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      rewrite(target);
      continue;
    }
    if (!/\.(?:html|css|js)$/.test(entry.name) || entry.name.endsWith('.min.js')) continue;
    const source = fs.readFileSync(target, 'utf8');
    const prefixed = source.replace(/(["'])\/(?!\/|mamoriya-kujo-lp\/)/g, `$1${basePath}`);
    if (prefixed !== source) fs.writeFileSync(target, prefixed);
  }
}

// Auth-free UI demo: local browser storage only. Never shipped by the production builder.
for(const variant of ['h','i']){
 const demo=path.join(output,variant,'manage-preview');fs.mkdirSync(demo,{recursive:true});
 for(const file of ['app.js','style.css','logo.png','areas.json','settings-schema.json'])fs.copyFileSync(path.join(root,'g/area-admin',file),path.join(demo,file));
 let html=fs.readFileSync(path.join(root,'g/area-admin/index.php'),'utf8').replace(/^<\?php[\s\S]*?\?>\s*/,'').replace('<body>','<body data-admin-preview>').replace('<span>管理者専用</span>「更新する」を押すと、通常3秒程度でLPへ反映されます。日付が変わっても設定は維持されます。',`<span>UI確認用</span>設定はこのブラウザだけに保存され、${variant.toUpperCase()}案の確認ページで確認できます。本番には反映されません。`);
 fs.writeFileSync(path.join(demo,'index.html'),html);
 if(variant==='i'){
  const app=path.join(demo,'app.js');fs.writeFileSync(app,fs.readFileSync(app,'utf8').replace('mamoriya-h-admin-preview-v2','mamoriya-i-admin-preview-v2'));
  const schemaPath=path.join(demo,'settings-schema.json'),schema=JSON.parse(fs.readFileSync(schemaPath,'utf8'));
  schema.display=[];
  fs.writeFileSync(path.join(demo,'index.html'),html.replace('受付エリア・害獣とLP表示','受付エリア・害獣').replace('受付・表示管理','受付管理').replace('市区郡ごとの受付害獣と、LPに表示する内容を管理します。','市区郡ごとの受付エリアと受付中の害獣を管理します。').replace(/<section class="panel display-panel".*?<\/section>\n/,''));
  fs.writeFileSync(app,fs.readFileSync(app,'utf8').replace(/^function renderDisplay\(\).*$/m,'').replace(/^\$\('#display-controls'\).*\n/m,'').replace('renderDisplay();','').replace('LPの受付・表示設定を更新しました','LPの受付設定を更新しました'));
  fs.writeFileSync(schemaPath,JSON.stringify(schema,null,2));
 }
}
rewrite(output);
console.log(`GitHub Pages build created: ${output}`);

