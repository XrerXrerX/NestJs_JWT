-- Create Schemas
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS "user";
CREATE SCHEMA IF NOT EXISTS game;
CREATE SCHEMA IF NOT EXISTS transaction;

-- Grant permissions
GRANT USAGE ON SCHEMA auth TO your_app_user;
GRANT USAGE ON SCHEMA "user" TO your_app_user;
GRANT USAGE ON SCHEMA game TO your_app_user;
GRANT USAGE ON SCHEMA transaction TO your_app_user;

-- Create enums in public schema (shared)
CREATE TYPE "UserRole" AS ENUM ('PLAYER', 'ADMIN');
CREATE TYPE "GameStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
