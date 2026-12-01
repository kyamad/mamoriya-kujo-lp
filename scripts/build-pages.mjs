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
const demo=path.join(output,'h/manage-preview');
fs.mkdirSync(demo,{recursive:true});
for(const file of ['app.js','style.css','logo.png','areas.json','settings-schema.json'])fs.copyFileSync(path.join(root,'g/area-admin',file),path.join(demo,file));
const demoHtml=fs.readFileSync(path.join(root,'g/area-admin/index.php'),'utf8').replace(/^<\?php[\s\S]*?\?>\s*/,'').replace('<body>','<body data-admin-preview>').replace('<span>管理者専用</span>「更新する」を押すと、通常3秒程度でLPへ反映されます。日付が変わっても設定は維持されます。','<span>UI確認用</span>設定はこのブラウザだけに保存され、H案の確認ページで確認できます。本番には反映されません。');
fs.writeFileSync(path.join(demo,'index.html'),demoHtml);
rewrite(output);
console.log(`GitHub Pages build created: ${output}`);

