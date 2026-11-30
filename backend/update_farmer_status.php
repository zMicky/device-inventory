<?php
// pages/backend/update_farmer_status.php
header('Content-Type: application/json');


$pdo = require_once __DIR__ . '/db.php';

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request method.';
    echo json_encode($response);
    exit;
}

$farmer_id = isset($_POST['farmer_id']) ? (int)$_POST['farmer_id'] : 0;
$action    = isset($_POST['action']) ? $_POST['action'] : '';
$reason    = isset($_POST['reason']) ? trim($_POST['reason']) : '';

if ($farmer_id <= 0 || !in_array($action, ['approve', 'reject']) || empty($reason)) {
    $response['message'] = 'Missing required fields (farmer_id, action, reason).';
    echo json_encode($response);
    exit;
}

// Fetch farmer details
$stmt = $pdo->prepare("SELECT first_name, last_name, email, status, is_active FROM tb_farmer WHERE farmer_id = ?");
$stmt->execute([$farmer_id]);
$farmer = $stmt->fetch();

if (!$farmer) {
    $response['message'] = 'Farmer not found.';
    echo json_encode($response);
    exit;
}

// Prevent re-processing if already approved/rejected
if ($action === 'approve' && $farmer['status'] !== 'pending') {
    $response['message'] = 'Farmer is already ' . $farmer['status'] . '. Cannot approve.';
    echo json_encode($response);
    exit;
}
if ($action === 'reject' && $farmer['status'] !== 'pending') {
    $response['message'] = 'Farmer is already ' . $farmer['status'] . '. Cannot reject.';
    echo json_encode($response);
    exit;
}

// Update database
$newStatus = ($action === 'approve') ? 'approved' : 'rejected';
$is_active = ($action === 'approve') ? 1 : 0;

$updateStmt = $pdo->prepare("UPDATE tb_farmer SET status = ?, is_active = ? WHERE farmer_id = ?");
$updateStmt->execute([$newStatus, $is_active, $farmer_id]);

// --- Send email via Brevo (no class, direct cURL) ---
$brevoApiKey = '';
$senderEmail = 'p3dz123@gmail.com';
$senderName  = 'SAMS';

$subject = ($action === 'approve') ? 'Your farmer application has been approved' : 'Your farmer application has been rejected';
$actionText = ($action === 'approve') ? 'approved' : 'rejected';

$htmlContent = "
<html>
<head><title>$subject</title></head>
<body style='font-family: Arial, sans-serif;'>
    <h2>Dear {$farmer['first_name']} {$farmer['last_name']},</h2>
    <p>Your farmer registration has been <strong>$actionText</strong>.</p>
    <p><strong>Reason:</strong> $reason</p>
    <p>If you have any questions, please contact our support team.</p>
    <br>
    <p>Best regards,<br>SAMS Team</p>
</body>
</html>
";

$textContent = "Dear {$farmer['first_name']} {$farmer['last_name']},\n\nYour farmer registration has been $actionText.\n\nReason: $reason\n\nBest regards,\nSAMS Team";

$postData = [
    'sender' => ['email' => $senderEmail, 'name' => $senderName],
    'to' => [['email' => $farmer['email'], 'name' => $farmer['first_name'] . ' ' . $farmer['last_name']]],
    'subject' => $subject,
    'htmlContent' => $htmlContent,
    'textContent' => $textContent
];

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => 'https://api.brevo.com/v3/smtp/email',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'accept: application/json',
        'api-key: ' . $brevoApiKey,
        'content-type: application/json'
    ],
    CURLOPT_POSTFIELDS => json_encode($postData)
]);

$emailResponse = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode !== 201) {
    error_log("Brevo email failed for farmer $farmer_id: $emailResponse");
    $response['message'] = "Status updated, but email notification could not be sent. (HTTP $httpCode)";
} else {
    $response['message'] = "Farmer {$action}d successfully. Email notification sent.";
}

$response['success'] = true;
echo json_encode($response);
?>