<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !$data ||
    empty($data["name"]) ||
    empty($data["description"])
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Community name and description are required."
    ]);
    exit;
}

$name = trim($data["name"]);
$description = trim($data["description"]);
$icon = isset($data["icon"]) ? trim($data["icon"]) : "";
$createdBy = !empty($data["created_by"]) ? (int) $data["created_by"] : null;

$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO communities (name, description, icon, created_by) VALUES (?, ?, ?, ?)"
);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to create community."
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "sssi", $name, $description, $icon, $createdBy);
$created = mysqli_stmt_execute($stmt);
$communityId = mysqli_insert_id($conn);
$errorMessage = mysqli_error($conn);
mysqli_stmt_close($stmt);

if (!$created) {
    $statusCode = str_contains(strtolower($errorMessage), "duplicate") ? 409 : 500;
    http_response_code($statusCode);
    echo json_encode([
        "success" => false,
        "message" => $statusCode === 409 ? "Community name already exists." : ($errorMessage ?: "Unable to create community."),
        "debug" => $errorMessage
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Community created successfully.",
    "community" => [
        "id" => $communityId,
        "name" => $name,
        "description" => $description,
        "icon" => $icon
    ]
]);
?>
