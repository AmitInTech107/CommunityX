<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !$data ||
    empty($data["user_id"]) ||
    empty($data["content"])
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Content is required."
    ]);
    exit;
}

$userId = (int) $data["user_id"];
$communityId = isset($data["community_id"]) && $data["community_id"] !== "" ? (int) $data["community_id"] : null;
$type = !empty($data["type"]) ? trim($data["type"]) : "discussion";
$title = isset($data["title"]) ? trim($data["title"]) : "";
$content = trim($data["content"]);
$mediaUrl = isset($data["media_url"]) ? trim($data["media_url"]) : "";

if ($content === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Post content cannot be empty."
    ]);
    exit;
}

$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO posts (user_id, community_id, type, title, content, media_url) VALUES (?, ?, ?, ?, ?, ?)"
);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to create post."
    ]);
    exit;
}

mysqli_stmt_bind_param($stmt, "iissss", $userId, $communityId, $type, $title, $content, $mediaUrl);
$created = mysqli_stmt_execute($stmt);
$postId = mysqli_insert_id($conn);
$errorMessage = mysqli_error($conn);
mysqli_stmt_close($stmt);

if (!$created) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => $errorMessage ?: "Unable to create post."
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Post created successfully.",
    "post_id" => $postId
]);
?>
