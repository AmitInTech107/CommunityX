<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !$data ||
    empty($data["name"]) ||
    empty($data["username"]) ||
    empty($data["email"]) ||
    empty($data["password"])
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "All fields are required."
    ]);
    exit;
}

$name = trim($data["name"]);
$username = trim($data["username"]);
$email = trim($data["email"]);
$password = (string) $data["password"];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Please enter a valid email address."
    ]);
    exit;
}

if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $username)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Username must be 3-20 characters and use only letters, numbers, or underscores."
    ]);
    exit;
}

$checkStmt = mysqli_prepare($conn, "SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1");

if (!$checkStmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to validate registration details."
    ]);
    exit;
}

mysqli_stmt_bind_param($checkStmt, "ss", $email, $username);
mysqli_stmt_execute($checkStmt);
$existing = mysqli_stmt_get_result($checkStmt);

if (mysqli_fetch_assoc($existing)) {
    mysqli_stmt_close($checkStmt);
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "Email or username already exists."
    ]);
    exit;
}

mysqli_stmt_close($checkStmt);

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$stmt = mysqli_prepare($conn, "INSERT INTO users (name, username, email, password) VALUES (?, ?, ?, ?)");

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to save your account."
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "ssss", $name, $username, $email, $passwordHash);
$created = mysqli_stmt_execute($stmt);
$userId = mysqli_insert_id($conn);
$errorMessage = mysqli_error($conn);
mysqli_stmt_close($stmt);

if (!$created) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $errorMessage ?: "Registration failed."
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Registered successfully.",
    "user" => [
        "id" => $userId,
        "name" => $name,
        "username" => $username,
        "email" => $email
    ]
]);
?>
