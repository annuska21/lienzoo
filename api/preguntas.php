<?php

const ORIGENES_PERMITIDOS = array('https://lienzoo.app', 'https://www.lienzoo.app');
const CONSERVACION_MESES = 12;
const DATOS_DIR = '';
const MAX_CUERPO = 4096;
const MAX_TEXTO = 500;
const LIMITE_IP = 20;
const VENTANA_SEG = 600;
const LIMITE_DIA = 2000;
const PRUEBAS = false;

$modoPruebas = PRUEBAS || getenv('CURIOSEA_PRUEBAS') === '1';

header_remove('X-Powered-By');
ini_set('display_errors', '0');
ini_set('log_errors', '0');
error_reporting(0);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function fin($codigo) { http_response_code($codigo); exit; }

function ipClave($ip) {
  if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
    $b = inet_pton($ip);
    if ($b === false) { return $ip; }
    if (substr($b, 0, 12) === str_repeat("\0", 10) . "\xff\xff") { return inet_ntop(substr($b, 12, 4)); }
    return bin2hex(substr($b, 0, 8)) . '/64';
  }
  return $ip;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); fin(405); }

$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origen === '') {
  $ref = $_SERVER['HTTP_REFERER'] ?? '';
  $p = parse_url($ref);
  $origen = ($p && isset($p['scheme'], $p['host'])) ? $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '') : '';
}
$origenOk = in_array($origen, ORIGENES_PERMITIDOS, true) || ($modoPruebas && preg_match('#^http://(localhost|127\.0\.0\.1)(:\d+)?$#', $origen));
if (!$origenOk) { fin(403); }

$largo = isset($_SERVER['CONTENT_LENGTH']) ? (int) $_SERVER['CONTENT_LENGTH'] : 0;
if ($largo > MAX_CUERPO) { fin(413); }
$cuerpo = (string) stream_get_contents(fopen('php://input', 'r'), MAX_CUERPO + 1);
if (strlen($cuerpo) > MAX_CUERPO) { fin(413); }
if ($cuerpo === '') { fin(400); }
$tipo = strtolower($_SERVER['CONTENT_TYPE'] ?? '');
if (strpos($tipo, 'json') !== false) { $datos = json_decode($cuerpo, true); } else { parse_str($cuerpo, $datos); }
if (!is_array($datos)) { fin(400); }

function campo($datos, $k) {
  if (!isset($datos[$k])) { return ''; }
  if (!is_string($datos[$k])) { fin(400); }
  if (!mb_check_encoding($datos[$k], 'UTF-8')) { fin(400); }
  return $datos[$k];
}
function limpiar($s) {
  $s = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s);
  $s = preg_replace('/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}.\-]+\.\p{L}{2,}/u', '[correo]', $s);
  $s = preg_replace('/(?<![\p{L}\p{N}])\+?\d(?:[\s.\-()]*\d){8,}(?![\p{L}\p{N}])/u', '[teléfono]', $s);
  $s = trim(preg_replace('/\s+/u', ' ', $s));
  return mb_substr($s, 0, MAX_TEXTO, 'UTF-8');
}
$pagina = campo($datos, 'pagina');
$util = campo($datos, 'util');
$art = campo($datos, 'a');
if (!in_array($pagina, array('editor', 'ayuda', ''), true) || !in_array($util, array('', 'si', 'no', 'comentario'), true)) { fin(400); }
if (!preg_match('/^[a-z0-9-]{0,60}$/', $art)) { fin(400); }
$q = limpiar(campo($datos, 'q'));
$coment = $util === 'comentario' ? limpiar(campo($datos, 'comentario')) : '';
if ($util === 'comentario' && $coment === '') { fin(400); }
if ($pagina === '') { $pagina = 'editor'; }
if ($util === '' && $q === '') { fin(400); }
if ($util !== '' && $q === '' && $art === '') { fin(400); }

$dir = DATOS_DIR !== '' ? DATOS_DIR : dirname($_SERVER['DOCUMENT_ROOT'] ?? '') . '/lienzoo-datos/ayuda/';
if ($modoPruebas && getenv('CURIOSEA_DATOS')) { $dir = getenv('CURIOSEA_DATOS'); }
$dir = rtrim($dir, '/') . '/';

$raiz = isset($_SERVER['DOCUMENT_ROOT']) ? realpath($_SERVER['DOCUMENT_ROOT']) : false;
if ($raiz === false || $raiz === '' || $raiz === '/') { fin(500); }
$base = rtrim($dir, '/'); $resto = '';
while ($base !== '' && !is_dir($base)) { $resto = '/' . basename($base) . $resto; $base = dirname($base); if ($base === '.' ) { fin(500); } }
$realBase = $base === '' ? false : realpath($base);
if ($realBase === false) { fin(500); }
$previsto = rtrim($realBase, '/') . $resto . '/';
if (strpos($previsto, rtrim($raiz, '/') . '/') === 0 || $previsto === rtrim($raiz, '/') . '/') { fin(500); }

foreach (explode('/', $previsto) as $seg) { if (in_array(strtolower($seg), array('public_html', 'www', 'htdocs', 'httpdocs'), true)) { fin(500); } }
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) { fin(500); }
@chmod($dir, 0700);

$limIp = LIMITE_IP; $limDia = LIMITE_DIA;
if ($modoPruebas) {
  if (getenv('CURIOSEA_LIMITE_IP')) { $limIp = (int) getenv('CURIOSEA_LIMITE_IP'); }
  if (getenv('CURIOSEA_LIMITE_DIA')) { $limDia = (int) getenv('CURIOSEA_LIMITE_DIA'); }
}
$hoy = gmdate('Y-m-d'); $ahora = time();
$fl = @fopen($dir . 'limites.lock', 'c');
if (!$fl) { fin(500); }
@chmod($dir . 'limites.lock', 0600);
flock($fl, LOCK_EX);
$salF = $dir . 'sal-' . $hoy . '.txt';
foreach ((array) glob($dir . 'sal-*.txt') as $f) { if ($f !== $salF) { @unlink($f); } }
if (!is_file($salF)) { file_put_contents($salF, bin2hex(random_bytes(16))); @chmod($salF, 0600); }
$sal = trim((string) file_get_contents($salF));
$hash = hash('sha256', ipClave($_SERVER['REMOTE_ADDR'] ?? '') . '|' . $sal);
$limF = $dir . 'limites.json';
$est = is_file($limF) ? json_decode((string) file_get_contents($limF), true) : null;
if (!is_array($est) || ($est['dia'] ?? '') !== $hoy) { $est = array('dia' => $hoy, 'global' => 0, 'ips' => array()); }
foreach ($est['ips'] as $h => $marcas) {
  $est['ips'][$h] = array_values(array_filter($marcas, function ($t) use ($ahora) { return $t > $ahora - VENTANA_SEG; }));
  if (!$est['ips'][$h]) { unset($est['ips'][$h]); }
}
$mias = $est['ips'][$hash] ?? array();
if ($est['global'] >= $limDia || count($mias) >= $limIp) {
  file_put_contents($limF, json_encode($est)); @chmod($limF, 0600); flock($fl, LOCK_UN); fclose($fl);
  header('Retry-After: 600'); fin(429);
}
$mias[] = $ahora; $est['ips'][$hash] = $mias; $est['global']++;
file_put_contents($limF, json_encode($est)); @chmod($limF, 0600);
flock($fl, LOCK_UN); fclose($fl);

function celda($s) { return ($s !== '' && strpos("=+-@\t\r", $s[0]) !== false) ? "'" . $s : $s; }
$csv = $dir . 'preguntas-' . gmdate('Y-m') . '.csv';
$nuevo = !is_file($csv);
$purgaF = $dir . 'purga.txt';
$ultima = is_file($purgaF) ? trim((string) file_get_contents($purgaF)) : '';
if ($nuevo || $ultima !== gmdate('Y-m-d')) {
  $limite = (int) gmdate('Y') * 12 + (int) gmdate('n') - CONSERVACION_MESES;
  foreach ((array) glob($dir . 'preguntas-*.csv') as $f) {
    if (preg_match('/preguntas-(\d{4})-(\d{2})\.csv$/', $f, $m) && (int) $m[1] * 12 + (int) $m[2] <= $limite) { @unlink($f); }
  }
  file_put_contents($purgaF, gmdate('Y-m-d')); @chmod($purgaF, 0600);
}
$fp = @fopen($csv, 'a');
if (!$fp) { fin(500); }
@chmod($csv, 0600);
flock($fp, LOCK_EX);
if ($nuevo || filesize($csv) === 0) { fputcsv($fp, array('fecha_utc', 'pagina', 'pregunta', 'articulo', 'util', 'comentario'), ',', '"', ''); }
fputcsv($fp, array(gmdate('Y-m-d H:00'), $pagina, celda($q), $art, $util, celda($coment)), ',', '"', '');
fflush($fp); flock($fp, LOCK_UN); fclose($fp);
fin(204);
