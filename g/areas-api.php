<?php
header('Access-Control-Allow-Origin: *');
require __DIR__.'/area-admin/backend.php';
if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET')reply(['error'=>'GETのみ利用できます。'],405);
$state=state_read();$rows=[];
foreach(catalog() as $p)foreach($p['areas'] as $a)if(in_array($a['id'],$state['ids'],true))$rows[]=['id'=>$a['id'],'label'=>$p['name'].$a['name']];
reply(['areas'=>$rows,'updatedAt'=>$state['at'],'revision'=>$state['revision'],'date'=>(new DateTime('now',new DateTimeZone('Asia/Tokyo')))->format('m/d')]);
