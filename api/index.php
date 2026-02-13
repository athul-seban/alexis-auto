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
                echo json_encode(['token' => 'alexis_admin_token_12345', 'user' => $user['username']]);
            } else {
                http_response_code(401);
                echo json_encode(['message' => 'Invalid credentials']);
            }
        }
        break;

    default:
        echo json_encode(['message' => 'Alexis Autos API v1.0']);
        break;
}
?>