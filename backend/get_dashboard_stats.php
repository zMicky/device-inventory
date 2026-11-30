<?php
// backend/get_dashboard_stats.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/db.php'; // Your PDO connection

try {
    // Total farmers
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM tb_farmer");
    $totalFarmers = $stmt->fetch()['total'];

    // Active farmers (is_active = 1)
    $stmt = $pdo->query("SELECT COUNT(*) as active FROM tb_farmer WHERE is_active = 1");
    $activeFarmers = $stmt->fetch()['active'];

    // Pending approvals (status = 'pending')
    $stmt = $pdo->query("SELECT COUNT(*) as pending FROM tb_farmer WHERE status = 'pending'");
    $pendingApprovals = $stmt->fetch()['pending'];

    // Total farms
    $stmt = $pdo->query("SELECT COUNT(*) as farms FROM tb_farm");
    $totalFarms = $stmt->fetch()['farms'];


    $currentYear = date('Y');
    $monthlyData = [];
    $months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for ($m = 1; $m <= 12; $m++) {
        $start = "$currentYear-" . str_pad($m, 2, '0', STR_PAD_LEFT) . "-01";
        $end = date('Y-m-t', strtotime($start));
        $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM tb_farmer WHERE created_at BETWEEN ? AND ?");
        $stmt->execute([$start, $end]);
        $count = $stmt->fetch()['count'];
        $monthlyData[] = [
            'month' => $months[$m-1],
            'count' => (int)$count
        ];
    }

    echo json_encode([
        'success' => true,
        'data' => [
            'total_farmers' => (int)$totalFarmers,
            'active_farmers' => (int)$activeFarmers,
            'pending_approvals' => (int)$pendingApprovals,
            'total_farms' => (int)$totalFarms,
            'monthly_trend' => $monthlyData,
            'current_year' => $currentYear
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>