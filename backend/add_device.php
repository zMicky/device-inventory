<?php
header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = require 'db.php';

$input = json_decode(file_get_contents('php://input'), true);
$mac = trim($input['mac_address'] ?? '');
$serial = trim($input['serial_number'] ?? '');

if (empty($serial)) {
    echo json_encode(['success' => false, 'message' => 'Serial number is required']);
    exit;
}

// Auto‑generate MAC if not provided or empty
if (empty($mac)) {
    // Get highest existing suffix
    $stmt = $pdo->query("SELECT mac_address FROM tb_device_inventory WHERE mac_address LIKE 'AA:BB:CC:DD:EE:%'");
    $macs = $stmt->fetchAll(PDO::FETCH_COLUMN);
    $maxSuffix = 0;
    foreach ($macs as $existingMac) {
        $parts = explode(':', $existingMac);
        $last = end($parts);
        if (ctype_xdigit($last) && strlen($last) == 2) {
            $val = hexdec($last);
            if ($val > $maxSuffix) $maxSuffix = $val;
        }
    }
    $nextSuffix = strtoupper(str_pad(dechex($maxSuffix + 1), 2, '0', STR_PAD_LEFT));
    $mac = "AA:BB:CC:DD:EE:$nextSuffix";
} else {
    // Validate MAC format
    if (!preg_match('/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/', $mac)) {
        echo json_encode(['success' => false, 'message' => 'Invalid MAC address format']);
        exit;
    }
    // Check for duplicate only if user provided MAC manually
    $stmt = $pdo->prepare("SELECT inventory_id FROM tb_device_inventory WHERE mac_address = ?");
    $stmt->execute([$mac]);
    if ($stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'MAC address already exists']);
        exit;
    }
}

// Insert the device
$stmt = $pdo->prepare("INSERT INTO tb_device_inventory (mac_address, serial_number, is_claimed) VALUES (?, ?, 0)");
if ($stmt->execute([$mac, $serial])) {
    echo json_encode(['success' => true, 'message' => 'Device added successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to add device']);
}
?>