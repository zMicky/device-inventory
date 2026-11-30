<?php
// pages/backend/fetch_farmers.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Include database connection (returns PDO instance)
$pdo = require_once __DIR__ . '/db.php';

function attachFarmsAndPonds(PDO $pdo, array &$farmers): void {
    $farmStmt = $pdo->prepare("
        SELECT farm_id, farm_name, purok_street, barangay, municipality, province, created_at
        FROM tb_farm
        WHERE farmer_id = ?
        ORDER BY created_at ASC
    ");
    $pondStmt = $pdo->prepare("
        SELECT pond_id, pond_name, pond_size, fish_type, location_notes, created_at
        FROM tb_pond
        WHERE farm_id = ?
        ORDER BY created_at ASC
    ");

    foreach ($farmers as &$farmer) {
        $farmStmt->execute([$farmer['farmer_id']]);
        $farms = $farmStmt->fetchAll();

        foreach ($farms as &$farm) {
            $pondStmt->execute([$farm['farm_id']]);
            $farm['ponds'] = $pondStmt->fetchAll();
        }
        unset($farm);

        $farmer['farms'] = $farms;
    }
    unset($farmer);
}

$action    = $_GET['action']    ?? 'list';
$farmer_id = isset($_GET['farmer_id']) ? (int)$_GET['farmer_id'] : null;

try {
    if ($action === 'list') {
        $stmt = $pdo->query("
            SELECT
                f.farmer_id,
                f.first_name,
                f.middle_initial,
                f.last_name,
                f.gender,
                f.phone_number,
                f.email,
                f.is_active,
                f.status,
                f.created_at,
                fa.purok_street,
                fa.barangay,
                fa.municipality,
                fa.province
            FROM tb_farmer f
            LEFT JOIN tb_farmer_address fa ON fa.farmer_id = f.farmer_id
            ORDER BY f.created_at DESC
        ");
        $farmers = $stmt->fetchAll();
        attachFarmsAndPonds($pdo, $farmers);
        echo json_encode(['success' => true, 'data' => $farmers]);

    } elseif ($action === 'single' && $farmer_id) {
        $stmt = $pdo->prepare("
            SELECT
                f.farmer_id,
                f.first_name,
                f.middle_initial,
                f.last_name,
                f.gender,
                f.phone_number,
                f.email,
                f.is_active,
                f.status,
                f.created_at,
                fa.purok_street,
                fa.barangay,
                fa.municipality,
                fa.province
            FROM tb_farmer f
            LEFT JOIN tb_farmer_address fa ON fa.farmer_id = f.farmer_id
            WHERE f.farmer_id = ?
            LIMIT 1
        ");
        $stmt->execute([$farmer_id]);
        $farmer = $stmt->fetch();

        if (!$farmer) {
            echo json_encode(['success' => false, 'message' => 'Farmer not found.']);
            exit;
        }

        $farmers = [&$farmer];
        attachFarmsAndPonds($pdo, $farmers);
        echo json_encode(['success' => true, 'data' => $farmer]);

    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid action or missing farmer_id.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB Error: ' . $e->getMessage()]);
}
?>