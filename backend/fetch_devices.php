<?php
header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = require 'db.php';

$sql = "SELECT di.inventory_id, di.mac_address, di.serial_number, di.is_claimed, 
               di.claimed_by_farmer_id, di.claimed_at, di.created_at,
               CONCAT(f.first_name, ' ', f.last_name) AS claimed_by_name
        FROM tb_device_inventory di
        LEFT JOIN tb_farmer f ON di.claimed_by_farmer_id = f.farmer_id
        ORDER BY di.created_at DESC";

$stmt = $pdo->query($sql);
$devices = $stmt->fetchAll();

foreach ($devices as &$d) {
    // Changed 'online' to 'claimed'
    $d['status'] = $d['is_claimed'] ? 'claimed' : 'unclaimed';
    $d['claimed_by'] = $d['claimed_by_name'] ?? '';
    $d['date_added'] = date('M d, Y', strtotime($d['created_at']));
}

echo json_encode(['success' => true, 'data' => $devices]);
?>