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

// Query to fetch completed orders
$sql = "SELECT * FROM orders WHERE order_status = 'Completed'";  // Adjusted column name 'order_status'
$result = $conn->query($sql);

// Store completed orders in an array
$completedOrders = [];
if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $completedOrders[] = $row;
    }
}

// Query to fetch districts dynamically for filter options
$districtsQuery = "SELECT DISTINCT district_name FROM orders";
$districtsResult = $conn->query($districtsQuery);
$districts = [];
if ($districtsResult->num_rows > 0) {
    while ($row = $districtsResult->fetch_assoc()) {
        $districts[] = $row['district_name'];
    }
}

// Query to fetch employees and dealers dynamically for filter options
$employeesQuery = "SELECT DISTINCT sales_rep FROM orders";
$employeesResult = $conn->query($employeesQuery);
$employees = [];
if ($employeesResult->num_rows > 0) {
    while ($row = $employeesResult->fetch_assoc()) {
        $employees[] = $row['sales_rep'];
    }
}

$dealersQuery = "SELECT DISTINCT dealer_name FROM orders";
$dealersResult = $conn->query($dealersQuery);
$dealers = [];
if ($dealersResult->num_rows > 0) {
    while ($row = $dealersResult->fetch_assoc()) {
        $dealers[] = $row['dealer_name'];
    }
}

// Close the database connection
$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Completed Orders</title>
    <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Roboto', sans-serif;
            background-color: #f9f9f9;
            margin: 0;
            padding: 0;
        }

        .container {
            max-width: 1200px;
            margin: 30px auto;
            padding: 30px;
            background-color: #fff;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        .back-btn {
            text-decoration: none;
            color: #007BFF;
            font-size: 16px;
            margin-bottom: 20px;
            display: inline-block;
            border: 2px solid #007BFF;
            padding: 10px 20px;
            border-radius: 5px;
            transition: background-color 0.3s, color 0.3s;
        }

        .back-btn:hover {
            background-color: #007BFF;
            color: white;
        }

        h1 {
            text-align: center;
            font-size: 28px;
            color: #333;
            margin-bottom: 30px;
        }

        .filters {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 20px;
            margin-bottom: 20px;
        }

        .filters > div {
            flex: 1;
            min-width: 220px;
        }

        label {
            display: block;
            font-weight: 500;
            margin-bottom: 8px;
            color: #555;
        }

        select, input {
            width: 100%;
            padding: 10px;
            font-size: 16px;
            border-radius: 5px;
            border: 1px solid #ddd;
            margin-top: 8px;
            transition: border-color 0.3s;
        }

        select:focus, input:focus {
            border-color: #007BFF;
        }

        .filters-button {
            background-color: #007BFF;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            transition: background-color 0.3s;
        }

        .filters-button:hover {
            background-color: #0056b3;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 30px;
            background-color: #fff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        }

        th, td {
            padding: 15px;
            text-align: left;
            font-size: 16px;
            color: #333;
        }

        th {
            background-color: #f4f4f4;
            font-weight: 700;
            color: #007BFF;
        }

        tr:nth-child(even) {
            background-color: #f9f9f9;
        }

        tr:hover {
            background-color: #e9e9e9;
        }

        .filters select, .filters input {
            font-size: 16px;
        }

        @media screen and (max-width: 768px) {
            .filters {
                flex-direction: column;
                gap: 10px;
            }

            table {
                font-size: 14px;
            }

            th, td {
                padding: 12px;
            }
        }
    </style>
</head>
<body>

    <div class="container">
        <a href="index.php" class="back-btn">Back to Dashboard</a>

        <h1>Completed Orders</h1>

        <!-- Sorting Filters -->
        <div class="filters">
            <div>
                <label for="sort-district">Sort by District:</label>
                <select id="sort-district">
                    <option value="">Select District</option>
                    <?php foreach ($districts as $district): ?>
                        <option value="<?= $district ?>"><?= $district ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div>
                <label for="sort-employee">Sort by Employee:</label>
                <select id="sort-employee">
                    <option value="">Select Employee</option>
                    <?php foreach ($employees as $employee): ?>
                        <option value="<?= $employee ?>"><?= $employee ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div>
                <label for="sort-dealer">Sort by Dealer:</label>
                <select id="sort-dealer">
                    <option value="">Select Dealer</option>
                    <?php foreach ($dealers as $dealer): ?>
                        <option value="<?= $dealer ?>"><?= $dealer ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div>
                <label for="from-date">Sort by Date Range:</label>
                <input type="date" id="from-date" placeholder="From Date">
                <input type="date" id="to-date" placeholder="To Date">
            </div>
        </div>

        <!-- Filter Button -->
        <button class="filters-button" onclick="filterOrders()">Apply Filters</button>

        <!-- Orders Table -->
        <table>
            <thead>
                <tr>
                    <th>Order Received Date</th>
                    <th>Dealer Name</th>
                    <th>Village</th>
                    <th>Taluka</th>
                    <th>District</th>
                    <th>Status</th>
                    <th>Completed Date</th>
                    <th>Vehicle Number</th>
                    <th>Employee</th>
                    <th>Remarks</th>
                </tr>
            </thead>
            <tbody id="order-list">
                <?php
                // Display the orders dynamically
                foreach ($completedOrders as $order) {
                    echo "<tr>";
                    echo "<td>" . $order['dispatch_date'] . "</td>"; // Adjusted column name 'dispatch_date' for Order Received Date
                    echo "<td>" . $order['dealer_name'] . "</td>";  // Adjusted column name 'dealer_name'
                    echo "<td>" . $order['village_name'] . "</td>"; // Adjusted column name 'village_name'
                    echo "<td>" . $order['taluka_name'] . "</td>";  // Adjusted column name 'taluka_name'
                    echo "<td>" . $order['district_name'] . "</td>"; // Adjusted column name 'district_name'
                    echo "<td>" . $order['order_status'] . "</td>";  // Adjusted column name 'order_status'
                    echo "<td>" . $order['dispatch_date'] . "</td>"; // Corrected column to 'dispatch_date' for Completed Date
                    echo "<td>" . $order['vehicle_number'] . "</td>"; // Adjusted column name 'vehicle_number'
                    echo "<td>" . $order['sales_rep'] . "</td>";  // Adjusted column name 'sales_rep'
                    echo "<td>" . $order['remark'] . "</td>";  // Adjusted column name 'remark'
                    echo "</tr>";
                }
                ?>
            </tbody>
        </table>
    </div>

    <script>
        // JavaScript to handle sorting and filtering
        function filterOrders() {
            const districtFilter = document.getElementById('sort-district').value;
            const employeeFilter = document.getElementById('sort-employee').value;
            const dealerFilter = document.getElementById('sort-dealer').value;
            const fromDate = document.getElementById('from-date').value;
            const toDate = document.getElementById('to-date').value;

            // Filter the orders based on the selections
            let filteredOrders = <?php echo json_encode($completedOrders); ?>;

            if (districtFilter) {
                filteredOrders = filteredOrders.filter(order => order.district_name === districtFilter);
            }
            if (employeeFilter) {
                filteredOrders = filteredOrders.filter(order => order.sales_rep === employeeFilter);
            }
            if (dealerFilter) {
                filteredOrders = filteredOrders.filter(order => order.dealer_name === dealerFilter);
            }
            if (fromDate) {
                filteredOrders = filteredOrders.filter(order => new Date(order.dispatch_date) >= new Date(fromDate));
            }
            if (toDate) {
                filteredOrders = filteredOrders.filter(order => new Date(order.dispatch_date) <= new Date(toDate));
            }

            // Update the table with filtered orders
            const orderList = document.getElementById('order-list');
            orderList.innerHTML = '';
            filteredOrders.forEach(order => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${order.dispatch_date}</td>
                    <td>${order.dealer_name}</td>
                    <td>${order.village_name}</td>
                    <td>${order.taluka_name}</td>
                    <td>${order.district_name}</td>
                    <td>${order.order_status}</td>
                    <td>${order.dispatch_date}</td>
                    <td>${order.vehicle_number}</td>
                    <td>${order.sales_rep}</td>
                    <td>${order.remark}</td>
                `;
                orderList.appendChild(row);
            });
        }
    </script>

</body>
</html>
