<?php
header("Content-Type: application/json");

include "db.php";

$postId = isset($_GET["post_id"]) ? (int)$_GET["post_id"] : 0;

if ($postId <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid post ID."]);
    exit;
}

$stmt = mysqli_prepare($conn, "SELECT id, user_id, community_id, type, title, content, media_url, created_at FROM posts WHERE id = ?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Internal error."]);
    exit;
}

mysqli_stmt_bind_param($stmt, "i", $postId);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

if (!$res || mysqli_num_rows($res) === 0) {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Post not found."]);
    exit;
}

$post = mysqli_fetch_assoc($res);
mysqli_stmt_close($stmt);

echo json_encode([
    "success" => true,
    "post" => $post
]);
?>
