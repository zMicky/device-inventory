<?php


// Determine current page – ADDED 'device_inventory'
$allowed = ['dashboard', 'farmers', 'reports', 'settings', 'device_inventory'];
$page    = $_GET['page'] ?? 'dashboard';
if (!in_array($page, $allowed)) $page = 'dashboard';

$pageTitles = [
    'dashboard'         => 'Dashboard',
    'farmers'           => 'Farmer Management',
    'reports'           => 'Reports',
    'settings'          => 'Settings',
    'device_inventory'  => 'Device Inventory',   // NEW
];
$pageTitle = $pageTitles[$page];

// Get admin name from session
$admin_name = $_SESSION['admin_name'] ?? 'Admin';
$admin_initials = strtoupper(substr($admin_name, 0, 2));
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>WonderPets Admin</title>
<link rel="stylesheet" href="css/dashboard.css">
<link rel="stylesheet" href="css/farmer.css">
<link rel="stylesheet" href="css/index.css">
<link rel="stylesheet" href="css/device_inventory.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Inter:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet"/>
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet"/>
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<!-- QR Code library (client-side) -->
<script src="https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"></script>
<style>
/* additional device inventory specific overrides can go here */
</style>
</head>
<body>

<div id="overlay"></div>

<!-- SIDEBAR -->
<aside id="sidebar">
  <div class="sidebar-logo">
    <div class="sidebar-logo-icon">
      <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 4 C18 4 8 16 8 22 C8 27.5 12.5 32 18 32 C23.5 32 28 27.5 28 22 C28 16 18 4 18 4Z" fill="rgba(0,189,253,0.4)" stroke="rgba(0,189,253,1)" stroke-width="1.5"/>
        <path d="M18 11 C18 11 12 20 12 23.5 C12 26.5 14.7 29 18 29 C21.3 29 24 26.5 24 23.5 C24 20 18 11 18 11Z" fill="rgba(0,189,253,0.7)"/>
        <ellipse cx="15" cy="21" rx="2" ry="3" fill="rgba(255,255,255,0.4)" transform="rotate(-20,15,21)"/>
      </svg>
    </div>
    <div class="sidebar-brand">
      <h1>WonderPets</h1>
      <p><span class="online-dot"></span>System Online</p>
    </div>
  </div>

  <nav>
    <a href="?page=dashboard" class="nav-link <?= $page==='dashboard' ? 'active' : '' ?>">
      <span class="material-symbols-outlined nav-icon">dashboard</span>
      Dashboard
    </a>
    <a href="?page=farmers" class="nav-link <?= $page==='farmers' ? 'active' : '' ?>">
      <span class="material-symbols-outlined nav-icon">agriculture</span>
      Farmer Management
    </a>
    <!-- NEW: Device Inventory link -->
    <a href="?page=device_inventory" class="nav-link <?= $page==='device_inventory' ? 'active' : '' ?>">
      <span class="material-symbols-outlined nav-icon">devices</span>
      Device Inventory
    </a>
  </nav>

  <div class="sidebar-bottom">
    <a href="javascript:void(0);" onclick="showLogoutModal()">
      <span class="material-symbols-outlined" style="font-size:20px;">logout</span>
      Logout
    </a>
  </div>
</aside>

<!-- HEADER -->
<header id="header">
  <div class="header-left">
    <button id="hamburger" onclick="toggleSidebar()">
      <span class="material-symbols-outlined" style="font-size:24px;">menu</span>
    </button>
    <span id="page-title"><?= htmlspecialchars($pageTitle) ?></span>
  </div>
  <div class="header-right">
    <div class="avatar"><?= htmlspecialchars($admin_initials) ?></div>
  </div>
</header>

<!-- MAIN — include the selected page -->
<main id="main">
  <?php include "pages/{$page}.php"; ?>
</main>

<!-- LOGOUT CONFIRMATION MODAL -->
<div id="logoutModal" class="modal-overlay">
  <div class="modal-container">
    <div class="modal-header">
      <span class="material-symbols-outlined">logout</span>
      <h3>Confirm Logout</h3>
    </div>
    <div class="modal-body">
      Are you sure you want to logout? You will need to login again to access the admin panel.
    </div>
    <div class="modal-footer">
      <button class="btn-cancel" onclick="hideLogoutModal()">Cancel</button>
      <button class="btn-logout" onclick="performLogout()">Yes, Logout</button>
    </div>
  </div>
</div>

<script src="js-frontend/index.js"></script>

</body>
</html>