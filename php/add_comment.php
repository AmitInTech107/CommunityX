<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || empty($data["post_id"]) || empty($data["user_id"]) || empty($data["content"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Missing parameters."]);
    exit;
}

$post_id = (int)$data["post_id"];
$user_id = (int)$data["user_id"];
$content = trim($data["content"]);

if (strlen($content) === 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Comment cannot be empty."]);
    exit;
}

$stmt = mysqli_prepare($conn, "INSERT INTO post_comments (post_id, user_id, content) VALUES (?, ?, ?)");
mysqli_stmt_bind_param($stmt, "iis", $post_id, $user_id, $content);
$result = mysqli_stmt_execute($stmt);
$new_id = mysqli_insert_id($conn);
mysqli_stmt_close($stmt);

if ($result) {
    echo json_encode(["success" => true, "message" => "Comment added.", "id" => $new_id]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Unable to add comment."]);
}
?>
