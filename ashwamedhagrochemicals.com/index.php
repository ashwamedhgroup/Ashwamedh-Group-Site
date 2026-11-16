
<?php
// Connect to the database
$servername = "localhost";  // Adjust your database host
$username = "ashwamedh";         // Adjust your database username
$password = "As#wamedh1234";             // Adjust your database password
$dbname = "orderms";        // Adjust your database name

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Query to get the count of completed orders
$completedQuery = "SELECT COUNT(*) AS completed_count FROM orders WHERE order_status = 'Completed'";
$completedResult = $conn->query($completedQuery);
$completedCount = 0;
if ($completedResult->num_rows > 0) {
    $row = $completedResult->fetch_assoc();
    $completedCount = $row['completed_count'];
}

// Query to get the count of pending orders
$pendingQuery = "SELECT COUNT(*) AS pending_count FROM orders WHERE order_status = 'Pending'";
$pendingResult = $conn->query($pendingQuery);
$pendingCount = 0;
if ($pendingResult->num_rows > 0) {
    $row = $pendingResult->fetch_assoc();
    $pendingCount = $row['pending_count'];
}

// Close the database connection
$conn->close();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f4f7fc;
            color: #333;
            margin: 0;
            padding: 20px;
        }

        h1 {
            text-align: center;
            font-size: 2.5rem;
            color: #2c3e50;
            margin-bottom: 30px;
        }

        .dashboard-stats {
            display: flex;
            justify-content: space-evenly;
            align-items: center;
            margin-top: 40px;
        }

        .stat-card {
            background-color: #3498db;
            color: #fff;
            padding: 30px;
            border-radius: 12px;
            width: 28%;
            text-align: center;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
        }

        .stat-card h3 {
            font-size: 2.2rem;
            margin-bottom: 10px;
        }

        .stat-card p {
            font-size: 1.5rem;
            font-weight: bold;
        }

        .links {
            display: flex;
            justify-content: center;
            margin-top: 40px;
            gap: 20px;
        }

        .links a {
            text-decoration: none;
            color: #3498db;
            font-size: 1.2rem;
            font-weight: 600;
            padding: 12px 24px;
            border: 2px solid #3498db;
            border-radius: 30px;
            transition: all 0.3s ease;
        }

        .links a:hover {
            background-color: #3498db;
            color: #fff;
            transform: translateY(-2px);
        }

        .footer {
            margin-top: 40px;
            text-align: center;
            font-size: 0.9rem;
            color: #7f8c8d;
        }
    </style>
</head>
<body>

    <h1>Order Management Dashboard</h1>

    <!-- Dashboard Stats -->
    <div class="dashboard-stats">
        <div class="stat-card" id="completed-orders-card">
            <h3>Completed Orders</h3>
            <p id="completed-orders-count"><?php echo $completedCount; ?></p>
        </div>
        <div class="stat-card" id="pending-orders-card">
            <h3>Pending Orders</h3>
            <p id="pending-orders-count"><?php echo $pendingCount; ?></p>
        </div>
    </div>

    <!-- Navigation Links -->
    <div class="links">
        <a href="/new_order.php">New Order</a>
        <a href="/pending_orders.php">Pending Orders</a>
        <a href="/completed_orders.php">Completed Orders</a>
    </div>

    <!-- Footer -->
    <div class="footer">
        <p>&copy; 2024 Ashwamedh Agrochemicals. All Rights Reserved.</p>
    </div>

</body>
</html>
