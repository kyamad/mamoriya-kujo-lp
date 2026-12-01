<?php
header('Access-Control-Allow-Origin: *');
require __DIR__.'/area-admin/backend.php';
if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET')reply(['error'=>'GETのみ利用できます。'],405);
require __DIR__.'/area-admin/geolocation.php';
$state=state_read();$rows=[];$animalLabels=array_column(settings_schema()['animals'],'label','id');
foreach(catalog() as $p)foreach($p['areas'] as $a)if(in_array($a['id'],$state['ids'],true)&&count($state['areaAnimals'][$a['id']]))$rows[]=['id'=>$a['id'],'label'=>$p['name'].$a['name'],'prefecture'=>$p['id'],'animals'=>array_map(function($id)use($animalLabels){return $animalLabels[$id];},$state['areaAnimals'][$a['id']])];
// Use the server-resolved client address, never untrusted forwarded headers.
$prefecture=area_prefecture($_SERVER['REMOTE_ADDR']??'');
reply(['display'=>$state['display'],'prefecture'=>$prefecture,'areas'=>$rows,'updatedAt'=>$state['at'],'revision'=>$state['revision'],'date'=>(new DateTime('now',new DateTimeZone('Asia/Tokyo')))->format('m/d')]);
