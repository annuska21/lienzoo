<?php

const ORIGENES_PERMITIDOS = array('https://lienzoo.app', 'https://www.lienzoo.app');
const CLAVE_ARCHIVO = '';
const DATOS_DIR = '';
const CACHE_SEG = 86400;
const LIMITE_BUSQ_IP = 40;
const LIMITE_IMG_IP = 600;
const VENTANA_SEG = 600;
const LIMITE_PIXABAY_MIN = 90;

const LIMITE_IMG_MIN = 1200;
const MAX_IMG_CACHE = 4000;
const MAX_IMG_CACHE_MB = 300;
const MAX_JSON_CACHE = 20000;
const MAX_CUERPO = 2048;
const POR_PAGINA = 24;
const MAX_PAGINA = 10;
const MAX_IMG_BYTES = 8388608;
const PIXABAY_API = 'https://pixabay.com/api/';
const PRUEBAS = false;

$modoPruebas = PRUEBAS || getenv('LIENZOO_PRUEBAS') === '1';

header_remove('X-Powered-By');
ini_set('display_errors', '0');
error_reporting(0);
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cross-Origin-Resource-Policy: same-origin');

function salir($codigo, $error, $mensaje, $extra = array()) {
  http_response_code($codigo);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
  foreach ($extra as $h) { header($h); }
  echo json_encode(array('error' => $error, 'mensaje' => $mensaje), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function ipClave($ip) {
  if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
    $b = inet_pton($ip);
    if ($b === false) { return $ip; }
    if (substr($b, 0, 12) === str_repeat("\0", 10) . "\xff\xff") { return inet_ntop(substr($b, 12, 4)); }
    return bin2hex(substr($b, 0, 8)) . '/64';
  }
  return $ip;
}

$metodo = $_SERVER['REQUEST_METHOD'] ?? '';
$esImagen = $metodo === 'GET' && isset($_GET['img']);
if (!($metodo === 'POST' || $esImagen)) { salir(405, 'peticion', 'La búsqueda se hace por POST y las imágenes por GET (?img=).', array('Allow: GET, POST')); }

$sfs = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen === '' || $origen === 'null') {
  $p = parse_url($_SERVER['HTTP_REFERER'] ?? '');
  $origen = ($p && isset($p['scheme'], $p['host'])) ? $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '') : '';
}
$origenOk = in_array($origen, ORIGENES_PERMITIDOS, true) || ($modoPruebas && preg_match('#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $origen));
if ($sfs !== '' ? !($sfs === 'same-origin' || ($sfs === 'none' && $modoPruebas)) : !$origenOk) { salir(403, 'origen', 'Esta búsqueda solo se puede usar desde Lienzoo.'); }

$ENTRADA = $_GET;
if (!$esImagen) {
  if (count($_GET)) { salir(400, 'peticion', 'La búsqueda va en el cuerpo de la petición, no en la dirección.'); }
  $largo = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
  if ($largo > MAX_CUERPO) { salir(413, 'peticion', 'La búsqueda es demasiado larga.'); }
  $cuerpo = (string) stream_get_contents(fopen('php://input', 'r'), MAX_CUERPO + 1);
  if (strlen($cuerpo) > MAX_CUERPO) { salir(413, 'peticion', 'La búsqueda es demasiado larga.'); }
  $ENTRADA = array(); parse_str($cuerpo, $ENTRADA);
}
function param($k) {
  global $ENTRADA;
  if (!isset($ENTRADA[$k])) { return ''; }
  if (!is_string($ENTRADA[$k]) || !mb_check_encoding($ENTRADA[$k], 'UTF-8')) { salir(400, 'peticion', 'La búsqueda no es válida.'); }
  return $ENTRADA[$k];
}
if ($esImagen) {
  $id = param('img'); $t = param('t');
  if (!preg_match('/^[1-9][0-9]{0,11}$/', $id) || !in_array($t, array('m', 'g'), true)) { salir(400, 'peticion', 'La imagen pedida no es válida.'); }
} else {
  $q = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', param('q'));
  $q = trim(preg_replace('/\s+/u', ' ', $q));
  while ($q !== '' && strlen(rawurlencode($q)) > 100) { $q = trim(mb_substr($q, 0, mb_strlen($q, 'UTF-8') - 1, 'UTF-8')); }
  $CATS = array('popular', 'backgrounds', 'fashion', 'nature', 'science', 'education', 'feelings', 'health', 'people', 'religion', 'places', 'animals', 'industry', 'computer', 'food', 'sports', 'transportation', 'travel', 'buildings', 'business', 'music');
  $TIPOS = array('foto' => 'photo', 'ilustracion' => 'illustration', 'todas' => 'all');
  $cat = param('cat'); $tipo = param('tipo') === '' ? 'foto' : param('tipo'); $orient = param('orient'); $pag = param('pag') === '' ? '1' : param('pag'); $lang = param('lang') === '' ? 'es' : param('lang');
  if (($cat !== '' && !in_array($cat, $CATS, true)) || !isset($TIPOS[$tipo]) || !in_array($orient, array('', 'horizontal', 'todas'), true) ||
      !preg_match('/^[1-9][0-9]?$/', $pag) || (int) $pag > MAX_PAGINA || !in_array($lang, array('es', 'en', 'pt', 'fr'), true)) { salir(400, 'peticion', 'La búsqueda no es válida.'); }
  if ($q === '' && $cat === '') { $cat = 'popular'; }
}

$raiz = isset($_SERVER['DOCUMENT_ROOT']) ? realpath($_SERVER['DOCUMENT_ROOT']) : false;
if ($raiz === false || $raiz === '' || $raiz === '/') { salir(500, 'config', 'La búsqueda de imágenes no está bien instalada.'); }
$base = dirname($raiz) . '/lienzoo-datos/';
$dir = DATOS_DIR !== '' ? DATOS_DIR : $base . 'imagenes/';
$claveF = CLAVE_ARCHIVO !== '' ? CLAVE_ARCHIVO : $base . 'pixabay-clave.txt';
if ($modoPruebas && getenv('LIENZOO_DATOS')) { $dir = getenv('LIENZOO_DATOS'); }
if ($modoPruebas && getenv('LIENZOO_CLAVE')) { $claveF = getenv('LIENZOO_CLAVE'); }
$dir = rtrim($dir, '/') . '/';
function fueraDeLaWeb($ruta, $raiz) {

  if (file_exists($ruta)) { $rr = realpath($ruta); if ($rr === false) { return false; } $ruta = $rr . (is_dir($rr) ? '/' : ''); }
  $b = rtrim($ruta, '/'); $resto = '';
  while ($b !== '' && $b !== '/' && !is_dir($b)) { $resto = '/' . basename($b) . $resto; $b = dirname($b); }
  $rb = realpath($b === '' ? '/' : $b);
  if ($rb === false) { return false; }
  $prev = rtrim($rb, '/') . $resto . '/';
  if (strpos($prev, rtrim($raiz, '/') . '/') === 0) { return false; }
  foreach (explode('/', $prev) as $seg) { if (in_array(strtolower($seg), array('public_html', 'www', 'htdocs', 'httpdocs'), true)) { return false; } }
  return true;
}
if (!fueraDeLaWeb($dir, $raiz) || !fueraDeLaWeb($claveF, $raiz)) { salir(500, 'config', 'La búsqueda de imágenes no está bien instalada (la caché o la clave están dentro de la web).'); }

$clave = is_readable($claveF) && is_file($claveF) ? trim((string) @file_get_contents($claveF, false, null, 0, 300)) : '';
if (!preg_match('/^[A-Za-z0-9-]{8,100}$/', $clave)) { salir(503, 'sin-clave', 'La búsqueda de imágenes no está configurada.'); }
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) { salir(500, 'config', 'La búsqueda de imágenes no está bien instalada (no se puede crear la caché).'); }

$limB = LIMITE_BUSQ_IP; $limI = LIMITE_IMG_IP;
$CUPO = array('px' => LIMITE_PIXABAY_MIN, 'pi' => LIMITE_IMG_MIN); $MAXJ = MAX_JSON_CACHE; $MAXB = MAX_IMG_CACHE;
if ($modoPruebas && getenv('LIENZOO_CUPO_API')) { $CUPO['px'] = (int) getenv('LIENZOO_CUPO_API'); }
if ($modoPruebas && getenv('LIENZOO_CUPO_IMG')) { $CUPO['pi'] = (int) getenv('LIENZOO_CUPO_IMG'); }
if ($modoPruebas && getenv('LIENZOO_MAX_JSON')) { $MAXJ = (int) getenv('LIENZOO_MAX_JSON'); }
if ($modoPruebas && getenv('LIENZOO_MAX_IMG')) { $MAXB = (int) getenv('LIENZOO_MAX_IMG'); }
if ($modoPruebas && getenv('LIENZOO_LIMITE_BUSQ')) { $limB = (int) getenv('LIENZOO_LIMITE_BUSQ'); }
if ($modoPruebas && getenv('LIENZOO_LIMITE_IMG')) { $limI = (int) getenv('LIENZOO_LIMITE_IMG'); }
$ahora = time(); $hoy = gmdate('Y-m-d');
function conCandado($dir, $fn) {
  $fl = @fopen($dir . 'limites.lock', 'c');
  if (!$fl) { salir(500, 'config', 'La búsqueda de imágenes no está bien instalada.'); }
  @chmod($dir . 'limites.lock', 0600);
  flock($fl, LOCK_EX);
  $f = $dir . 'limites.json';
  $est = is_file($f) ? json_decode((string) file_get_contents($f), true) : null;
  $r = $fn($est);
  file_put_contents($f, json_encode($r[0])); @chmod($f, 0600);
  flock($fl, LOCK_UN); fclose($fl);
  return $r[1];
}
$salF = $dir . 'sal-' . $hoy . '.txt';
foreach ((array) glob($dir . 'sal-*.txt') as $f) { if ($f !== $salF) { @unlink($f); } }
if (!is_file($salF)) { file_put_contents($salF, bin2hex(random_bytes(16))); @chmod($salF, 0600); }
$hash = hash('sha256', ipClave($_SERVER['REMOTE_ADDR'] ?? '') . '|' . trim((string) file_get_contents($salF)));
$tipoLim = $esImagen ? 'i' : 'b';
$permitido = conCandado($dir, function ($est) use ($hoy, $ahora, $hash, $tipoLim, $limB, $limI) {
  if (!is_array($est) || ($est['dia'] ?? '') !== $hoy) { $est = array('dia' => $hoy, 'b' => array(), 'i' => array(), 'px' => array(), 'pi' => array()); }
  foreach (array('b', 'i') as $k) {
    foreach ($est[$k] as $h => $marcas) { $est[$k][$h] = array_values(array_filter($marcas, function ($t) use ($ahora) { return $t > $ahora - VENTANA_SEG; })); if (!$est[$k][$h]) { unset($est[$k][$h]); } }
  }
  $mias = $est[$tipoLim][$hash] ?? array();
  if (count($mias) >= ($tipoLim === 'b' ? $limB : $limI)) { return array($est, false); }
  $mias[] = $ahora; $est[$tipoLim][$hash] = $mias;
  return array($est, true);
});
if (!$permitido) { salir(429, 'limite', 'Demasiadas búsquedas seguidas desde tu conexión. Espera unos minutos.', array('Retry-After: ' . VENTANA_SEG)); }

function cupoPixabay($dir, $ahora, $k = 'px') {
  global $CUPO;
  $tope = $CUPO[$k];
  return conCandado($dir, function ($est) use ($ahora, $k, $tope) {
    if (!is_array($est)) { $est = array('dia' => gmdate('Y-m-d'), 'b' => array(), 'i' => array(), 'px' => array(), 'pi' => array()); }
    $px = array_values(array_filter($est[$k] ?? array(), function ($t) use ($ahora) { return $t > $ahora - 60; }));
    if (count($px) >= $tope) { $est[$k] = $px; return array($est, false); }
    $px[] = $ahora; $est[$k] = $px;
    return array($est, true);
  });
}

$purgaF = $dir . 'purga.txt';
if (!is_file($purgaF) || (int) @file_get_contents($purgaF) < $ahora - 600) {
  file_put_contents($purgaF, (string) $ahora); @chmod($purgaF, 0600);
  $grupos = array('json' => array(), 'bin' => array()); $binBytes = 0;
  foreach (array('busq', 'img', 'bin') as $pre) {
    foreach ((array) glob($dir . $pre . '-*') as $f) {
      $mt = (int) @filemtime($f);
      if ($mt < $ahora - CACHE_SEG) { @unlink($f); continue; }
      if ($pre === 'bin') { $sz = (int) @filesize($f); $binBytes += $sz; $grupos['bin'][] = array($mt, $f, $sz); } else { $grupos['json'][] = array($mt, $f, 0); }
    }
  }
  foreach ($grupos as $g => $lista) {
    usort($lista, function ($a, $b) { return $a[0] - $b[0]; });
    $n = count($lista); $max = $g === 'bin' ? $MAXB : $MAXJ; $i = 0;
    while ($i < $n && ($n - $i > $max || ($g === 'bin' && $binBytes > MAX_IMG_CACHE_MB * 1048576))) { @unlink($lista[$i][1]); $binBytes -= $lista[$i][2]; $i++; }
  }
}
function leerCache($f, $ahora) { if (!is_file($f) || @filemtime($f) < $ahora - CACHE_SEG) { return null; } $j = json_decode((string) @file_get_contents($f), true); return is_array($j) ? $j : null; }
function guardar($f, $datos) { $tmp = $f . '.' . bin2hex(random_bytes(4)); file_put_contents($tmp, $datos); @chmod($tmp, 0600); @rename($tmp, $f); }

function urlPixabayOk($u, $modoPruebas) {
  $p = parse_url($u);
  if (!$p || !isset($p['scheme'], $p['host'])) { return false; }
  if (isset($p['user']) || isset($p['pass']) || strpos($u, '@') !== false || strpos($u, '\\') !== false) { return false; }
  $local = $modoPruebas && $p['scheme'] === 'http' && in_array($p['host'], array('127.0.0.1', 'localhost'), true);
  if (isset($p['port']) && !($p['scheme'] === 'https' && (int) $p['port'] === 443) && !$local) { return false; }
  if ($p['scheme'] === 'https' && in_array(strtolower($p['host']), array('pixabay.com', 'cdn.pixabay.com'), true)) { return true; }
  return $modoPruebas && $p['scheme'] === 'http' && in_array($p['host'], array('127.0.0.1', 'localhost'), true);
}
function traer($url, $max) {
  $ua = 'Lienzoo/15.1 (+https://lienzoo.app/)';
  if (function_exists('curl_init')) {
    $c = curl_init($url);
    $buf = ''; $tipo = '';
    curl_setopt_array($c, array(CURLOPT_RETURNTRANSFER => false, CURLOPT_FOLLOWLOCATION => false, CURLOPT_TIMEOUT => 10, CURLOPT_CONNECTTIMEOUT => 5,
      CURLOPT_USERAGENT => $ua, CURLOPT_HTTPHEADER => array('Accept: application/json, image/*'), CURLOPT_PROTOCOLS => CURLPROTO_HTTPS | CURLPROTO_HTTP,
      CURLOPT_WRITEFUNCTION => function ($ch, $d) use (&$buf, $max) { $buf .= $d; return strlen($buf) > $max ? 0 : strlen($d); }));
    $ok = curl_exec($c);
    $cod = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE); $tipo = (string) curl_getinfo($c, CURLINFO_CONTENT_TYPE);
    curl_close($c);
    if ($ok === false || strlen($buf) > $max) { return array(0, '', ''); }
    return array($cod, $tipo, $buf);
  }
  $ctx = stream_context_create(array('http' => array('method' => 'GET', 'timeout' => 10, 'follow_location' => 0, 'ignore_errors' => true, 'header' => "User-Agent: $ua\r\nAccept: application/json, image/*\r\n")));
  $buf = @file_get_contents($url, false, $ctx, 0, $max + 1);
  if ($buf === false || strlen($buf) > $max) { return array(0, '', ''); }
  $cod = 0; $tipo = '';
  foreach ((array) ($http_response_header ?? array()) as $l) {
    if (preg_match('#^HTTP/\S+\s+(\d{3})#', $l, $m)) { $cod = (int) $m[1]; }
    if (stripos($l, 'Content-Type:') === 0) { $tipo = trim(substr($l, 13)); }
  }
  return array($cod, $tipo, $buf);
}

if (!$esImagen) {
  $api = ($modoPruebas && getenv('LIENZOO_PIXABAY_API')) ? getenv('LIENZOO_PIXABAY_API') : PIXABAY_API;
  $p = array('q' => $q, 'lang' => $lang, 'image_type' => $TIPOS[$tipo], 'orientation' => $orient === 'horizontal' ? 'horizontal' : 'all', 'safesearch' => 'true', 'per_page' => (string) POR_PAGINA, 'page' => $pag);
  if ($cat === 'popular') { $p['order'] = 'popular'; } elseif ($cat !== '') { $p['category'] = $cat; }
  if ($q === '') { unset($p['q']); }
  ksort($p);
  $cacheF = $dir . 'busq-' . hash('sha256', http_build_query($p)) . '.json';
  $res = leerCache($cacheF, $ahora);
  if ($res === null) {
    if (!cupoPixabay($dir, $ahora, 'px')) { salir(429, 'limite-global', 'Hay muchas búsquedas en Lienzoo ahora mismo. Vuelve a probar en un minuto.', array('Retry-After: 60')); }
    list($cod, $ct, $cuerpo) = traer($api . '?' . http_build_query(array('key' => $clave) + $p), 2097152);
    $j = $cod === 200 ? json_decode($cuerpo, true) : null;
    if (!is_array($j) || !isset($j['hits']) || !is_array($j['hits'])) { salir(502, 'pixabay', 'Pixabay no responde ahora mismo.'); }
    $hits = array();
    foreach (array_slice($j['hits'], 0, POR_PAGINA) as $x) {
      if (!is_array($x) || !isset($x['id'], $x['pageURL'], $x['user'], $x['webformatURL'], $x['largeImageURL'])) { continue; }
      $hid = (int) $x['id'];
      $m = preg_replace('/_640(\.[a-z]+)$/', '_340$1', (string) $x['webformatURL']);
      if ($hid <= 0 || !urlPixabayOk($x['pageURL'], false) || !urlPixabayOk($m, $modoPruebas) || !urlPixabayOk($x['largeImageURL'], $modoPruebas)) { continue; }
      $hits[] = array('id' => $hid, 'w' => (int) ($x['imageWidth'] ?? 0), 'h' => (int) ($x['imageHeight'] ?? 0), 'autor' => mb_substr(trim((string) $x['user']), 0, 80, 'UTF-8'),
        'pagina' => (string) $x['pageURL'], 'etiquetas' => mb_substr((string) ($x['tags'] ?? ''), 0, 200, 'UTF-8'), 'tipo' => (string) ($x['type'] ?? ''));
      guardar($dir . 'img-' . $hid . '.json', json_encode(array('m' => $m, 'g' => (string) $x['largeImageURL'])));
    }
    $res = array('total' => min((int) ($j['totalHits'] ?? count($hits)), POR_PAGINA * MAX_PAGINA), 'hits' => $hits);
    guardar($cacheF, json_encode($res, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
  }
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: private, max-age=3600');
  header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
  echo json_encode($res, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function tipoImagen($b) {
  if (strncmp($b, "\xFF\xD8\xFF", 3) === 0) { return 'image/jpeg'; }
  if (strncmp($b, "\x89PNG\r\n\x1A\n", 8) === 0) { return 'image/png'; }
  if (substr($b, 0, 4) === 'RIFF' && substr($b, 8, 4) === 'WEBP') { return 'image/webp'; }
  return '';
}
$binF = $dir . 'bin-' . $id . '-' . $t;
$datos = is_file($binF) && @filemtime($binF) >= $ahora - CACHE_SEG ? (string) @file_get_contents($binF) : '';
if ($datos === '' || tipoImagen($datos) === '') {
  $idx = leerCache($dir . 'img-' . $id . '.json', $ahora);
  if (!$idx || !isset($idx[$t]) || !urlPixabayOk($idx[$t], $modoPruebas)) { salir(404, 'caducada', 'Esta imagen ya no está en la búsqueda. Vuelve a buscar.'); }
  if (!cupoPixabay($dir, $ahora, 'pi')) { salir(429, 'limite-global', 'Hay muchas imágenes pedidas en Lienzoo ahora mismo. Vuelve a probar en un minuto.', array('Retry-After: 60')); }
  list($cod, $ct, $datos) = traer($idx[$t], MAX_IMG_BYTES);
  if ($cod !== 200 || tipoImagen($datos) === '') { salir(502, 'pixabay', 'Pixabay no responde ahora mismo.'); }
  guardar($binF, $datos);
}
header('Content-Type: ' . tipoImagen($datos));
header('Content-Length: ' . strlen($datos));
header('Cache-Control: private, max-age=86400');
header('Content-Disposition: inline');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
echo $datos;
