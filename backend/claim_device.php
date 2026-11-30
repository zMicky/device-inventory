<?php
header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = require 'db.php';
$input = json_decode(file_get_contents('php://input'), true);

$inventory_id = $input['inventory_id'] ?? null;
$farmer_id = $input['farmer_id'] ?? null;

if (!$inventory_id || !$farmer_id) {
    echo json_encode(['success' => false, 'message' => 'Missing device or farmer ID']);
    exit;
}


$stmt = $pdo->prepare("SELECT is_claimed, mac_address, serial_number FROM tb_device_inventory WHERE inventory_id = ?");
$stmt->execute([$inventory_id]);
$device = $stmt->fetch();

if (!$device) {
    echo json_encode(['success' => false, 'message' => 'Device not found']);
    exit;
}
if ($device['is_claimed']) {
    echo json_encode(['success' => false, 'message' => 'Device already claimed']);
    exit;
}

// Update inventory
$stmt = $pdo->prepare("UPDATE tb_device_inventory 
                       SET is_claimed = 1, claimed_by_farmer_id = ?, claimed_at = NOW() 
                       WHERE inventory_id = ?");
$update = $stmt->execute([$farmer_id, $inventory_id]);

if (!$update) {
    echo json_encode(['success' => false, 'message' => 'Failed to claim device']);
    exit;
}

// Optionally create entry in tb_device (active device)
$stmt = $pdo->prepare("INSERT INTO tb_device (mac_address, farmer_id, device_name, status, created_at) 
                       VALUES (?, ?, ?, 'pending_setup', NOW())");
$stmt->execute([$device['mac_address'], $farmer_id, $device['serial_number']]);

echo json_encode(['success' => true, 'message' => 'Device claimed successfully']);
?>