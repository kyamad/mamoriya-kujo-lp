<?php
// Local DB-IP Lite lookup. No visitor IP is sent to a third party or saved here.
function area_prefecture($ip) {
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) return null;
    $packed = @inet_pton($ip);
    if ($packed === false) return null;
    // Normalize IPv4-mapped IPv6 addresses.
    if (strlen($packed) === 16 && substr($packed, 0, 12) === str_repeat("\0",10)."\xff\xff") $packed=substr($packed,12);
    $size=strlen($packed); $path=__DIR__.'/geo-ipv'.($size===4?'4':'6').'.bin';
    $file=@fopen($path,'rb'); if (!$file) return null;
    $width=$size*2+1; $lo=0; $hi=intdiv(filesize($path),$width)-1;
    $names=[1=>'tokyo',2=>'kanagawa',3=>'saitama',4=>'chiba'];
    try {
        while ($lo <= $hi) {
            $mid=intdiv($lo+$hi,2); fseek($file,$mid*$width); $r=fread($file,$width);
            if (strlen($r)!==$width) return null;
            if (strcmp($packed,substr($r,0,$size))<0) $hi=$mid-1;
            elseif (strcmp($packed,substr($r,$size,$size))>0) $lo=$mid+1;
            else return $names[ord($r[$size*2])]??null;
        }
        return null;
    } finally { fclose($file); }
}
