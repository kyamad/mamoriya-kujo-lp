<?php
// Persistent data and credentials stay outside public_html and outside Git.
const AREA_PRIVATE = __DIR__ . '/../../mamoriya-area-private';
function reply($payload, $code = 200) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
function catalog() {
    $v = json_decode(file_get_contents(__DIR__.'/areas.json'), true);
    if (!is_array($v)) reply(['error'=>'地域データを読み込めません。'],503);
    return $v;
}
function all_ids() {
    $ids=[]; foreach(catalog() as $p) foreach($p['areas'] as $a) $ids[]=$a['id']; return $ids;
}
function settings_schema() { return json_decode(file_get_contents(__DIR__.'/settings-schema.json'),true); }
function animal_ids() { return array_column(settings_schema()['animals'],'id'); }
function normalize_settings($v) {
    $defaults=animal_ids();$map=[];
    foreach(all_ids() as $id) $map[$id]=isset($v['areaAnimals'][$id])&&is_array($v['areaAnimals'][$id]) ? array_values(array_intersect($defaults,$v['areaAnimals'][$id])) : $defaults;
    $display=[];foreach(settings_schema()['display'] as $item) $display[$item['id']]=isset($v['display'][$item['id']])&&is_bool($v['display'][$item['id']]) ? $v['display'][$item['id']] : $item['default'];
    $v['areaAnimals']=$map;$v['display']=$display;return $v;
}
function state_read() {
    $path=AREA_PRIVATE.'/state.json';
    if (!file_exists($path)) return normalize_settings(['ids'=>[],'areaAnimals'=>array_fill_keys(all_ids(),[]),'at'=>null,'revision'=>0]);
    $v=json_decode(file_get_contents($path),true);
    if (!is_array($v) || !isset($v['ids'],$v['revision']) || !is_array($v['ids'])) reply(['error'=>'設定を読み込めません。'],503);
    return normalize_settings($v);
}
function start_admin() {
    header('Cache-Control: no-store, max-age=0');
    header('X-Robots-Tag: noindex, nofollow');
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    ini_set('session.use_strict_mode','1');
    session_name('mamoriya_area_admin');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/area-admin/','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Strict']);
    session_start();
    if(isset($_SESSION['login_at']) && time()-$_SESSION['login_at']>28800) $_SESSION=[];
}
function require_admin() { if(empty($_SESSION['admin'])) reply(['error'=>'ログインが必要です。'],401); }
function csrf_token() { if(empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32));return $_SESSION['csrf']; }
function ensure_private() { if(!is_dir(AREA_PRIVATE) || !is_writable(AREA_PRIVATE)) reply(['error'=>'サーバーの保存先を確認してください。'],503); }
function post_body() {
    if(($_SERVER['REQUEST_METHOD']??'GET')!=='POST') reply(['error'=>'POSTのみ利用できます。'],405);
    $origin=$_SERVER['HTTP_ORIGIN']??'';
    if(!$origin || parse_url($origin,PHP_URL_HOST)!==explode(':',$_SERVER['HTTP_HOST'])[0]) reply(['error'=>'送信元を確認できません。'],403);
    if(stripos($_SERVER['CONTENT_TYPE']??'','application/json')!==0) reply(['error'=>'JSONで送信してください。'],415);
    $raw=file_get_contents('php://input',false,null,0,65537);if(strlen($raw)>65536)reply(['error'=>'設定データが大きすぎます。'],413);$body=json_decode($raw,true);
    if(!is_array($body)) reply(['error'=>'送信内容が正しくありません。'],400);
    return $body;
}
