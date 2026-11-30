<?php
header('Content-Type: application/json');
session_start();

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$pdo = require 'db.php';
$search = trim($_GET['search'] ?? '');

if (strlen($search) < 2) {
    echo json_encode(['success' => true, 'data' => []]);
    exit;
}

$stmt = $pdo->prepare("SELECT farmer_id, first_name, last_name, email, phone_number 
                       FROM tb_farmer 
                       WHERE status = 'approved' 
                       AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)
                       LIMIT 20");
$like = "%$search%";
$stmt->execute([$like, $like, $like]);
$farmers = $stmt->fetchAll();

echo json_encode(['success' => true, 'data' => $farmers]);
?>