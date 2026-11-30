"""Package G/7-B for mamoriya-kujo.com without altering the GitHub preview."""
from pathlib import Path
import re, shutil, sys, zipfile
root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve()
if out.exists():
    raise SystemExit('Use a new empty output directory')
out.mkdir(parents=True)
for p in (root/'g').iterdir():
    if p.is_dir(): shutil.copytree(p, out/p.name, ignore=shutil.ignore_patterns('*.md', '*.py', '*.swift', '*.log', 'generation-record.json', 'source-manifest.json'))
    elif p.suffix in {'.html','.css','.js','.php'} and p.name != 'preview-guard.js': shutil.copy2(p,out/p.name)
# Bring across shared resources that G actually references (including CSS dependencies).
queue = list(out.rglob('*.html'))+list(out.rglob('*.css'))+list(out.glob('*.js'))
seen=set()
while queue:
    p=queue.pop()
    if p in seen: continue
    seen.add(p)
    s=p.read_text()
    if p.parent==out or p==out/'index.html':
        for rel in re.findall(r'\.\./((?:_mock|wp-content)/[^\s\"\x27)<>?,]+)',s):
            src=root/rel; dest=out/rel
            if src.is_file() and not dest.exists():
                dest.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(src,dest)
                if dest.suffix in {'.css','.js'}: queue.append(dest)
        s=s.replace('../_mock/','_mock/').replace('../wp-content/','wp-content/')
    for ref in re.findall(r'url\([\"\x27]?([^\"\x27)]+)',s):
        if ref.startswith(('data:','http:','https:','/')): continue
        dest=(p.parent/ref.split('?')[0]).resolve()
        if dest.exists() or not dest.is_relative_to(out): continue
        src=root/dest.relative_to(out)
        if src.is_file():
            dest.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(src,dest)
    p.write_text(s)
html=(out/'index.html').read_text()
html=html.replace('<meta name="robots" content="noindex,nofollow">','').replace('<script src="preview-guard.js"></script>','')
for sid in ('mk-src-capture','snow-monkey-forms-js-before','snow-monkey-forms-js','snow-monkey-forms-js-after'):
    html=re.sub(r'<script\b[^>]*\bid="'+sid+r'"[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'<script[^>]*class="yoast-schema-graph"[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'<meta name="(?:ti-site-data|google-site-verification|generator|msapplication-TileImage)"[^>]*>','',html)
html=html.replace('content="https://mamoriya-kujo.com"','content="https://mamoriya-kujo.com/"').replace('https://kyamad.github.io/mamoriya-kujo-lp/g/','https://mamoriya-kujo.com/')
html=html.replace('<head>','<head>\n<link rel="canonical" href="https://mamoriya-kujo.com/">')
html=html.replace('content="assets/mamoriya/social-card.png"','content="https://mamoriya-kujo.com/assets/mamoriya/social-card.png"')
gtm='''<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KQGQ6PK3');</script>'''
html=html.replace('<!-- Google Tag Manager -->\n\n','<!-- Google Tag Manager -->\n'+gtm+'\n')
html=html.replace('<!-- Google Tag Manager (noscript) -->\n\n','<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KQGQ6PK3" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n')
(out/'index.html').write_text(html)
p=out/'logo-comparison.js'
s=p.read_text();s=re.sub(r'  document.title = .*?;','',s);p.write_text(s)
p=out/'privacy/index.html'
s=p.read_text().replace('<meta name="robots" content="noindex,nofollow">','')
s=s.replace('当サイトでは、アクセス解析・広告計測のためのCookieは使用していません。','当サイトでは、Google タグ マネージャーを通じてGoogle アナリティクスを使用し、閲覧状況や電話・LINE相談ボタンの操作を計測します。Google アナリティクスはCookie等を利用してアクセス情報を収集します。電話の通話内容やLINEのメッセージ内容は収集しません。収集した情報は、サイトの改善と相談導線の利用状況の把握に使用します。')
s=s.replace('<p>LINE等の外部サービス', '<p>Googleによる情報の利用については、<a href="https://policies.google.com/technologies/partner-sites" rel="noopener">Googleの案内</a>をご確認ください。Cookieはブラウザの設定で無効にできます。</p>\n      <p>LINE等の外部サービス')
s=s.replace('<a href="../../low/">特定商取引法に基づく表記</a>', '<a href="../#company">運営会社情報</a>')
s=s.replace('</head>',gtm+'\n</head>');p.write_text(s)
(out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: https://mamoriya-kujo.com/sitemap.xml\n')
(out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://mamoriya-kujo.com/</loc></url><url><loc>https://mamoriya-kujo.com/privacy/</loc></url></urlset>')
# HTTPS and canonical host; leave ACME validation accessible.
(out/'.htaccess').write_text('DirectoryIndex index.html\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{REQUEST_URI} !^/\\.well-known/\nRewriteCond %{HTTPS} !=on [OR]\nRewriteCond %{HTTP_HOST} ^www\\.mamoriya-kujo\\.com$ [NC]\nRewriteRule ^ https://mamoriya-kujo.com%{REQUEST_URI} [R=301,L]\n</IfModule>\n')
# Keep public access suspended until a separate explicit launch decision.
suspension = 'ErrorDocument 503 " "\n<IfModule mod_headers.c>\nHeader always set Cache-Control "no-store, max-age=0"\n</IfModule>\n<IfModule mod_rewrite.c>\nRewriteEngine On\nRewriteCond %{REQUEST_URI} !^/\\.well-known/\nRewriteRule ^ - [R=503,L]\n</IfModule>\n'
htaccess = out/'.htaccess'
htaccess.write_text(suspension + htaccess.read_text())
# Normalize public asset permissions instead of preserving private local modes.
for p in out.rglob('*'):
    p.chmod(0o755 if p.is_dir() else 0o644)
archive=out.parent/(out.name+'.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
    for p in out.rglob('*'):
        if p.is_file(): z.write(p,p.relative_to(out))
print(archive, archive.stat().st_size)
