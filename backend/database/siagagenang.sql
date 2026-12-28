-- Database SiagaGenang (struktur + data demo)
-- Cara pakai: buat database kosong bernama "siagagenang", lalu impor file ini lewat
-- HeidiSQL (Laragon) atau phpMyAdmin.
-- Cara lain tanpa file ini: php artisan migrate:fresh --seed
-- Data warga, laporan, dan riwayat banjir di sini adalah data simulasi.


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `area_genang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `area_genang` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rw_id` bigint(20) unsigned NOT NULL,
  `nama` varchar(100) NOT NULL,
  `zona` tinyint(3) unsigned NOT NULL DEFAULT 2,
  `catatan` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `area_genang_rw_id_nama_unique` (`rw_id`,`nama`),
  CONSTRAINT `area_genang_rw_id_foreign` FOREIGN KEY (`rw_id`) REFERENCES `rws` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `area_genang` WRITE;
/*!40000 ALTER TABLE `area_genang` DISABLE KEYS */;
INSERT INTO `area_genang` VALUES
(1,6,'Jl. Kotipa XIV',1,'Kena air duluan menurut warga','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,6,'Jl. Kotipa XVI',1,'Sementara, perlu dipastikan ke RT/RW','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,6,'Jl. Kotipa XIII',2,'Sementara, perlu dipastikan ke RT/RW','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,6,'Jl. Kotipa XV',2,'Sementara, perlu dipastikan ke RT/RW','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,6,'Jl. Kotipa XII',2,'Sementara, perlu dipastikan ke RT/RW','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(6,7,'Perumahan Buka Mata',2,'Sementara, perlu dipastikan ke RT/RW','2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `area_genang` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) unsigned NOT NULL,
  `reserved_at` int(10) unsigned DEFAULT NULL,
  `available_at` int(10) unsigned NOT NULL,
  `created_at` int(10) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `kebutuhan_posko`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `kebutuhan_posko` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `posko_id` bigint(20) unsigned NOT NULL,
  `nama_barang` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'dibutuhkan',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `kebutuhan_posko_posko_id_foreign` (`posko_id`),
  CONSTRAINT `kebutuhan_posko_posko_id_foreign` FOREIGN KEY (`posko_id`) REFERENCES `posko` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `kebutuhan_posko` WRITE;
/*!40000 ALTER TABLE `kebutuhan_posko` DISABLE KEYS */;
INSERT INTO `kebutuhan_posko` VALUES
(1,1,'Selimut','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,1,'Air bersih','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,1,'Beras','cukup','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,2,'Popok bayi','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,2,'Susu balita','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(6,2,'Air mineral','berlebih','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(7,3,'Makanan siap saji','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(8,3,'Tikar','cukup','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(9,4,'Obat-obatan','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(10,5,'Tikar','dibutuhkan','2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `kebutuhan_posko` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `kejadian_banjir`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `kejadian_banjir` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rw_id` bigint(20) unsigned NOT NULL,
  `tanggal` date NOT NULL,
  `ketinggian_maks` decimal(4,2) DEFAULT NULL,
  `rumah_terdampak` int(10) unsigned NOT NULL DEFAULT 0,
  `jumlah_pengungsi` int(10) unsigned NOT NULL DEFAULT 0,
  `jumlah_evakuasi` int(10) unsigned NOT NULL DEFAULT 0,
  `penyebab` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`penyebab`)),
  `catatan` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `kejadian_banjir_rw_id_foreign` (`rw_id`),
  CONSTRAINT `kejadian_banjir_rw_id_foreign` FOREIGN KEY (`rw_id`) REFERENCES `rws` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `kejadian_banjir` WRITE;
/*!40000 ALTER TABLE `kejadian_banjir` DISABLE KEYS */;
INSERT INTO `kejadian_banjir` VALUES
(1,6,'2024-12-20',1.20,35,56,14,'[\"luapan_sungai\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,5,'2026-01-10',1.00,28,40,9,'[\"luapan_sungai\",\"saluran_tersumbat\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,6,'2026-01-10',1.50,60,120,22,'[\"luapan_sungai\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,4,'2026-01-10',0.60,12,0,0,'[\"saluran_tersumbat\",\"sampah\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,5,'2026-02-25',1.30,45,133,18,'[\"luapan_sungai\",\"resapan_tertutup\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(6,6,'2026-02-25',1.50,70,232,31,'[\"luapan_sungai\",\"sampah\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(7,2,'2026-02-25',0.50,15,0,0,'[\"saluran_tersumbat\"]','Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `kejadian_banjir` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `laporan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `laporan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `jenis` varchar(20) NOT NULL,
  `penyebab` varchar(30) DEFAULT NULL,
  `rt_id` bigint(20) unsigned DEFAULT NULL,
  `area_id` bigint(20) unsigned DEFAULT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `ketinggian` varchar(20) DEFAULT NULL,
  `deskripsi` text DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `nama_pelapor` varchar(100) DEFAULT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'menunggu',
  `alasan_tolak` varchar(150) DEFAULT NULL,
  `jumlah_konfirmasi` int(10) unsigned NOT NULL DEFAULT 0,
  `diverifikasi_oleh` bigint(20) unsigned DEFAULT NULL,
  `kedaluwarsa_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `laporan_rt_id_foreign` (`rt_id`),
  KEY `laporan_diverifikasi_oleh_foreign` (`diverifikasi_oleh`),
  KEY `laporan_status_index` (`status`),
  KEY `laporan_area_id_foreign` (`area_id`),
  CONSTRAINT `laporan_area_id_foreign` FOREIGN KEY (`area_id`) REFERENCES `area_genang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `laporan_diverifikasi_oleh_foreign` FOREIGN KEY (`diverifikasi_oleh`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `laporan_rt_id_foreign` FOREIGN KEY (`rt_id`) REFERENCES `rts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `laporan` WRITE;
/*!40000 ALTER TABLE `laporan` DISABLE KEYS */;
INSERT INTO `laporan` VALUES
(1,'genangan','luapan_sungai',16,1,-5.1339500,119.5276500,'lutut','Data simulasi',NULL,'Warga (simulasi)',NULL,'terverifikasi',NULL,5,6,NULL,'2026-12-27 21:51:29','2026-12-27 21:51:29'),
(2,'genangan','luapan_sungai',16,1,-5.1335000,119.5278600,'mata_kaki','Data simulasi',NULL,'Warga (simulasi)',NULL,'terverifikasi',NULL,3,6,NULL,'2026-12-27 22:06:29','2026-12-27 22:06:29'),
(3,'genangan','luapan_sungai',16,2,-5.1338000,119.5280600,'lutut','Data simulasi',NULL,'Warga (simulasi)',NULL,'terverifikasi',NULL,4,6,NULL,'2026-12-27 22:16:29','2026-12-27 22:16:29'),
(4,'genangan','luapan_sungai',16,3,-5.1326200,119.5279400,'mata_kaki','Air mulai masuk ke jalan (simulasi)',NULL,'Warga (simulasi)',NULL,'menunggu',NULL,0,NULL,NULL,'2026-12-27 23:14:29','2026-12-27 23:26:31'),
(5,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 05:26:29','2025-03-17 23:26:29','2025-03-17 23:26:29'),
(6,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 05:38:29','2025-03-17 23:38:29','2025-03-17 23:38:29'),
(7,'genangan','luapan_sungai',16,2,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 06:01:29','2025-03-18 00:01:29','2025-03-18 00:01:29'),
(8,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 08:36:29','2025-03-18 02:36:29','2025-03-18 02:36:29'),
(9,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 08:48:29','2025-03-18 02:48:29','2025-03-18 02:48:29'),
(10,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 09:00:29','2025-03-18 03:00:29','2025-03-18 03:00:29'),
(11,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 09:12:29','2025-03-18 03:12:29','2025-03-18 03:12:29'),
(12,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 09:24:29','2025-03-18 03:24:29','2025-03-18 03:24:29'),
(13,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 08:16:29','2025-03-18 02:16:29','2025-03-18 02:16:29'),
(14,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-03-18 08:28:29','2025-03-18 02:28:29','2025-03-18 02:28:29'),
(15,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 05:26:29','2025-11-12 23:26:29','2025-11-12 23:26:29'),
(16,'genangan','luapan_sungai',16,2,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 06:16:29','2025-11-13 00:16:29','2025-11-13 00:16:29'),
(17,'genangan','luapan_sungai',16,2,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 06:28:29','2025-11-13 00:28:29','2025-11-13 00:28:29'),
(18,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 07:46:29','2025-11-13 01:46:29','2025-11-13 01:46:29'),
(19,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 07:58:29','2025-11-13 01:58:29','2025-11-13 01:58:29'),
(20,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 08:06:29','2025-11-13 02:06:29','2025-11-13 02:06:29'),
(21,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 08:18:29','2025-11-13 02:18:29','2025-11-13 02:18:29'),
(22,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 08:30:29','2025-11-13 02:30:29','2025-11-13 02:30:29'),
(23,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 08:42:29','2025-11-13 02:42:29','2025-11-13 02:42:29'),
(24,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 08:54:29','2025-11-13 02:54:29','2025-11-13 02:54:29'),
(25,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 09:06:29','2025-11-13 03:06:29','2025-11-13 03:06:29'),
(26,'genangan','luapan_sungai',16,5,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2025-11-13 09:46:29','2025-11-13 03:46:29','2025-11-13 03:46:29'),
(27,'genangan','luapan_sungai',16,2,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 05:26:29','2026-01-11 23:26:29','2026-01-11 23:26:29'),
(28,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 05:46:29','2026-01-11 23:46:29','2026-01-11 23:46:29'),
(29,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 05:58:29','2026-01-11 23:58:29','2026-01-11 23:58:29'),
(30,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:10:29','2026-01-12 00:10:29','2026-01-12 00:10:29'),
(31,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:11:29','2026-01-12 00:11:29','2026-01-12 00:11:29'),
(32,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:23:29','2026-01-12 00:23:29','2026-01-12 00:23:29'),
(33,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:35:29','2026-01-12 00:35:29','2026-01-12 00:35:29'),
(34,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:47:29','2026-01-12 00:47:29','2026-01-12 00:47:29'),
(35,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 06:59:29','2026-01-12 00:59:29','2026-01-12 00:59:29'),
(36,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 07:56:29','2026-01-12 01:56:29','2026-01-12 01:56:29'),
(37,'genangan','luapan_sungai',16,5,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 09:26:29','2026-01-12 03:26:29','2026-01-12 03:26:29'),
(38,'genangan','luapan_sungai',16,5,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-01-12 09:38:29','2026-01-12 03:38:29','2026-01-12 03:38:29'),
(39,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 05:26:29','2026-02-25 23:26:29','2026-02-25 23:26:29'),
(40,'genangan','luapan_sungai',16,1,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 05:38:29','2026-02-25 23:38:29','2026-02-25 23:38:29'),
(41,'genangan','luapan_sungai',16,2,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 06:56:29','2026-02-26 00:56:29','2026-02-26 00:56:29'),
(42,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 07:36:29','2026-02-26 01:36:29','2026-02-26 01:36:29'),
(43,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 07:48:29','2026-02-26 01:48:29','2026-02-26 01:48:29'),
(44,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 08:00:29','2026-02-26 02:00:29','2026-02-26 02:00:29'),
(45,'genangan','luapan_sungai',16,3,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 08:12:29','2026-02-26 02:12:29','2026-02-26 02:12:29'),
(46,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 07:56:29','2026-02-26 01:56:29','2026-02-26 01:56:29'),
(47,'genangan','luapan_sungai',16,4,NULL,NULL,'lutut','Riwayat simulasi',NULL,'Warga (simulasi)',NULL,'selesai',NULL,0,6,'2026-02-26 08:08:29','2026-02-26 02:08:29','2026-02-26 02:08:29'),
(48,'saluran','sampah',4,NULL,-5.1318000,119.5215000,NULL,'Got depan masjid tertutup sampah plastik (simulasi)',NULL,'Warga (simulasi)',NULL,'menunggu',NULL,0,NULL,NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(49,'saluran','saluran_tersumbat',16,NULL,-5.1333000,119.5271800,NULL,'Saluran tersumbat lumpur dan ranting (simulasi)',NULL,'Warga (simulasi)',NULL,'menunggu',NULL,0,NULL,NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `laporan` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES
(1,'0001_01_01_000000_create_users_table',1),
(2,'0001_01_01_000001_create_cache_table',1),
(3,'0001_01_01_000002_create_jobs_table',1),
(4,'2026_12_25_000001_create_rws_table',1),
(5,'2026_12_25_000002_create_rts_table',1),
(6,'2026_12_25_000003_add_siaga_columns_to_users_table',1),
(7,'2026_12_25_000007_create_warga_rentan_table',1),
(8,'2026_12_25_000008_create_posko_table',1),
(9,'2026_12_25_000009_create_kebutuhan_posko_table',1),
(10,'2026_12_25_000010_create_permintaan_jemput_table',1),
(11,'2026_12_25_000011_create_riwayat_status_jemput_table',1),
(12,'2026_12_25_000012_create_laporan_table',1),
(13,'2026_12_25_000013_create_kejadian_banjir_table',1),
(14,'2026_12_25_000014_create_notifikasi_table',1),
(15,'2026_12_25_000015_create_area_genang_table',1),
(16,'2026_12_25_101804_create_personal_access_tokens_table',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `notifikasi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifikasi` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) unsigned NOT NULL,
  `judul` varchar(150) NOT NULL,
  `pesan` text NOT NULL,
  `tipe` varchar(30) NOT NULL DEFAULT 'info',
  `tautan` varchar(255) DEFAULT NULL,
  `dibaca_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifikasi_user_id_dibaca_at_index` (`user_id`,`dibaca_at`),
  CONSTRAINT `notifikasi_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `notifikasi` WRITE;
/*!40000 ALTER TABLE `notifikasi` DISABLE KEYS */;
INSERT INTO `notifikasi` VALUES
(1,7,'Permintaan jemput baru JMP-DEMO3','2 orang di Jl. Kotipa XIII dekat warung biru (Zona 2). Air selutut.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,7,'Permintaan jemput baru JMP-DEMO1','4 orang di Jl. Kotipa XIV, rumah cat hijau dekat masjid (Zona 1). Air sepinggang.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,8,'Permintaan jemput baru JMP-DEMO3','2 orang di Jl. Kotipa XIII dekat warung biru (Zona 2). Air selutut.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,8,'Permintaan jemput baru JMP-DEMO1','4 orang di Jl. Kotipa XIV, rumah cat hijau dekat masjid (Zona 1). Air sepinggang.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,1,'Permintaan jemput baru JMP-DEMO3','2 orang di Jl. Kotipa XIII dekat warung biru (Zona 2). Air selutut.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(6,1,'Permintaan jemput baru JMP-DEMO1','4 orang di Jl. Kotipa XIV, rumah cat hijau dekat masjid (Zona 1). Air sepinggang.','jemput','/evakuasi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(7,6,'RW 06 berstatus Siaga','Warga RW 06 diminta bersiap mengungsi. Cek dan dahulukan warga rentan. Dahulukan area yang kena air duluan: Jl. Kotipa XIV, Jl. Kotipa XVI, Jl. Kotipa XIII, Jl. Kotipa XV dan Jl. Kotipa XII.','peringatan','/laporan',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(8,2,'RW 06 berstatus Siaga','Warga RW 06 diminta bersiap mengungsi. Cek dan dahulukan warga rentan. Dahulukan area yang kena air duluan: Jl. Kotipa XIV, Jl. Kotipa XVI, Jl. Kotipa XIII, Jl. Kotipa XV dan Jl. Kotipa XII.','peringatan','/laporan',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(9,1,'RW 06 berstatus Siaga','Warga RW 06 diminta bersiap mengungsi. Cek dan dahulukan warga rentan. Dahulukan area yang kena air duluan: Jl. Kotipa XIV, Jl. Kotipa XVI, Jl. Kotipa XIII, Jl. Kotipa XV dan Jl. Kotipa XII.','peringatan','/laporan',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(10,7,'RW 06 berstatus Siaga','Warga RW 06 diminta bersiap mengungsi. Cek dan dahulukan warga rentan. Dahulukan area yang kena air duluan: Jl. Kotipa XIV, Jl. Kotipa XVI, Jl. Kotipa XIII, Jl. Kotipa XV dan Jl. Kotipa XII.','peringatan','/laporan',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `notifikasi` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `permintaan_jemput`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `permintaan_jemput` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `kode_lacak` varchar(12) NOT NULL,
  `sumber` varchar(20) NOT NULL DEFAULT 'warga',
  `warga_rentan_id` bigint(20) unsigned DEFAULT NULL,
  `rt_id` bigint(20) unsigned DEFAULT NULL,
  `area_id` bigint(20) unsigned DEFAULT NULL,
  `nama_pelapor` varchar(100) NOT NULL,
  `no_hp` varchar(20) NOT NULL,
  `untuk_orang_lain` tinyint(1) NOT NULL DEFAULT 0,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `alamat_patokan` varchar(255) NOT NULL,
  `jumlah_orang` smallint(5) unsigned NOT NULL DEFAULT 1,
  `kondisi` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`kondisi`)),
  `ketinggian_air` varchar(20) NOT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'diterima',
  `skor_dasar` int(10) unsigned NOT NULL DEFAULT 0,
  `terverifikasi` tinyint(1) NOT NULL DEFAULT 0,
  `tim_id` bigint(20) unsigned DEFAULT NULL,
  `posko_id` bigint(20) unsigned DEFAULT NULL,
  `selesai_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permintaan_jemput_kode_lacak_unique` (`kode_lacak`),
  KEY `permintaan_jemput_warga_rentan_id_foreign` (`warga_rentan_id`),
  KEY `permintaan_jemput_rt_id_foreign` (`rt_id`),
  KEY `permintaan_jemput_tim_id_foreign` (`tim_id`),
  KEY `permintaan_jemput_posko_id_foreign` (`posko_id`),
  KEY `permintaan_jemput_status_index` (`status`),
  KEY `permintaan_jemput_area_id_foreign` (`area_id`),
  CONSTRAINT `permintaan_jemput_area_id_foreign` FOREIGN KEY (`area_id`) REFERENCES `area_genang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `permintaan_jemput_posko_id_foreign` FOREIGN KEY (`posko_id`) REFERENCES `posko` (`id`) ON DELETE SET NULL,
  CONSTRAINT `permintaan_jemput_rt_id_foreign` FOREIGN KEY (`rt_id`) REFERENCES `rts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `permintaan_jemput_tim_id_foreign` FOREIGN KEY (`tim_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `permintaan_jemput_warga_rentan_id_foreign` FOREIGN KEY (`warga_rentan_id`) REFERENCES `warga_rentan` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `permintaan_jemput` WRITE;
/*!40000 ALTER TABLE `permintaan_jemput` DISABLE KEYS */;
INSERT INTO `permintaan_jemput` VALUES
(1,'JMP-DEMO1','warga',NULL,16,1,'Nurul','081311110001',0,-5.1338500,119.5277000,'Jl. Kotipa XIV, rumah cat hijau dekat masjid',4,'[\"lansia\",\"bayi_balita\"]','pinggang',NULL,'diterima',16,0,NULL,NULL,NULL,'2026-12-27 23:06:29','2026-12-27 23:06:29'),
(2,'JMP-DEMO2','cek_rentan',6,17,2,'Keluarga Ibu Nurhayati','081300000005',1,-5.1340000,119.5279700,'Jl. Kotipa XVI No. 9',3,'[\"lansia\",\"disabilitas\"]','pinggang',NULL,'menuju_lokasi',15,1,8,NULL,NULL,'2026-12-27 22:51:29','2026-12-27 22:51:29'),
(3,'JMP-DEMO3','warga',NULL,16,3,'Andi (tetangga)','081311110003',1,-5.1327500,119.5278800,'Jl. Kotipa XIII dekat warung biru',2,'[\"ibu_hamil\"]','lutut',NULL,'diterima',8,0,NULL,NULL,NULL,'2026-12-27 23:16:29','2026-12-27 23:16:29'),
(4,'JMP-S0001','warga',NULL,13,NULL,'Warga 1 (simulasi)','081322220000',0,NULL,NULL,'Alamat simulasi 1',6,'[\"lansia\"]','dada',NULL,'berhasil_dievakuasi',17,1,7,1,'2026-12-27 19:11:29','2026-12-27 18:26:29','2026-12-27 19:11:29'),
(5,'JMP-S0002','warga',NULL,17,NULL,'Warga 2 (simulasi)','081322220001',0,NULL,NULL,'Alamat simulasi 2',5,'[]','pinggang',NULL,'berhasil_dievakuasi',8,1,7,2,'2026-12-27 19:41:29','2026-12-27 18:56:29','2026-12-27 19:41:29'),
(6,'JMP-S0003','warga',NULL,15,NULL,'Warga 3 (simulasi)','081322220002',0,NULL,NULL,'Alamat simulasi 3',4,'[\"lansia\"]','pinggang',NULL,'berhasil_dievakuasi',10,1,7,3,'2026-12-27 20:11:29','2026-12-27 19:26:29','2026-12-27 20:11:29'),
(7,'JMP-S0004','warga',NULL,16,NULL,'Warga 4 (simulasi)','081322220003',0,NULL,NULL,'Alamat simulasi 4',7,'[]','dada',NULL,'berhasil_dievakuasi',15,1,7,1,'2026-12-27 20:41:29','2026-12-27 19:56:29','2026-12-27 20:41:29'),
(8,'JMP-S0005','warga',NULL,14,NULL,'Warga 5 (simulasi)','081322220004',0,NULL,NULL,'Alamat simulasi 5',3,'[\"lansia\"]','pinggang',NULL,'berhasil_dievakuasi',9,1,7,2,'2026-12-27 21:11:29','2026-12-27 20:26:29','2026-12-27 21:11:29'),
(9,'JMP-S0006','warga',NULL,18,NULL,'Warga 6 (simulasi)','081322220005',0,NULL,NULL,'Alamat simulasi 6',5,'[]','pinggang',NULL,'berhasil_dievakuasi',8,1,7,3,'2026-12-27 21:41:29','2026-12-27 20:56:29','2026-12-27 21:41:29'),
(10,'JMP-S0007','warga',NULL,13,NULL,'Warga 7 (simulasi)','081322220006',0,NULL,NULL,'Alamat simulasi 7',4,'[\"lansia\"]','dada',NULL,'berhasil_dievakuasi',15,1,7,4,'2026-12-27 22:11:29','2026-12-27 21:26:29','2026-12-27 22:11:29'),
(11,'JMP-S0008','warga',NULL,17,NULL,'Warga 8 (simulasi)','081322220007',0,NULL,NULL,'Alamat simulasi 8',4,'[]','pinggang',NULL,'berhasil_dievakuasi',7,1,7,1,'2026-12-27 22:41:29','2026-12-27 21:56:29','2026-12-27 22:41:29');
/*!40000 ALTER TABLE `permintaan_jemput` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) unsigned NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `posko`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `posko` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(10) NOT NULL,
  `nama` varchar(150) NOT NULL,
  `rw_id` bigint(20) unsigned DEFAULT NULL,
  `alamat` varchar(255) DEFAULT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `kapasitas` int(10) unsigned NOT NULL,
  `terisi` int(10) unsigned NOT NULL DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'buka',
  `pengelola_id` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `posko_kode_unique` (`kode`),
  KEY `posko_rw_id_foreign` (`rw_id`),
  KEY `posko_pengelola_id_foreign` (`pengelola_id`),
  CONSTRAINT `posko_pengelola_id_foreign` FOREIGN KEY (`pengelola_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `posko_rw_id_foreign` FOREIGN KEY (`rw_id`) REFERENCES `rws` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `posko` WRITE;
/*!40000 ALTER TABLE `posko` DISABLE KEYS */;
INSERT INTO `posko` VALUES
(1,'K1','Kantor Kelurahan Katimbang',4,'RW 04, Kel. Katimbang',NULL,NULL,120,62,'buka',9,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,'K2','Masjid Nurul Ikhlas',6,'RW 06, Kel. Katimbang',-5.1324200,119.5254100,100,92,'hampir-penuh',10,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,'K3','SDN Paccerakkang',NULL,NULL,NULL,NULL,150,48,'buka',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,'K4','Masjid Ar Rahman',NULL,NULL,-5.1287300,119.5234300,80,26,'buka',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,'K5','Masjid Ar Ra\'mun',7,'RT 05 RW 04, Kel. Paccerakkang',NULL,NULL,80,18,'buka',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `posko` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `riwayat_status_jemput`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `riwayat_status_jemput` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `permintaan_jemput_id` bigint(20) unsigned NOT NULL,
  `status` varchar(30) NOT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `riwayat_status_jemput_permintaan_jemput_id_foreign` (`permintaan_jemput_id`),
  KEY `riwayat_status_jemput_user_id_foreign` (`user_id`),
  CONSTRAINT `riwayat_status_jemput_permintaan_jemput_id_foreign` FOREIGN KEY (`permintaan_jemput_id`) REFERENCES `permintaan_jemput` (`id`) ON DELETE CASCADE,
  CONSTRAINT `riwayat_status_jemput_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `riwayat_status_jemput` WRITE;
/*!40000 ALTER TABLE `riwayat_status_jemput` DISABLE KEYS */;
INSERT INTO `riwayat_status_jemput` VALUES
(1,1,'diterima',NULL,NULL,'2026-12-27 23:06:29','2026-12-27 23:06:29'),
(2,2,'diterima','Dibuat dari pengecekan warga rentan oleh RT',6,'2026-12-27 22:51:29','2026-12-27 22:51:29'),
(3,2,'menuju_lokasi','Tim berangkat dengan perahu karet',8,'2026-12-27 22:59:29','2026-12-27 22:59:29'),
(4,3,'diterima',NULL,NULL,'2026-12-27 23:16:29','2026-12-27 23:16:29'),
(5,4,'diterima',NULL,NULL,'2026-12-27 18:26:29','2026-12-27 18:26:29'),
(6,4,'menuju_lokasi',NULL,7,'2026-12-27 18:36:29','2026-12-27 18:36:29'),
(7,4,'berhasil_dievakuasi','Dibawa ke Kantor Kelurahan Katimbang',7,'2026-12-27 19:11:29','2026-12-27 19:11:29'),
(8,5,'diterima',NULL,NULL,'2026-12-27 18:56:29','2026-12-27 18:56:29'),
(9,5,'menuju_lokasi',NULL,7,'2026-12-27 19:06:29','2026-12-27 19:06:29'),
(10,5,'berhasil_dievakuasi','Dibawa ke Masjid Nurul Ikhlas',7,'2026-12-27 19:41:29','2026-12-27 19:41:29'),
(11,6,'diterima',NULL,NULL,'2026-12-27 19:26:29','2026-12-27 19:26:29'),
(12,6,'menuju_lokasi',NULL,7,'2026-12-27 19:36:29','2026-12-27 19:36:29'),
(13,6,'berhasil_dievakuasi','Dibawa ke SDN Paccerakkang',7,'2026-12-27 20:11:29','2026-12-27 20:11:29'),
(14,7,'diterima',NULL,NULL,'2026-12-27 19:56:29','2026-12-27 19:56:29'),
(15,7,'menuju_lokasi',NULL,7,'2026-12-27 20:06:29','2026-12-27 20:06:29'),
(16,7,'berhasil_dievakuasi','Dibawa ke Kantor Kelurahan Katimbang',7,'2026-12-27 20:41:29','2026-12-27 20:41:29'),
(17,8,'diterima',NULL,NULL,'2026-12-27 20:26:29','2026-12-27 20:26:29'),
(18,8,'menuju_lokasi',NULL,7,'2026-12-27 20:36:29','2026-12-27 20:36:29'),
(19,8,'berhasil_dievakuasi','Dibawa ke Masjid Nurul Ikhlas',7,'2026-12-27 21:11:29','2026-12-27 21:11:29'),
(20,9,'diterima',NULL,NULL,'2026-12-27 20:56:29','2026-12-27 20:56:29'),
(21,9,'menuju_lokasi',NULL,7,'2026-12-27 21:06:29','2026-12-27 21:06:29'),
(22,9,'berhasil_dievakuasi','Dibawa ke SDN Paccerakkang',7,'2026-12-27 21:41:29','2026-12-27 21:41:29'),
(23,10,'diterima',NULL,NULL,'2026-12-27 21:26:29','2026-12-27 21:26:29'),
(24,10,'menuju_lokasi',NULL,7,'2026-12-27 21:36:29','2026-12-27 21:36:29'),
(25,10,'berhasil_dievakuasi','Dibawa ke Masjid Ar Rahman',7,'2026-12-27 22:11:29','2026-12-27 22:11:29'),
(26,11,'diterima',NULL,NULL,'2026-12-27 21:56:29','2026-12-27 21:56:29'),
(27,11,'menuju_lokasi',NULL,7,'2026-12-27 22:06:29','2026-12-27 22:06:29'),
(28,11,'berhasil_dievakuasi','Dibawa ke Kantor Kelurahan Katimbang',7,'2026-12-27 22:41:29','2026-12-27 22:41:29');
/*!40000 ALTER TABLE `riwayat_status_jemput` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `rts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rts` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rw_id` bigint(20) unsigned NOT NULL,
  `nama` varchar(20) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rts_rw_id_nama_unique` (`rw_id`,`nama`),
  CONSTRAINT `rts_rw_id_foreign` FOREIGN KEY (`rw_id`) REFERENCES `rws` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `rts` WRITE;
/*!40000 ALTER TABLE `rts` DISABLE KEYS */;
INSERT INTO `rts` VALUES
(1,1,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(2,1,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(3,1,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(4,2,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(5,2,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(6,2,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(7,3,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(8,3,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(9,3,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(10,4,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(11,4,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(12,4,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(13,5,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(14,5,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(15,5,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(16,6,'RT 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(17,6,'RT 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(18,6,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(19,7,'RT 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(20,7,'RT 04','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(21,7,'RT 05','2026-12-27 23:26:29','2026-12-27 23:26:29');
/*!40000 ALTER TABLE `rts` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `rws`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rws` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(20) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rws_nama_unique` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `rws` WRITE;
/*!40000 ALTER TABLE `rws` DISABLE KEYS */;
INSERT INTO `rws` VALUES
(1,'RW 01','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(2,'RW 02','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(3,'RW 03','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(4,'RW 04','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(5,'RW 05','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(6,'RW 06','2026-12-27 23:26:29','2026-12-27 23:26:29'),
(7,'RW 04 Paccerakkang','2026-12-27 23:26:29','2026-12-27 23:26:29');
/*!40000 ALTER TABLE `rws` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) unsigned DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `role` varchar(30) NOT NULL DEFAULT 'ketua_rt',
  `no_hp` varchar(20) DEFAULT NULL,
  `rw_id` bigint(20) unsigned DEFAULT NULL,
  `rt_id` bigint(20) unsigned DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_rw_id_foreign` (`rw_id`),
  KEY `users_rt_id_foreign` (`rt_id`),
  KEY `users_role_index` (`role`),
  CONSTRAINT `users_rt_id_foreign` FOREIGN KEY (`rt_id`) REFERENCES `rts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `users_rw_id_foreign` FOREIGN KEY (`rw_id`) REFERENCES `rws` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES
(1,'Admin Kelurahan Katimbang','admin@siagagenang.test','admin_kelurahan',NULL,NULL,NULL,NULL,'$2y$12$VKFtDlQd4KytLHgkgX6F8e1wR.0AUB7wqVrZtHiJAzaJ51myFjgGS',NULL,'2026-12-27 23:26:29','2026-12-27 23:26:29'),
(2,'Ketua RT 01 / RW 06','rt01.rw06@siagagenang.test','ketua_rt','081200000601',6,16,NULL,'$2y$12$TPF3b2sr6XBRTg4rfwwehuc9o.ORvu5QgmVhaev.S5zdgVGN3V0HK',NULL,'2026-12-27 23:26:30','2026-12-27 23:26:30'),
(3,'Petugas RW 01','rw01@siagagenang.test','ketua_rw','081200000100',1,NULL,NULL,'$2y$12$IQUpTzOOvMU7glSlPHSoFe6h3DTpPPuAaRRuQgje7QbGsGldi7JY6',NULL,'2026-12-27 23:26:30','2026-12-27 23:26:30'),
(4,'Petugas RW 05','rw05@siagagenang.test','ketua_rw','081200000500',5,NULL,NULL,'$2y$12$wNQHS54HO7dC7qmm7r46ie0PBDO0WaugLxdcyH5g3TrHI60quJ296',NULL,'2026-12-27 23:26:30','2026-12-27 23:26:30'),
(5,'Petugas RW 04 Paccerakkang','rw04.paccerakkang@siagagenang.test','ketua_rw','081200000400',7,NULL,NULL,'$2y$12$oQGRpGpNYoAU69WeT2FNKuFYRVsaHvgBhm4Y7EnhnRg7ksKJQ6YGG',NULL,'2026-12-27 23:26:30','2026-12-27 23:26:30'),
(6,'Petugas RW 06','rw06@siagagenang.test','ketua_rw','081200000600',6,NULL,NULL,'$2y$12$ImT1yW8dIoksC7Ry.uxOMuIT5cxqlxDRwBT8YQXtJhXjphx3y9mzC',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(7,'Relawan Karang Taruna Katimbang','tim@siagagenang.test','tim_evakuasi','081200000900',NULL,NULL,NULL,'$2y$12$z7MykDfc2VKFMj7x7kz/nOu80rUBsfPFG94pU/xYFrDkBGv9nmyty',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(8,'Tim Relawan RW 06','tim2@siagagenang.test','tim_evakuasi','081200000901',6,NULL,NULL,'$2y$12$ZPhG/e/awAJWHZeA5XO2tuQ0spTz9rveyc/oYuOnRH44NtbNYmvfK',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(9,'Pengelola Posko Kantor Kelurahan','posko.kelurahan@siagagenang.test','pengelola_posko',NULL,4,NULL,NULL,'$2y$12$aM32y9ozv0TK/0X8rfqj2.xQyna.3h7z5ivc5FwTgZEq9rpxFY88y',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31'),
(10,'Pengelola Posko Masjid Nurul Ikhlas','posko.nurulikhlas@siagagenang.test','pengelola_posko',NULL,6,NULL,NULL,'$2y$12$UIRZbxUOZoURxvv3LnOvDO4s05yV2qdnAyFsPROWoMZjPmrFUoyPi',NULL,'2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `warga_rentan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `warga_rentan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `rt_id` bigint(20) unsigned NOT NULL,
  `area_id` bigint(20) unsigned DEFAULT NULL,
  `nama_kk` varchar(100) NOT NULL,
  `alamat` varchar(255) NOT NULL,
  `lat` decimal(10,7) DEFAULT NULL,
  `lng` decimal(10,7) DEFAULT NULL,
  `kategori` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`kategori`)),
  `jumlah_orang` smallint(5) unsigned NOT NULL DEFAULT 1,
  `no_hp` varchar(20) DEFAULT NULL,
  `status_cek` varchar(20) NOT NULL DEFAULT 'belum',
  `dicek_at` timestamp NULL DEFAULT NULL,
  `dicek_oleh` bigint(20) unsigned DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `warga_rentan_rt_id_foreign` (`rt_id`),
  KEY `warga_rentan_dicek_oleh_foreign` (`dicek_oleh`),
  KEY `warga_rentan_area_id_foreign` (`area_id`),
  CONSTRAINT `warga_rentan_area_id_foreign` FOREIGN KEY (`area_id`) REFERENCES `area_genang` (`id`) ON DELETE SET NULL,
  CONSTRAINT `warga_rentan_dicek_oleh_foreign` FOREIGN KEY (`dicek_oleh`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `warga_rentan_rt_id_foreign` FOREIGN KEY (`rt_id`) REFERENCES `rts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `warga_rentan` WRITE;
/*!40000 ALTER TABLE `warga_rentan` DISABLE KEYS */;
INSERT INTO `warga_rentan` VALUES
(1,16,1,'Keluarga Bapak Rahman','Jl. Kotipa XIV No. 3',-5.1341000,119.5275700,'[\"lansia\"]',3,'081300000000','belum',NULL,NULL,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(2,16,1,'Keluarga Ibu Hasnah','Jl. Kotipa XIV No. 7',-5.1336000,119.5278100,'[\"bayi_balita\",\"ibu_hamil\"]',4,'081300000001','belum',NULL,NULL,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(3,16,3,'Keluarga Bapak Sulaiman','Jl. Kotipa XIII No. 12',-5.1328000,119.5278500,'[\"disabilitas\"]',2,'081300000002','sudah_mengungsi','2026-12-27 22:56:29',6,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(4,16,4,'Keluarga Ibu Ramlah','Jl. Kotipa XV No. 21',-5.1329000,119.5281400,'[\"lansia\",\"sakit\"]',2,'081300000003','belum',NULL,NULL,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(5,16,5,'Keluarga Bapak Amir','Jl. Kotipa XII No. 5',-5.1335000,119.5275100,'[\"bayi_balita\"]',5,'081300000004','aman','2026-12-27 22:56:29',6,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(6,17,2,'Keluarga Ibu Nurhayati','Jl. Kotipa XVI No. 9',-5.1340000,119.5279700,'[\"lansia\",\"disabilitas\"]',3,'081300000005','butuh_jemput','2026-12-27 22:56:29',6,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(7,15,NULL,'Keluarga Bapak Hamzah','Jl. Simulasi No. 14',-5.1471000,119.5191000,'[\"ibu_hamil\"]',3,'081300000006','sudah_mengungsi','2026-12-27 22:56:29',4,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31'),
(8,11,NULL,'Keluarga Ibu Salmah','Jl. Simulasi No. 2',-5.1431000,119.5186000,'[\"lansia\"]',2,'081300000007','belum',NULL,NULL,'Data simulasi','2026-12-27 23:26:31','2026-12-27 23:26:31');
/*!40000 ALTER TABLE `warga_rentan` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

