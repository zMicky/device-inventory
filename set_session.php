<?php
session_start();

// Get the JSON data sent from JavaScript
$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['admin_id']) && !empty($data['admin_id'])) {
    $_SESSION['admin_id'] = $data['admin_id'];
    $_SESSION['admin_name'] = $data['name'] ?? 'Admin';
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false]);
}
?>