<?php
header("Content-Type: application/json");

include "db.php";

$user_id = isset($_GET["user_id"]) ? (int)$_GET["user_id"] : 0;
$caller_id = isset($_GET["caller_id"]) ? (int)$_GET["caller_id"] : 0;

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Invalid user ID."
    ]);
    exit;
}

$stmt = mysqli_prepare($conn, "SELECT id, name, username, email, bio, created_at FROM users WHERE id = ?");
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);

if (!$res || mysqli_num_rows($res) === 0) {
    http_response_code(404);
    echo json_encode([
        "success" => false,
        "message" => "User not found."
    ]);
    exit;
}

$user = mysqli_fetch_assoc($res);
mysqli_stmt_close($stmt);

// Get post count
$stmt = mysqli_prepare($conn, "SELECT COUNT(*) as post_count FROM posts WHERE user_id = ?");
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);
$post_count = 0;
if ($row = mysqli_fetch_assoc($res)) {
    $post_count = (int)$row["post_count"];
}
mysqli_stmt_close($stmt);

// Get total likes
$stmt = mysqli_prepare($conn, "
    SELECT COUNT(*) as total_likes 
    FROM post_reactions pr 
    INNER JOIN posts p ON pr.post_id = p.id 
    WHERE p.user_id = ? AND pr.type = 'like'
");
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$res = mysqli_stmt_get_result($stmt);
$total_likes = 0;
if ($row = mysqli_fetch_assoc($res)) {
    $total_likes = (int)$row["total_likes"];
}
mysqli_stmt_close($stmt);

// Get follow stats
$followers_count = 0;
$following_count = 0;
$is_following = false;

$stmt = mysqli_prepare($conn, "SELECT COUNT(*) as followers FROM follows WHERE following_id = ?");
mysqli_stmt_bind_param($stmt, "i", $user_id);
if(mysqli_stmt_execute($stmt)) {
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    $followers_count = (int)$row["followers"];
}

$stmt = mysqli_prepare($conn, "SELECT COUNT(*) as following FROM follows WHERE follower_id = ?");
mysqli_stmt_bind_param($stmt, "i", $user_id);
if(mysqli_stmt_execute($stmt)) {
    $row = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt));
    $following_count = (int)$row["following"];
}

if ($caller_id > 0 && $caller_id !== $user_id) {
    $stmt = mysqli_prepare($conn, "SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?");
    mysqli_stmt_bind_param($stmt, "ii", $caller_id, $user_id);
    if(mysqli_stmt_execute($stmt)) {
        $is_following = mysqli_num_rows(mysqli_stmt_get_result($stmt)) > 0;
    }
}

$user["postCount"] = $post_count;
$user["totalLikes"] = $total_likes;
$user["followersCount"] = $followers_count;
$user["followingCount"] = $following_count;
$user["isFollowing"] = $is_following;

echo json_encode([
    "success" => true,
    "user" => $user
]);
?>
