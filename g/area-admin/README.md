# 対応エリア管理（本番）

- 管理画面: https://mamoriya-kujo.com/area-admin/
- 公開フィード: /areas-api.php（GET専用、認証情報やパスワードは返さない）
- 管理操作: /area-admin/api.php（ログイン、CSRF保護付き保存・ログアウト）
- 設定・資格情報: public_htmlの外の /home/アカウント/mamoriya-area-private/
  - config.php: ソルト・PBKDF2-SHA256ハッシュ（200,000回）
  - state.json: 選択地域ID、更新日時、revision
  - state.lock: 書き込み排他用
  - login-*.json: 接続元単位のログイン試行制限
- パスワード平文はサーバー・Gitに保存しない。ログイン情報は管理者へ別途ローカルファイルで提供。
- 初期状態は全エリアON。以後は保存値を維持。全OFFでは受付バナー非表示。
- 更新時は原子的書き換え、revision競合を409で拒否。エラー時は既存設定を維持。
- LPは30秒ごと・再表示時にGET。日付はAsia/Tokyoの当日。2分以上取得できない場合はバナー非表示。
- GitHub Gプレビューは本番公開フィードを読み込む。管理APIは本番PHP環境のみで動作。
- サーバー移行・復旧時はprivateディレクトリも別途バックアップ・復元する。通常のサイト再配置でstate/configを上書きしない。
- 地域名・区分の参考URLはareas.json内source。SUUMOの地域一覧に基づく、東京・神奈川・埼玉・千葉の205区分（島しょ等の非掲載地域は含まない）。

2026-11-30 本番検証: 未ログイン401、ログイン成功、同一設定保存、CSRF不正403、外部Origin403、地域ID不正400、revision競合409、ログアウト後401、公開フィード反映を確認。
