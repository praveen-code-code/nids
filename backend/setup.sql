-- Run this in PostgreSQL to create the database
CREATE DATABASE nids_db;
CREATE USER nids_user WITH ENCRYPTED PASSWORD 'nids_password';
GRANT ALL PRIVILEGES ON DATABASE nids_db TO nids_user;

-- Connect to nids_db then run:
-- Tables are auto-created by SQLAlchemy on app startup
-- Just run the Flask app and it will create all tables + seed data
