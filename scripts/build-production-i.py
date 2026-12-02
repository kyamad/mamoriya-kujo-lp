"""Build I for production, suspended by default. Includes existing area administration and local IP lookup."""
from pathlib import Path
import re
import json
import shutil
import zipfile
import argparse

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('output')
parser.add_argument('--launch-ready', action='store_true', help='Prepare local upload files without the 503 suspension block; does not upload')
args = parser.parse_args()
out = Path(args.output).resolve()
if out.exists():
    raise SystemExit('Use a new empty output directory')
shutil.copytree(root / 'i', out, ignore=shutil.ignore_patterns('*.md'))
# Keep existing private credentials and ON/OFF state outside this package.
shutil.copytree(root / 'g/area-admin', out / 'area-admin', ignore=shutil.ignore_patterns('*.md'))
shutil.copy2(root / 'g/areas-api.php', out / 'areas-api.php')
# I manages reception areas and animals only; shared H remains unchanged.
schema_path=out/'area-admin/settings-schema.json'
schema=json.loads(schema_path.read_text())
schema['display']=[]
schema_path.write_text(json.dumps(schema,ensure_ascii=False,indent=2)+'\n')
admin=out/'area-admin/index.php'
admin.write_text(re.sub(r'<section class="panel display-panel".*?</section>\n', '', admin.read_text()).replace('受付エリア・害獣とLP表示','受付エリア・害獣').replace('受付・表示管理','受付管理').replace('市区郡ごとの受付害獣と、LPに表示する内容を管理します。','市区郡ごとの受付エリアと受付中の害獣を管理します。'))
app=out/'area-admin/app.js'
code=app.read_text()
code=re.sub(r'^function renderDisplay\(\).*$', '', code, flags=re.M)
code='\n'.join(line for line in code.split('\n') if not line.startswith("$('#display-controls')"))
app.write_text(code.replace('renderDisplay();','').replace('LPの受付・表示設定を更新しました','LPの受付設定を更新しました'))
gtm = '''<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KQGQ6PK3');</script>'''
noscript = '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KQGQ6PK3" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'
for p in out.rglob('*.html'):
    s = p.read_text()
    s = re.sub(r'<meta name="robots"[^>]*>\s*', '', s)
    s = s.replace('I案｜', '').replace('data-mode="preview"', 'data-mode="live"')
    s = s.replace('本番サイトでは、', '当サイトでは、').replace('デザイン確認用ページでは、これらの計測タグは動作しません。', '')
    url = 'https://mamoriya-kujo.com/' + ('' if p.parent == out else 'privacy/')
    s = s.replace('</head>', f'<link rel="canonical" href="{url}">\n' + gtm + '\n</head>')
    s = s.replace('<body>', '<body>\n' + noscript)
    if p.parent == out:
        s = s.replace('</head>', '<meta property="og:type" content="website">\n<meta property="og:title" content="害獣駆除｜迅速対応 まもりや駆除">\n<meta property="og:url" content="https://mamoriya-kujo.com/">\n</head>')
    p.write_text(s)
(out / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://mamoriya-kujo.com/sitemap.xml\n')
(out / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://mamoriya-kujo.com/</loc></url><url><loc>https://mamoriya-kujo.com/privacy/</loc></url></urlset>')
# Packaging is local only. The server is never changed by this script.
suspension = '''ErrorDocument 503 " "
<IfModule mod_headers.c>
Header always set Cache-Control "no-store, max-age=0"
</IfModule>
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{REQUEST_URI} !^/\\.well-known/
RewriteRule ^ - [R=503,L]
</IfModule>
'''
server_config = '''DirectoryIndex index.html
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{REQUEST_URI} !^/\\.well-known/
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} ^www\\.mamoriya-kujo\\.com$ [NC]
RewriteRule ^ https://mamoriya-kujo.com%{REQUEST_URI} [R=301,L]
</IfModule>
'''
(out / '.htaccess').write_text(('' if args.launch_ready else suspension) + server_config)
for p in out.rglob('*'):
    p.chmod(0o755 if p.is_dir() else 0o644)
archive = out.with_suffix('.zip')
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(out.rglob('*')):
        if p.is_file():
            z.write(p, p.relative_to(out))
print(archive)
