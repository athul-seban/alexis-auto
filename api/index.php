<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once 'database.php';

$database = new Database();
$db = $database->getConnection();

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = str_replace('/api/', '', $uri);
$parts = explode('/', $uri);
$endpoint = $parts[0];
$id = isset($parts[1]) ? $parts[1] : null;

$method = $_SERVER['REQUEST_METHOD'];

// Helper to get input
function getJsonInput() {
    return json_decode(file_get_contents("php://input"), true);
}

// Routes
switch($endpoint) {
    case 'cars':
        if ($method == 'GET') {
            $stmt = $db->query("SELECT * FROM cars");
            echo json_encode($stmt->fetchAll());
        } elseif ($method == 'POST') {
            // Auth check needed in real app
            $data = getJsonInput();
            $sql = "INSERT INTO cars (make, model, year, price, image, description, specs) VALUES (?,?,?,?,?,?,?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$data['make'], $data['model'], $data['year'], $data['price'], $data['image'], $data['description'], json_encode($data['specs'])]);
            echo json_encode(['message' => 'Car added']);
        }
        break;

    case 'tyres':
        if ($method == 'GET') {
            $stmt = $db->query("SELECT * FROM tyres");
            echo json_encode($stmt->fetchAll());
        }
        break;

    case 'bookings':
        if ($method == 'GET') {
            // Protected route
            $headers = getallheaders();
            // Simple token check would go here
            $stmt = $db->query("SELECT * FROM bookings ORDER BY id DESC");
            echo json_encode($stmt->fetchAll());
        } elseif ($method == 'POST') {
            $data = getJsonInput();
            $sql = "INSERT INTO bookings (customer_name, contact, service_type, date) VALUES (?,?,?,?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$data['customer_name'], $data['contact'], $data['service_type'], $data['date']]);
            echo json_encode(['message' => 'Booking created']);
        } elseif ($method == 'PUT' && $id) {
            $data = getJsonInput();
            $sql = "UPDATE bookings SET status = ? WHERE id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([$data['status'], $id]);
            echo json_encode(['message' => 'Booking updated']);
        }
        break;
    
    case 'login':
        if ($method == 'POST') {
            $data = getJsonInput();
            $stmt = $db->prepare("SELECT * FROM users WHERE username = ?");
            $stmt->execute([$data['username']]);
            $user = $stmt->fetch();
            if ($user && password_verify($data['password'], $user['password'])) {
                // Return a fake token for this demo
                echo json_encode(['token' => 'alexis_admin_token_12345', 'user' => $user['username'], 'role' => $user['role']]);
            } else {
                http_response_code(401);
                echo json_encode(['message' => 'Invalid credentials']);
            }
        }
        break;

    case 'users':
        // Auth check needed in real app (token/role should be verified here)
        if ($method == 'GET') {
            $stmt = $db->query("SELECT id, username, role, created_at FROM users ORDER BY id ASC");
            echo json_encode($stmt->fetchAll());
        } elseif ($method == 'POST') {
            $data = getJsonInput();
            if (empty($data['username']) || empty($data['password']) || empty($data['role'])) {
                http_response_code(400);
                echo json_encode(['message' => 'username, password and role are required']);
                break;
            }
            $check = $db->prepare("SELECT id FROM users WHERE username = ?");
            $check->execute([$data['username']]);
            if ($check->fetch()) {
                http_response_code(409);
                echo json_encode(['message' => 'Username already exists']);
                break;
            }
            $hash = password_hash($data['password'], PASSWORD_DEFAULT);
            $stmt = $db->prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)");
            $stmt->execute([$data['username'], $hash, $data['role']]);
            echo json_encode(['message' => 'User created', 'id' => $db->lastInsertId()]);
        } elseif ($method == 'PUT' && $id) {
            $data = getJsonInput();
            if (!empty($data['role'])) {
                $stmt = $db->prepare("UPDATE users SET role = ? WHERE id = ?");
                $stmt->execute([$data['role'], $id]);
            }
            if (!empty($data['password'])) {
                $hash = password_hash($data['password'], PASSWORD_DEFAULT);
                $stmt = $db->prepare("UPDATE users SET password = ? WHERE id = ?");
                $stmt->execute([$hash, $id]);
            }
            echo json_encode(['message' => 'User updated']);
        } elseif ($method == 'DELETE' && $id) {
            // Prevent deleting the last remaining admin account
            $countStmt = $db->prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'");
            $countStmt->execute();
            $adminCount = $countStmt->fetch()['c'];

            $targetStmt = $db->prepare("SELECT role FROM users WHERE id = ?");
            $targetStmt->execute([$id]);
            $target = $targetStmt->fetch();

            if ($target && $target['role'] === 'admin' && $adminCount <= 1) {
                http_response_code(400);
                echo json_encode(['message' => 'Cannot delete the last admin account']);
                break;
            }

            $stmt = $db->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['message' => 'User deleted']);
        }
        break;

    default:
        echo json_encode(['message' => 'Alexis Autos API v1.0']);
        break;
}
?>