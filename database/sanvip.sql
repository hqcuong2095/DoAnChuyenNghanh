
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `SanVIP` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `SanVIP`;
DROP TABLE IF EXISTS `accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `accounts` (
  `row_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `row_id` (`row_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `accounts` WRITE;
/*!40000 ALTER TABLE `accounts` DISABLE KEYS */;
INSERT INTO `accounts` VALUES (1,'QT001','admin','admin@sanvui.sv','admin','HOAT_DONG','{\"id\":\"QT001\",\"username\":\"admin\",\"name\":\"Lê Hoàng\",\"email\":\"admin@sanvui.sv\",\"phone\":\"0908 111 222\",\"role\":\"admin\",\"status\":\"HOAT_DONG\",\"passwordHash\":\"df4538c5bb7b6a02989be541d21cef9f:b7da4283477ea5db9eacbb629cb1569f4590526cabaabfa891bc974ba0fc8474da74a6a4c2498cdebe2af6ddc7828912dbd35d0dda2ad3e06dd6f2085eb76abe\"}');
/*!40000 ALTER TABLE `accounts` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `row_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `court_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `booking_date` date NOT NULL,
  `slot_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `active_slot_key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci GENERATED ALWAYS AS (if((`status` not in (_utf8mb4'TU_CHOI',_utf8mb4'DA_HUY')),concat(`court_id`,_utf8mb4'#',`booking_date`,_utf8mb4'#',`slot_id`),NULL)) STORED,
  PRIMARY KEY (`id`),
  UNIQUE KEY `row_id` (`row_id`),
  UNIQUE KEY `unique_active_booking_slot` (`active_slot_key`),
  KEY `bookings_customer_id_idx` (`customer_id`),
  KEY `bookings_court_id_idx` (`court_id`),
  CONSTRAINT `bookings_court_fk` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`),
  CONSTRAINT `bookings_customer_fk` FOREIGN KEY (`customer_id`) REFERENCES `accounts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `courts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courts` (
  `row_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `row_id` (`row_id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `courts` WRITE;
/*!40000 ALTER TABLE `courts` DISABLE KEYS */;
INSERT INTO `courts` VALUES (1,'court-1','ACTIVE','{\"id\":\"court-1\",\"name\":\"Sân bóng đá Phú Nhuận\",\"type\":\"Bóng đá 5 người\",\"address\":\"18 Hoa Sứ, Phú Nhuận\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":450000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-2\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":450000,\"label\":\"19:30 – 21:00\"},{\"id\":\"slot-3\",\"start\":\"21:00\",\"end\":\"22:30\",\"price\":500000,\"label\":\"21:00 – 22:30\"}]}'),(2,'court-2','ACTIVE','{\"id\":\"court-2\",\"name\":\"Sân cầu lông Bình Thạnh\",\"type\":\"Cầu lông trong nhà\",\"address\":\"82 D5, Bình Thạnh\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"07:00\",\"end\":\"08:00\",\"price\":120000,\"label\":\"07:00 – 08:00\"},{\"id\":\"slot-2\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":150000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-3\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":150000,\"label\":\"19:00 – 20:00\"}]}'),(3,'court-3','MAINTENANCE','{\"id\":\"court-3\",\"name\":\"Sân pickleball Thảo Điền\",\"type\":\"Pickleball\",\"address\":\"11 Xuân Thủy, TP. Thủ Đức\",\"status\":\"MAINTENANCE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"17:00\",\"end\":\"18:00\",\"price\":180000,\"label\":\"17:00 – 18:00\"},{\"id\":\"slot-2\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":180000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-3\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":200000,\"label\":\"19:00 – 20:00\"}]}'),(4,'court-4','ACTIVE','{\"id\":\"court-4\",\"name\":\"Sân tennis Lê Văn Tám\",\"type\":\"Tennis ngoài trời\",\"address\":\"2 Điện Biên Phủ, Quận 1\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":220000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"17:00\",\"end\":\"18:00\",\"price\":260000,\"label\":\"17:00 – 18:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":260000,\"label\":\"18:00 – 19:00\"}]}'),(5,'court-5','ACTIVE','{\"id\":\"court-5\",\"name\":\"Sân bóng rổ Tân Bình\",\"type\":\"Bóng rổ trong nhà\",\"address\":\"45 Cộng Hòa, Tân Bình\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":180000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"16:30\",\"end\":\"18:00\",\"price\":240000,\"label\":\"16:30 – 18:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":300000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":300000,\"label\":\"19:30 – 21:00\"},{\"id\":\"slot-5\",\"start\":\"21:00\",\"end\":\"22:30\",\"price\":240000,\"label\":\"21:00 – 22:30\"}]}'),(17,'district-binh-tan','ACTIVE','{\"id\":\"district-binh-tan\",\"name\":\"Sân bóng đá Tên Lửa\",\"type\":\"Bóng đá 5 người\",\"address\":\"Đường Tên Lửa, Bình Tân\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":280000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":250000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":400000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":400000,\"label\":\"19:30 – 21:00\"}]}'),(15,'district-go-vap','ACTIVE','{\"id\":\"district-go-vap\",\"name\":\"Sân pickleball Gò Vấp\",\"type\":\"Pickleball\",\"address\":\"Đường Phan Văn Trị, Gò Vấp\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":140000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":110000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":180000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":180000,\"label\":\"19:00 – 20:00\"}]}'),(12,'district-q10','ACTIVE','{\"id\":\"district-q10\",\"name\":\"Sân cầu lông Bắc Hải\",\"type\":\"Cầu lông trong nhà\",\"address\":\"Đường Bắc Hải, Quận 10\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":110000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":90000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":150000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":150000,\"label\":\"19:00 – 20:00\"}]}'),(13,'district-q11','ACTIVE','{\"id\":\"district-q11\",\"name\":\"Sân bóng rổ Lữ Gia\",\"type\":\"Bóng rổ trong nhà\",\"address\":\"Đường Lữ Gia, Quận 11\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":200000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":180000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":290000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":290000,\"label\":\"19:30 – 21:00\"}]}'),(14,'district-q12','ACTIVE','{\"id\":\"district-q12\",\"name\":\"Sân bóng đá Thạnh Lộc\",\"type\":\"Bóng đá 5 người\",\"address\":\"Đường Hà Huy Giáp, Quận 12\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":270000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":240000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":390000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":390000,\"label\":\"19:30 – 21:00\"}]}'),(6,'district-q3','ACTIVE','{\"id\":\"district-q3\",\"name\":\"Sân cầu lông Kỳ Đồng\",\"type\":\"Cầu lông trong nhà\",\"address\":\"Đường Kỳ Đồng, Quận 3\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":100000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":90000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":140000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":140000,\"label\":\"19:00 – 20:00\"}]}'),(7,'district-q4','ACTIVE','{\"id\":\"district-q4\",\"name\":\"Sân bóng rổ Khánh Hội\",\"type\":\"Bóng rổ trong nhà\",\"address\":\"Đường Khánh Hội, Quận 4\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":200000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":180000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":280000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":280000,\"label\":\"19:30 – 21:00\"}]}'),(8,'district-q5','ACTIVE','{\"id\":\"district-q5\",\"name\":\"Sân pickleball An Dương Vương\",\"type\":\"Pickleball\",\"address\":\"Đường An Dương Vương, Quận 5\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":150000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":120000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":200000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":200000,\"label\":\"19:00 – 20:00\"}]}'),(9,'district-q6','ACTIVE','{\"id\":\"district-q6\",\"name\":\"Sân bóng đá Bình Phú\",\"type\":\"Bóng đá 5 người\",\"address\":\"Đường Bình Phú, Quận 6\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":300000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":280000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":430000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":430000,\"label\":\"19:30 – 21:00\"}]}'),(10,'district-q7','ACTIVE','{\"id\":\"district-q7\",\"name\":\"Sân tennis Tân Phong\",\"type\":\"Tennis ngoài trời\",\"address\":\"Đường Nguyễn Đức Cảnh, Quận 7\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":220000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":180000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":280000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":280000,\"label\":\"19:00 – 20:00\"}]}'),(11,'district-q8','ACTIVE','{\"id\":\"district-q8\",\"name\":\"Sân bóng đá Tạ Quang Bửu\",\"type\":\"Bóng đá 5 người\",\"address\":\"Đường Tạ Quang Bửu, Quận 8\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:30\",\"price\":290000,\"label\":\"06:00 – 07:30\"},{\"id\":\"slot-2\",\"start\":\"15:30\",\"end\":\"17:00\",\"price\":260000,\"label\":\"15:30 – 17:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:30\",\"price\":420000,\"label\":\"18:00 – 19:30\"},{\"id\":\"slot-4\",\"start\":\"19:30\",\"end\":\"21:00\",\"price\":420000,\"label\":\"19:30 – 21:00\"}]}'),(16,'district-tan-phu','ACTIVE','{\"id\":\"district-tan-phu\",\"name\":\"Sân cầu lông Sơn Kỳ\",\"type\":\"Cầu lông trong nhà\",\"address\":\"Đường Sơn Kỳ, Tân Phú\",\"status\":\"ACTIVE\",\"slots\":[{\"id\":\"slot-1\",\"start\":\"06:00\",\"end\":\"07:00\",\"price\":90000,\"label\":\"06:00 – 07:00\"},{\"id\":\"slot-2\",\"start\":\"14:00\",\"end\":\"15:00\",\"price\":80000,\"label\":\"14:00 – 15:00\"},{\"id\":\"slot-3\",\"start\":\"18:00\",\"end\":\"19:00\",\"price\":130000,\"label\":\"18:00 – 19:00\"},{\"id\":\"slot-4\",\"start\":\"19:00\",\"end\":\"20:00\",\"price\":130000,\"label\":\"19:00 – 20:00\"}]}');
/*!40000 ALTER TABLE `courts` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `deleted_courts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `deleted_courts` (
  `row_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `row_id` (`row_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `deleted_courts` WRITE;
/*!40000 ALTER TABLE `deleted_courts` DISABLE KEYS */;
/*!40000 ALTER TABLE `deleted_courts` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `metadata`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `metadata` (
  `key` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `metadata` WRITE;
/*!40000 ALTER TABLE `metadata` DISABLE KEYS */;
INSERT INTO `metadata` VALUES ('initialized','1'),('revision','1'),('updatedAt','2026-12-08T06:40:25.264Z');
/*!40000 ALTER TABLE `metadata` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `token_hash` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `account_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expires_at` bigint NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `sessions_account_id_idx` (`account_id`),
  CONSTRAINT `sessions_account_fk` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `row_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `booking_id` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` int unsigned NOT NULL,
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `row_id` (`row_id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  CONSTRAINT `transactions_booking_fk` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

