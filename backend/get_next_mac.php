<?php
header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = require 'db.php';

// Get all existing MACs that follow the pattern AA:BB:CC:DD:EE:XX
$stmt = $pdo->query("SELECT mac_address FROM tb_device_inventory WHERE mac_address LIKE 'AA:BB:CC:DD:EE:%'");
$macs = $stmt->fetchAll(PDO::FETCH_COLUMN);

$maxSuffix = 0;
foreach ($macs as $mac) {
    $parts = explode(':', $mac);
    $last = end($parts);
    if (ctype_xdigit($last) && strlen($last) == 2) {
        $val = hexdec($last);
        if ($val > $maxSuffix) $maxSuffix = $val;
    }
}

$nextSuffix = strtoupper(str_pad(dechex($maxSuffix + 1), 2, '0', STR_PAD_LEFT));
$nextMac = "AA:BB:CC:DD:EE:$nextSuffix";

echo json_encode(['success' => true, 'mac' => $nextMac]);
?>