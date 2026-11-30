#!/usr/bin/env php
<?php
// create_admin.php - Run in terminal: php create_admin.php

require_once __DIR__ . '/db.php'; // Adjust path to your db.php

$firstName = 'Van Michael';
$lastName  = 'Lopez';
$email     = 'admin@sams.com';
$plainPassword = 'Ezreal009!';
$role      = 'super_admin';
$isActive  = 1;

try {
    // Check if admin already exists
    $stmt = $pdo->prepare("SELECT admin_id FROM tb_admin WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo "❌ Admin with email '{$email}' already exists. Aborting.\n";
        exit(1);
    }

    // Hash the password
    $hashedPassword = password_hash($plainPassword, PASSWORD_DEFAULT);
    if ($hashedPassword === false) {
        throw new Exception("Password hashing failed.");
    }

    // Insert the admin
    $insert = $pdo->prepare("
        INSERT INTO tb_admin (first_name, last_name, email, password, role, is_active, created_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
    ");
    $insert->execute([$firstName, $lastName, $email, $hashedPassword, $role, $isActive]);

    echo "✅ Super Admin created successfully!\n";
    echo "   Name: {$firstName} {$lastName}\n";
    echo "   Email: {$email}\n";
    echo "   Role: {$role}\n";
    echo "   Password: {$plainPassword} (hashed securely)\n";
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
    exit(1);
}