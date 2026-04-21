<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || empty($data["post_id"]) || empty($data["user_id"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Post ID and User ID are required."]);
    exit;
}

$postId = (int)$data["post_id"];
$userId = (int)$data["user_id"];

// First verify the post belongs to the user
$verifyStmt = mysqli_prepare($conn, "SELECT id FROM posts WHERE id = ? AND user_id = ?");
mysqli_stmt_bind_param($verifyStmt, "ii", $postId, $userId);
mysqli_stmt_execute($verifyStmt);
$res = mysqli_stmt_get_result($verifyStmt);

if (!$res || mysqli_num_rows($res) === 0) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Not authorized or post not found."]);
    exit;
}
mysqli_stmt_close($verifyStmt);

// Optional: manually wipe dependent tables (reactions and comments) in case FK cascading is absent
$delReactions = mysqli_prepare($conn, "DELETE FROM post_reactions WHERE post_id = ?");
mysqli_stmt_bind_param($delReactions, "i", $postId);
mysqli_stmt_execute($delReactions);
mysqli_stmt_close($delReactions);

$delComments = mysqli_prepare($conn, "DELETE FROM comments WHERE post_id = ?");
mysqli_stmt_bind_param($delComments, "i", $postId);
mysqli_stmt_execute($delComments);
mysqli_stmt_close($delComments);

// Delete the post
$delPost = mysqli_prepare($conn, "DELETE FROM posts WHERE id = ? AND user_id = ?");
mysqli_stmt_bind_param($delPost, "ii", $postId, $userId);
$deleted = mysqli_stmt_execute($delPost);
$affected = mysqli_stmt_affected_rows($delPost);
mysqli_stmt_close($delPost);

if ($deleted && $affected > 0) {
    echo json_encode(["success" => true, "message" => "Post deleted successfully."]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Failed to delete post."]);
}
?>
