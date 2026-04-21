<?php
header("Content-Type: application/json");

include "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data["follower_id"]) || !isset($data["following_id"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid request credentials."]);
    exit;
}

$followerId = (int)$data["follower_id"];
$followingId = (int)$data["following_id"];

if ($followerId === $followingId) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "You cannot follow yourself."]);
    exit;
}

// Check if already follows
$checkSql = "SELECT * FROM follows WHERE follower_id = ? AND following_id = ?";
$stmt = mysqli_prepare($conn, $checkSql);
mysqli_stmt_bind_param($stmt, "ii", $followerId, $followingId);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($res) > 0) {
    // Unfollow
    $delSql = "DELETE FROM follows WHERE follower_id = ? AND following_id = ?";
    $stmtDel = mysqli_prepare($conn, $delSql);
    mysqli_stmt_bind_param($stmtDel, "ii", $followerId, $followingId);
    if (mysqli_stmt_execute($stmtDel)) {
        echo json_encode(["success" => true, "action" => "unfollowed"]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to unfollow user."]);
    }
} else {
    // Follow
    $insSql = "INSERT INTO follows (follower_id, following_id) VALUES (?, ?)";
    $stmtIns = mysqli_prepare($conn, $insSql);
    mysqli_stmt_bind_param($stmtIns, "ii", $followerId, $followingId);
    if (mysqli_stmt_execute($stmtIns)) {
        echo json_encode(["success" => true, "action" => "followed"]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to follow user."]);
    }
}
?>
