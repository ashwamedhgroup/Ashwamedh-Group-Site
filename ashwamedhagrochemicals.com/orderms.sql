-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 26, 2024 at 07:40 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `orderms`
--

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` int(11) NOT NULL,
  `order_date` date NOT NULL,
  `dealer_name` varchar(255) NOT NULL,
  `village_name` varchar(255) NOT NULL,
  `taluka_name` varchar(255) NOT NULL,
  `district_name` varchar(255) NOT NULL,
  `sales_rep` varchar(255) NOT NULL,
  `order_status` enum('Pending','Completed') NOT NULL,
  `dispatch_date` date DEFAULT NULL,
  `vehicle_number` varchar(255) DEFAULT NULL,
  `remark` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `order_date`, `dealer_name`, `village_name`, `taluka_name`, `district_name`, `sales_rep`, `order_status`, `dispatch_date`, `vehicle_number`, `remark`) VALUES
(1, '2024-12-26', 'New Vasant', 'Khochi', 'Khochi', 'Kolhapur', 'Kaveri Madam', 'Completed', '2024-12-26', 'MH16-CR3065', ''),
(2, '2024-12-26', 'New Vasant', 'Khochi', 'Khochi', 'Kolhapur', 'Kaveri Madam', 'Pending', '0000-00-00', '', ''),
(3, '2024-12-26', 'New Vasant', 'Khochi', 'Khochi', 'Kolhapur', 'Kaveri Madam', 'Pending', '0000-00-00', '', '');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `product_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_size` varchar(50) NOT NULL,
  `product_case` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`product_id`, `order_id`, `product_name`, `product_size`, `product_case`) VALUES
(1, 1, 'Nutrifixer', '', ''),
(2, 1, '', '30 Kg', ''),
(3, 1, '', '', '4 Ton'),
(4, 2, 'Nutrifixer', '', ''),
(5, 2, '', '30 Kg', ''),
(6, 2, '', '', '4 Metric Ton'),
(7, 3, 'Nutrifixer', '', ''),
(8, 3, '', '30 Kg', ''),
(9, 3, '', '', '4 Metric Ton');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`product_id`),
  ADD KEY `order_id` (`order_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `product_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
