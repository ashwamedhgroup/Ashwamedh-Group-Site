<?php
// Database connection
$servername = "localhost";  // Adjust with your DB server
$username = "ashwamedh";         // Adjust with your DB username
$password = "As#wamedh1234";             // Adjust with your DB password
$dbname = "orderms";        // Adjust with your database name

$conn = new mysqli($servername, $username, $password, $dbname);

// Check the connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Insert data when the form is submitted
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $orderDate = $_POST['orderDate'];
    $dealerName = $_POST['dealerName'];
    $villageName = $_POST['villageName'];
    $talukaName = $_POST['talukaName'];
    $districtName = $_POST['districtName'];
    $salesRep = $_POST['salesRep'];
    $orderStatus = $_POST['orderStatus'];
    $dispatchDate = $_POST['dispatchDate'];
    $vehicleNumber = $_POST['vehicleNumber'];
    $remark = $_POST['remark'];

    // Insert order data into the 'orders' table
    $sql = "INSERT INTO orders (order_date, dealer_name, village_name, taluka_name, district_name, sales_rep, order_status, dispatch_date, vehicle_number, remark)
            VALUES ('$orderDate', '$dealerName', '$villageName', '$talukaName', '$districtName', '$salesRep', '$orderStatus', '$dispatchDate', '$vehicleNumber', '$remark')";
    
    if ($conn->query($sql) === TRUE) {
        $orderId = $conn->insert_id;

        // Check if 'products' field exists and is an array before inserting product data
        if (isset($_POST['products']) && is_array($_POST['products'])) {
            foreach ($_POST['products'] as $product) {
                // Check if product fields exist and set them to default if not
                $productName = isset($product['name']) ? $product['name'] : '';
                $productSize = isset($product['size']) ? $product['size'] : '';
                $productCase = isset($product['case']) ? $product['case'] : '';

                $sqlProduct = "INSERT INTO products (order_id, product_name, product_size, product_case)
                               VALUES ('$orderId', '$productName', '$productSize', '$productCase')";
                $conn->query($sqlProduct);
            }
        }

        echo "Order saved successfully!";
    } else {
        echo "Error: " . $sql . "<br>" . $conn->error;
    }
}

$conn->close();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Create New Order</title>
    <style>
        /* Global styles */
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
            color: #34495e;
            font-size: 2.5rem;
            margin-bottom: 30px;
        }

        form {
            max-width: 700px;
            margin: auto;
            background-color: #fff;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        }

        label {
            font-weight: bold;
            margin-bottom: 8px;
            display: block;
        }

        input, select, textarea {
            width: 100%;
            padding: 12px;
            margin: 8px 0;
            border-radius: 8px;
            border: 1px solid #ddd;
            font-size: 1rem;
            transition: border-color 0.3s ease;
        }

        input:focus, select:focus, textarea:focus {
            border-color: #3498db;
            outline: none;
        }

        button {
            background-color: #3498db;
            color: white;
            padding: 14px 24px;
            border: none;
            border-radius: 8px;
            font-size: 1.1rem;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }

        button:hover {
            background-color: #2980b9;
        }

        .button-container {
            text-align: center;
            margin-top: 20px;
        }

        .product-container {
            margin-top: 20px;
            margin-bottom: 20px;
        }

        .product-container div {
            margin-bottom: 10px;
        }

        .product-container button {
            background-color: #e74c3c;
            color: white;
            padding: 6px 12px;
            border-radius: 5px;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }

        .product-container button:hover {
            background-color: #c0392b;
        }

        .back-btn {
            background-color: #95a5a6;
            padding: 12px 20px;
            border-radius: 8px;
            text-decoration: none;
            color: white;
            font-size: 1.1rem;
            display: inline-block;
            transition: background-color 0.3s ease;
        }

        .back-btn:hover {
            background-color: #7f8c8d;
        }
    </style>
</head>
<body>

    <h1>Create New Order</h1>
    
    <form id="order-form" method="POST" action="new_order.php">
        <label>Order Date:</label>
        <input type="date" name="orderDate" required>

        <label>Dealer Name:</label>
        <input type="text" name="dealerName" required>

        <label>Village Name:</label>
        <input type="text" name="villageName" required>

        <label>Taluka Name:</label>
        <input type="text" name="talukaName" required>

        <label>District Name:</label>
        <input type="text" name="districtName" required>

        <label>Sales Representative:</label>
        <input type="text" name="salesRep" required>

        <!-- Product List Section -->
        <div class="product-container" id="product-list">
            <label>Products:</label>
            <button type="button" onclick="addProduct()">Add Product</button>
        </div>

        <label>Order Status:</label>
        <select name="orderStatus">
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
        </select>

        <label>Date of Dispatch:</label>
        <input type="date" name="dispatchDate">

        <label>Vehicle Number:</label>
        <input type="text" name="vehicleNumber">

        <label>Remark:</label>
        <textarea name="remark" rows="4"></textarea>

        <button type="submit">Save Order</button>
    </form>

    <div class="button-container">
        <a href="index.php" class="back-btn">Back to Dashboard</a>
    </div>

    <script>
        // Add Product dynamically to the order
        function addProduct() {
            const productList = document.getElementById('product-list');
            const productDiv = document.createElement('div');
            productDiv.innerHTML = `
                <label>Product Name:</label>
                <input type="text" name="products[][name]" required>
                
                <label>Size:</label>
                <input type="text" name="products[][size]" required>
                
                <label>Case:</label>
                <input type="text" name="products[][case]" required>
                
                <button type="button" onclick="removeProduct(this)">Remove Product</button>
            `;
            productList.appendChild(productDiv);
        }

        // Remove a product entry
        function removeProduct(button) {
            button.parentElement.remove();
        }
    </script>

</body>
</html>
