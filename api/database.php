<?php
class Database {
    private $db_file = 'alexis.db';
    public $pdo;

    public function getConnection() {
        $this->pdo = null;
        try {
            // Check if DB exists to seed later
            $needs_seeding = !file_exists($this->db_file);
            
            $this->pdo = new PDO("sqlite:" . $this->db_file);
            $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

            if ($needs_seeding) {
                $this->seed();
            }
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        return $this->pdo;
    }

    private function seed() {
        // Tables
        $queries = [
            "CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'staff',
                token TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )",
            "CREATE TABLE IF NOT EXISTS cars (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                make TEXT NOT NULL,
                model TEXT NOT NULL,
                year INTEGER,
                price REAL,
                image TEXT,
                description TEXT,
                specs TEXT
            )",
            "CREATE TABLE IF NOT EXISTS tyres (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                brand TEXT NOT NULL,
                model TEXT,
                size TEXT,
                price REAL,
                stock INTEGER,
                specs TEXT
            )",
            "CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT,
                contact TEXT,
                service_type TEXT,
                date TEXT,
                status TEXT DEFAULT 'pending'
            )",
            "CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                key_name TEXT UNIQUE,
                value TEXT
            )"
        ];

        foreach ($queries as $q) {
            $this->pdo->exec($q);
        }

        // Seed Data
        $admin_pass = password_hash('admin123', PASSWORD_DEFAULT);
        $manager_pass = password_hash('manager123', PASSWORD_DEFAULT);
        $staff_pass = password_hash('staff123', PASSWORD_DEFAULT);
        $stmt = $this->pdo->prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)");
        $stmt->execute(['admin', $admin_pass, 'admin']);
        $stmt->execute(['manager', $manager_pass, 'manager']);
        $stmt->execute(['staff', $staff_pass, 'staff']);

        $this->pdo->exec("INSERT INTO cars (make, model, year, price, image, description, specs) VALUES 
            ('Audi', 'RS6 Avant', 2024, 112000, 'https://picsum.photos/id/111/800/600', 'The ultimate estate car.', '{\"engine\":\"4.0L V8\",\"hp\":\"600\"}'),
            ('Porsche', '911 GT3', 2023, 160000, 'https://picsum.photos/id/133/800/600', 'Track focused weapon.', '{\"engine\":\"4.0L Flat-6\",\"hp\":\"502\"}'),
            ('Mercedes', 'G63 AMG', 2024, 180000, 'https://picsum.photos/id/183/800/600', 'Luxury off-roader.', '{\"engine\":\"4.0L V8\",\"hp\":\"577\"}')
        ");

        $this->pdo->exec("INSERT INTO tyres (brand, model, size, price, stock, specs) VALUES 
            ('Michelin', 'Pilot Sport 4S', '295/30 R21', 350.00, 20, '{\"fuel\":\"C\",\"wet\":\"A\",\"noise\":\"71dB\"}'),
            ('Pirelli', 'P Zero', '255/35 R19', 220.00, 15, '{\"fuel\":\"D\",\"wet\":\"A\",\"noise\":\"72dB\"}'),
            ('Continental', 'SportContact 7', '245/40 R18', 180.00, 30, '{\"fuel\":\"C\",\"wet\":\"A\",\"noise\":\"72dB\"}')
        ");
        
        $this->pdo->exec("INSERT INTO settings (key_name, value) VALUES 
            ('hours', 'Mon-Fri: 08:00 - 18:00'),
            ('phone', '+44 20 7946 0123'),
            ('address', '1 Luxury Lane, Knightsbridge, London')
        ");
    }
}
?>