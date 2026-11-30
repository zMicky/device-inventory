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

if (!$inventory_id) {
    echo json_encode(['success' => false, 'message' => 'Missing device ID']);
    exit;
}

// Check if device exists and is not claimed
$stmt = $pdo->prepare("SELECT is_claimed FROM tb_device_inventory WHERE inventory_id = ?");
$stmt->execute([$inventory_id]);
$device = $stmt->fetch();

if (!$device) {
    echo json_encode(['success' => false, 'message' => 'Device not found']);
    exit;
}
if ($device['is_claimed']) {
    echo json_encode(['success' => false, 'message' => 'Cannot delete a claimed device']);
    exit;
}

// Delete the device
$stmt = $pdo->prepare("DELETE FROM tb_device_inventory WHERE inventory_id = ?");
if ($stmt->execute([$inventory_id])) {
    echo json_encode(['success' => true, 'message' => 'Device deleted successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to delete device']);
}
?>