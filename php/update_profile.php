<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || empty($data["user_id"]) || empty($data["name"]) || empty($data["username"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing parameters."]);
    exit;
}

$user_id = (int)$data["user_id"];
$name = trim($data["name"]);
$username = trim($data["username"]);
$bio = isset($data["bio"]) ? trim($data["bio"]) : "";

if (!preg_match('/^[A-Za-z0-9_]{3,20}$/', $username)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Username must be 3-20 characters and use only letters, numbers, or underscores."
    ]);
    exit;
}

// Check if username already exists for another user
$checkStmt = mysqli_prepare($conn, "SELECT id FROM users WHERE username = ? AND id != ? LIMIT 1");
mysqli_stmt_bind_param($checkStmt, "si", $username, $user_id);
mysqli_stmt_execute($checkStmt);
$existing = mysqli_stmt_get_result($checkStmt);

if (mysqli_fetch_assoc($existing)) {
    mysqli_stmt_close($checkStmt);
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "Username already exists."
    ]);
    exit;
}
mysqli_stmt_close($checkStmt);

// Update user settings
$stmt = mysqli_prepare($conn, "UPDATE users SET name = ?, username = ?, bio = ? WHERE id = ?");
mysqli_stmt_bind_param($stmt, "sssi", $name, $username, $bio, $user_id);
$result = mysqli_stmt_execute($stmt);
mysqli_stmt_close($stmt);

if ($result) {
    // Return updated user data
    $stmt = mysqli_prepare($conn, "SELECT id, name, username, email, bio FROM users WHERE id = ?");
    mysqli_stmt_bind_param($stmt, "i", $user_id);
    mysqli_stmt_execute($stmt);
    $userResult = mysqli_stmt_get_result($stmt);
    $user_data = mysqli_fetch_assoc($userResult);
    mysqli_stmt_close($stmt);

    echo json_encode(["success" => true, "message" => "Profile updated successfully.", "user" => $user_data]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Unable to update profile."]);
}
?>
