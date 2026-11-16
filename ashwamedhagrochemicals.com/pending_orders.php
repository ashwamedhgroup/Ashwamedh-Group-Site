<?php
// Database connection
$servername = "localhost";
$username = "ashwamedh";
$password = "As#wamedh1234";
$dbname = "orderms";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Initialize filter variables
$employeeFilter = isset($_GET['sort-employee']) ? $_GET['sort-employee'] : '';
$dealerFilter = isset($_GET['sort-dealer']) ? $_GET['sort-dealer'] : '';
$districtFilter = isset($_GET['sort-district']) ? $_GET['sort-district'] : '';

// Modify SQL query based on filters
$sql = "SELECT o.order_id, o.order_date, o.dealer_name, o.village_name, o.taluka_name, o.district_name, o.sales_rep, o.order_status, o.dispatch_date, o.vehicle_number, o.remark
        FROM orders o
        WHERE o.order_status = 'Pending'";

if ($employeeFilter) {
    $sql .= " AND o.sales_rep = '$employeeFilter'";
}

if ($dealerFilter) {
    $sql .= " AND o.dealer_name = '$dealerFilter'";
}

if ($districtFilter) {
    $sql .= " AND o.district_name = '$districtFilter'";
}

$result = $conn->query($sql);

// Fetch employees, dealers, and districts for filters
$employeeQuery = "SELECT DISTINCT sales_rep FROM orders";
$dealerQuery = "SELECT DISTINCT dealer_name FROM orders";
$districtQuery = "SELECT DISTINCT district_name FROM orders";

$employeeResult = $conn->query($employeeQuery);
$dealerResult = $conn->query($dealerQuery);
$districtResult = $conn->query($districtQuery);

// Handle form submission for updating order status
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $orderId = $_POST['orderId'];
    $updatedStatus = $_POST['orderStatus'];
    $updatedDispatchDate = $_POST['dispatchDate'];
    $updatedVehicleNumber = $_POST['vehicleNumber'];

    // Update the order status, dispatch date, and vehicle number
    $updateSql = "UPDATE orders 
                  SET order_status = ?, dispatch_date = ?, vehicle_number = ? 
                  WHERE order_id = ?";
    $stmt = $conn->prepare($updateSql);
    $stmt->bind_param("sssi", $updatedStatus, $updatedDispatchDate, $updatedVehicleNumber, $orderId);
    $stmt->execute();
    $stmt->close();

    // If the order is marked as Completed, redirect to completed_orders.php
    if ($updatedStatus == 'Completed') {
        header("Location: completed_orders.php");
        exit();
    }
}

$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pending Orders</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            background-color: #f0f2f5;
            margin: 0;
            padding: 20px;
            color: #333;
        }

        h1 {
            text-align: center;
            color: #2c3e50;
            font-size: 30px;
            margin-bottom: 20px;
        }

        .btn {
            background-color: #3498db;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            text-decoration: none;
            cursor: pointer;
            display: inline-block;
            font-size: 16px;
        }

        .btn:hover {
            background-color: #2980b9;
        }

        .back-btn {
            background-color: #2ecc71;
            font-size: 16px;
        }

        .back-btn:hover {
            background-color: #27ae60;
        }

        .filters {
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 20px;
        }

        .filters div {
            flex-basis: 22%;
        }

        .filters label {
            font-size: 14px;
            color: #7f8c8d;
        }

        .filters select, .filters input {
            width: 100%;
            padding: 12px;
            margin-top: 8px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
            background-color: #fff;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            background-color: white;
            border-radius: 10px;
            overflow: hidden;
        }

        table th, table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        table th {
            background-color: #2980b9;
            color: white;
        }

        table tbody tr:hover {
            background-color: #ecf0f1;
        }

        input[type="date"], input[type="text"], select {
            width: 100%;
            padding: 10px;
            font-size: 14px;
            border: 1px solid #ddd;
            border-radius: 5px;
            background-color: #f9f9f9;
        }

        .update-btn {
            background-color: #f39c12;
            color: white;
            padding: 8px 16px;
            border-radius: 5px;
            cursor: pointer;
            border: none;
            font-size: 14px;
        }

        .update-btn:hover {
            background-color: #e67e22;
        }

        .no-data {
            text-align: center;
            color: #888;
            font-size: 18px;
        }

    </style>
</head>
<body>

    <h1>Pending Orders</h1>

    <a href="index.php" class="btn back-btn">Back to Dashboard</a>

    <div class="filters">
        <form method="GET" action="">
            <div>
                <label for="sort-employee">Sort by Employee:</label>
                <select id="sort-employee" name="sort-employee">
                    <option value="">Select Employee</option>
                    <?php while ($employee = $employeeResult->fetch_assoc()) { ?>
                        <option value="<?= $employee['sales_rep'] ?>" <?= ($employee['sales_rep'] == $employeeFilter) ? 'selected' : '' ?>><?= $employee['sales_rep'] ?></option>
                    <?php } ?>
                </select>
            </div>
            <div>
                <label for="sort-dealer">Sort by Dealer:</label>
                <select id="sort-dealer" name="sort-dealer">
                    <option value="">Select Dealer</option>
                    <?php while ($dealer = $dealerResult->fetch_assoc()) { ?>
                        <option value="<?= $dealer['dealer_name'] ?>" <?= ($dealer['dealer_name'] == $dealerFilter) ? 'selected' : '' ?>><?= $dealer['dealer_name'] ?></option>
                    <?php } ?>
                </select>
            </div>
            <div>
                <label for="sort-district">Sort by District:</label>
                <select id="sort-district" name="sort-district">
                    <option value="">Select District</option>
                    <?php while ($district = $districtResult->fetch_assoc()) { ?>
                        <option value="<?= $district['district_name'] ?>" <?= ($district['district_name'] == $districtFilter) ? 'selected' : '' ?>><?= $district['district_name'] ?></option>
                    <?php } ?>
                </select>
            </div>
            <button type="submit" class="btn">Apply Filters</button>
        </form>
    </div>

    <table>
        <thead>
            <tr>
                <th>Order Date</th>
                <th>Dealer Name</th>
                <th>Village</th>
                <th>Taluka</th>
                <th>District</th>
                <th>Status</th>
                <th>Dispatch Date</th>
                <th>Vehicle Number</th>
                <th>Employee</th>
                <th>Update</th>
            </tr>
        </thead>
        <tbody>
            <?php
            if ($result->num_rows > 0) {
                while ($order = $result->fetch_assoc()) {
            ?>
                <tr>
                    <form method="POST" action="">
                        <td><?= $order['order_date'] ?></td>
                        <td><?= $order['dealer_name'] ?></td>
                        <td><?= $order['village_name'] ?></td>
                        <td><?= $order['taluka_name'] ?></td>
                        <td><?= $order['district_name'] ?></td>
                        <td>
                            <select name="orderStatus">
                                <option value="Pending" <?= $order['order_status'] === 'Pending' ? 'selected' : '' ?>>Pending</option>
                                <option value="Completed" <?= $order['order_status'] === 'Completed' ? 'selected' : '' ?>>Completed</option>
                            </select>
                        </td>
                        <td><input type="date" name="dispatchDate" value="<?= $order['dispatch_date'] ?>"></td>
                        <td><input type="text" name="vehicleNumber" value="<?= $order['vehicle_number'] ?>"></td>
                        <td><?= $order['sales_rep'] ?></td>
                        <td>
                            <input type="hidden" name="orderId" value="<?= $order['order_id'] ?>">
                            <button type="submit" class="update-btn">Update</button>
                        </td>
                    </form>
                </tr>
            <?php
                }
            } else {
                echo "<tr><td colspan='10' class='no-data'>No pending orders found.</td></tr>";
            }
            ?>
        </tbody>
    </table>

</body>
</html>
