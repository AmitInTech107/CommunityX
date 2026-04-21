<?php
$host = "127.0.0.1";
$user = "root";
$password = "";
$database = "communityx";

mysqli_report(MYSQLI_REPORT_OFF);

function sendDatabaseError($message, $statusCode = 503)
{
    if (!headers_sent()) {
        http_response_code($statusCode);
        header("Content-Type: application/json");
    }

    echo json_encode([
        "success" => false,
        "message" => $message
    ]);
    exit;
}

function tableExists($conn, $tableName)
{
    $safeTable = mysqli_real_escape_string($conn, $tableName);
    $result = @mysqli_query($conn, "SHOW TABLES LIKE '{$safeTable}'");
    return $result && mysqli_num_rows($result) > 0;
}

function columnExists($conn, $tableName, $columnName)
{
    $safeTable = mysqli_real_escape_string($conn, $tableName);
    $safeColumn = mysqli_real_escape_string($conn, $columnName);
    $result = @mysqli_query($conn, "SHOW COLUMNS FROM `{$safeTable}` LIKE '{$safeColumn}'");
    return $result && mysqli_num_rows($result) > 0;
}

$conn = @mysqli_connect($host, $user, $password);

if (!$conn) {
    sendDatabaseError("Database server is not running. Start MySQL in XAMPP and try again.");
}

if (!@mysqli_query($conn, "CREATE DATABASE IF NOT EXISTS `$database`")) {
    sendDatabaseError("Unable to initialize the application database.");
}

if (!@mysqli_select_db($conn, $database)) {
    sendDatabaseError("Unable to connect to the application database.");
}

@mysqli_set_charset($conn, "utf8mb4");

$createUsersTableSql = "
    CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";

if (!@mysqli_query($conn, $createUsersTableSql)) {
    sendDatabaseError("Unable to initialize the users table.");
}

$createCommunitiesTableSql = "
    CREATE TABLE IF NOT EXISTS communities (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT NOT NULL,
        icon VARCHAR(20) DEFAULT NULL,
        created_by INT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";

if (!@mysqli_query($conn, $createCommunitiesTableSql)) {
    sendDatabaseError("Unable to initialize the communities table.");
}

if (tableExists($conn, "communities")) {
    if (!columnExists($conn, "communities", "icon")) {
        @mysqli_query($conn, "ALTER TABLE communities ADD COLUMN icon VARCHAR(20) DEFAULT NULL AFTER description");
    }
    if (!columnExists($conn, "communities", "created_by")) {
        @mysqli_query($conn, "ALTER TABLE communities ADD COLUMN created_by INT UNSIGNED DEFAULT NULL AFTER icon");
    }
    if (!columnExists($conn, "communities", "created_at")) {
        @mysqli_query($conn, "ALTER TABLE communities ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER created_by");
    }
}

$createPostsTableSql = "
    CREATE TABLE IF NOT EXISTS posts (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        community_id INT UNSIGNED DEFAULT NULL,
        type VARCHAR(30) NOT NULL DEFAULT 'discussion',
        title VARCHAR(150) DEFAULT NULL,
        content TEXT NOT NULL,
        media_url TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";

if (!@mysqli_query($conn, $createPostsTableSql)) {
    sendDatabaseError("Unable to initialize the posts table.");
}

if (tableExists($conn, "posts")) {
    @mysqli_query($conn, "ALTER TABLE posts MODIFY COLUMN community_id INT UNSIGNED DEFAULT NULL");
    if (!columnExists($conn, "posts", "created_at")) {
        @mysqli_query($conn, "ALTER TABLE posts ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
    }
}

if (tableExists($conn, "users")) {
    if (!columnExists($conn, "users", "bio")) {
        @mysqli_query($conn, "ALTER TABLE users ADD COLUMN bio VARCHAR(150) DEFAULT NULL");
    }
    if (!columnExists($conn, "users", "created_at")) {
        @mysqli_query($conn, "ALTER TABLE users ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
    }
}

$createPostReactionsTableSql = "
    CREATE TABLE IF NOT EXISTS post_reactions (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        post_id INT UNSIGNED NOT NULL,
        user_id INT UNSIGNED NOT NULL,
        type ENUM('like', 'dislike') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_reaction (post_id, user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";

if (!@mysqli_query($conn, $createPostReactionsTableSql)) {
    sendDatabaseError("Unable to initialize the post_reactions table.");
}

$createPostCommentsTableSql = "
    CREATE TABLE IF NOT EXISTS post_comments (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        post_id INT UNSIGNED NOT NULL,
        user_id INT UNSIGNED NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";

if (!mysqli_query($conn, $createPostCommentsTableSql)) {
    die("Error creating post_comments table: " . mysqli_error($conn));
}

$createFollowsTableSql = "
    CREATE TABLE IF NOT EXISTS follows (
        follower_id INT UNSIGNED NOT NULL,
        following_id INT UNSIGNED NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (follower_id, following_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
";
if (!mysqli_query($conn, $createFollowsTableSql)) {
    die("Error creating follows table: " . mysqli_error($conn));
}
?>
