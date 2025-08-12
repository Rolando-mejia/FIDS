-- Script para limpiar completamente la base de datos FIDS
-- Ejecutar este script en MySQL para eliminar todas las tablas y empezar desde cero

USE fids;

-- Desactivar las verificaciones de claves foráneas temporalmente
SET FOREIGN_KEY_CHECKS = 0;

-- Eliminar todas las tablas si existen
DROP TABLE IF EXISTS `users_roles_roles`;
DROP TABLE IF EXISTS `roles_permissions_permissions`;
DROP TABLE IF EXISTS `job_logs`;
DROP TABLE IF EXISTS `integration_sources`;
DROP TABLE IF EXISTS `translation_cache`;
DROP TABLE IF EXISTS `messages`;
DROP TABLE IF EXISTS `flights`;
DROP TABLE IF EXISTS `screens`;
DROP TABLE IF EXISTS `screen_profiles`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `airlines`;
DROP TABLE IF EXISTS `airports`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `permissions`;
DROP TABLE IF EXISTS `migrations`;
DROP TABLE IF EXISTS `typeorm_metadata`;

-- Reactivar las verificaciones de claves foráneas
SET FOREIGN_KEY_CHECKS = 1;

-- Verificar que no queden tablas
SHOW TABLES;
