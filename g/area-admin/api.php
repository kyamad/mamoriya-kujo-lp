<?php
require __DIR__.'/backend.php';
start_admin();
if(($_SERVER['REQUEST_METHOD']??'GET')==='GET') { require_admin();reply(['state'=>state_read(),'csrf'=>csrf_token()]); }
$b=post_body();$action=$b['action']??'';
if($action==='login') {
    ensure_private();
    $configPath=AREA_PRIVATE.'/config.php';
    if(!is_file($configPath)) reply(['error'=>'管理画面の初期設定が必要です。'],503);
    $config=require $configPath;
    $ratePath=AREA_PRIVATE.'/login-'.hash('sha256',$_SERVER['REMOTE_ADDR']??'unknown').'.json';
    $f=fopen($ratePath,'c+'); if(!$f || !flock($f,LOCK_EX)) reply(['error'=>'一時的にログインできません。'],503);
    $attempts=json_decode(stream_get_contents($f),true)?:[];
    $attempts=array_values(array_filter($attempts,function($t){return is_int($t)&&$t>time()-900;}));
    if(count($attempts)>=10){flock($f,LOCK_UN);fclose($f);reply(['error'=>'試行回数が多いため、15分後に再度お試しください。'],429);}
    $password=$b['password']??'';
    $ok=is_string($password)&&strlen($password)<=256&&hash_equals($config['hash'],hash_pbkdf2('sha256',$password,$config['salt'],200000,64));
    if($ok){$attempts=[];}else{$attempts[]=time();}
    rewind($f);ftruncate($f,0);fwrite($f,json_encode($attempts));fflush($f);flock($f,LOCK_UN);fclose($f);
    if(!$ok)reply(['error'=>'パスワードが正しくありません。'],401);
    session_regenerate_id(true);$_SESSION=['admin'=>true,'login_at'=>time()];reply(['ok'=>true]);
}
require_admin();
if(!isset($b['csrf'])||!is_string($b['csrf'])||!hash_equals(csrf_token(),$b['csrf']))reply(['error'=>'画面を再読み込みしてから操作してください。'],403);
if($action==='logout'){$_SESSION=[];session_destroy();reply(['ok'=>true]);}
if($action!=='save')reply(['error'=>'操作が正しくありません。'],400);
if(!isset($b['ids'],$b['revision'])||!is_array($b['ids'])||!is_int($b['revision'])||count($b['ids'])>500)reply(['error'=>'設定内容を確認してください。'],400);
$valid=all_ids();foreach($b['ids'] as $id)if(!is_string($id)||!in_array($id,$valid,true))reply(['error'=>'地域の指定が正しくありません。'],400);
// New fields are optional for older clients; missing fields preserve saved values.
if(array_key_exists('areaAnimals',$b)) {
 if(!is_array($b['areaAnimals'])||count($b['areaAnimals'])!==count($valid))reply(['error'=>'害獣の設定を確認してください。'],400);
 foreach($b['areaAnimals'] as $id=>$animals) {
  if(!in_array($id,$valid,true)||!is_array($animals)||count($animals)>count(animal_ids()))reply(['error'=>'害獣の設定を確認してください。'],400);
  foreach($animals as $animal)if(!is_string($animal)||!in_array($animal,animal_ids(),true))reply(['error'=>'害獣の指定が正しくありません。'],400);
 }
}
if(array_key_exists('display',$b)) {
 $keys=array_column(settings_schema()['display'],'id');
 if(!is_array($b['display'])||count($b['display'])!==count($keys))reply(['error'=>'表示設定を確認してください。'],400);
 foreach($b['display'] as $key=>$value)if(!in_array($key,$keys,true)||!is_bool($value))reply(['error'=>'表示設定が正しくありません。'],400);
}
ensure_private();$f=fopen(AREA_PRIVATE.'/state.lock','c');if(!$f||!flock($f,LOCK_EX))reply(['error'=>'保存できませんでした。'],503);
$old=state_read();if($old['revision']!==$b['revision']){flock($f,LOCK_UN);fclose($f);reply(['error'=>'別の画面で更新されています。再読み込みして最新の設定を確認してください。'],409);}
$state=['ids'=>array_values(array_intersect($valid,array_unique($b['ids']))),'at'=>gmdate('c'),'revision'=>$old['revision']+1];
$state['areaAnimals']=$b['areaAnimals']??$old['areaAnimals'];$state['display']=$b['display']??$old['display'];$state=normalize_settings($state);
$temp=tempnam(AREA_PRIVATE,'state-');$ok=$temp!==false&&file_put_contents($temp,json_encode($state,JSON_UNESCAPED_UNICODE))!==false;
if($ok){chmod($temp,0600);$ok=rename($temp,AREA_PRIVATE.'/state.json');}
flock($f,LOCK_UN);fclose($f);if(!$ok)reply(['error'=>'保存できませんでした。もう一度お試しください。'],503);
reply(['state'=>$state,'csrf'=>csrf_token()]);
