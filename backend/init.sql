-- SQL script to create database and users table for dormitory application

CREATE DATABASE IF NOT EXISTS dormitory CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dormitory;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    photo TEXT,
    roomNumber VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
