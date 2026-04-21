<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !$data ||
    empty($data["post_id"]) ||
    empty($data["user_id"]) ||
    empty($data["content"])
) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Post ID, user ID, and content are required."]);
    exit;
}

$postId = (int)$data["post_id"];
$userId = (int)$data["user_id"];
$communityId = isset($data["community_id"]) && $data["community_id"] !== "" ? (int)$data["community_id"] : null;
$type = !empty($data["type"]) ? trim($data["type"]) : "discussion";
$title = isset($data["title"]) ? trim($data["title"]) : "";
$content = trim($data["content"]);
$mediaUrl = isset($data["media_url"]) ? trim($data["media_url"]) : "";

// Update only if user_id matches
$stmt = mysqli_prepare(
    $conn,
    "UPDATE posts SET community_id = ?, type = ?, title = ?, content = ?, media_url = ? WHERE id = ? AND user_id = ?"
);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Unable to update post."]);
    exit;
}

mysqli_stmt_bind_param($stmt, "issssii", $communityId, $type, $title, $content, $mediaUrl, $postId, $userId);
$updated = mysqli_stmt_execute($stmt);
$affectedRows = mysqli_stmt_affected_rows($stmt);
mysqli_stmt_close($stmt);

if (!$updated) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database error while updating."]);
    exit;
}

if ($affectedRows === 0) {
    echo json_encode(["success" => false, "message" => "Post not found or you are not authorized to edit."]);
    exit;
}

echo json_encode(["success" => true, "message" => "Post updated successfully."]);
?>
