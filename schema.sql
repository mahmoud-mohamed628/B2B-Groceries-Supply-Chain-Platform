-- =============================================================================
-- DATABASE SCHEMA: B2B GROCERIES SUPPLY CHAIN PLATFORM (MOROCCO)
-- DBMS: MySQL 8.0+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS maghreb_supply_db;
USE maghreb_supply_db;

-- Disable foreign key checks temporarily to drop tables in correct order if re-initializing
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS stocks;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS stores;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. ENTITY: USERS (Utilisateurs)
-- Tracks system users: Hanouts (grocers), Distributors (wholesalers), and Admins
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ENTITY: ROLES (Contrôle d'Accès RBAC)
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(30) NOT NULL UNIQUE -- 'ROLE_HANOUT', 'ROLE_DISTRIBUTOR', 'ROLE_ADMIN'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. INTERSECT: USER_ROLES (Association Utilisateurs-Rôles)
CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id INT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. ENTITY: STORES (Établissements : Hanouts ou Entrepôts/Distributeurs)
-- Stores physical metadata including geo-coordinates (latitude/longitude) for geographic proximity queries in Morocco
CREATE TABLE stores (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('HANOUT', 'DISTRIBUTOR') NOT NULL,
    city VARCHAR(50) NOT NULL,                -- e.g., 'Casablanca', 'Marrakech', 'Rabat'
    neighborhood VARCHAR(100) NOT NULL,        -- e.g., 'Gauthier', 'Gueliz', 'Agdal'
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,         -- GPS coordinates
    longitude DECIMAL(11, 8) NOT NULL,        -- GPS coordinates
    ice_number VARCHAR(15) NULL,               -- Identifiant Commun de l'Entreprise (for official B2B invoicing in Morocco)
    is_verified_by_admin BOOLEAN DEFAULT FALSE, -- Required status for distributors before they can sell
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_stores_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_store_city (city),
    INDEX idx_store_type (type),
    INDEX idx_store_geo (latitude, longitude) -- Compounded index for spatial/distance calculations
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. ENTITY: CATEGORIES (Catégories de Produits FMCG)
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,          -- e.g., 'Produits Laitiers', 'Féculents', 'Eaux et Boissons', 'Entretien'
    slug VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. ENTITY: PRODUCTS (Catalogue Général des Produits FMCG)
-- Central catalog registry of reference consumer goods in the Moroccan retail market
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    brand VARCHAR(100) NOT NULL,                -- e.g., 'Centrale Danone', 'Lesieur', 'Dari', 'Aïcha'
    sku VARCHAR(50) NOT NULL UNIQUE,            -- Stock Keeping Unit stock barcoding
    unit VARCHAR(30) NOT NULL,                  -- Packaging unit, e.g., 'Carton de 12 bouteilles', 'Sac de 5kg', 'Pack de 24'
    image_url VARCHAR(255) NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_product_brand (brand),
    INDEX idx_product_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. RELATION: STOCKS (Niveaux de Stocks des Distributeurs)
-- Dynamic stock ledger mapping product wholesale prices and quantities within distributor warehouses
CREATE TABLE stocks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    distributor_store_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    wholesale_price DECIMAL(10, 2) NOT NULL,   -- Price in Moroccan Dirhams (MAD)
    min_alert_quantity INT NOT NULL DEFAULT 10,  -- Trigger threshold for automatic replenishment notifications
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_store_product (distributor_store_id, product_id),
    CONSTRAINT fk_stocks_store FOREIGN KEY (distributor_store_id) REFERENCES stores(id) ON DELETE CASCADE,
    CONSTRAINT fk_stocks_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_stocks_qty (quantity)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. ENTITY: ORDERS (Commandes de Réapprovisionnement)
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hanout_store_id BIGINT NOT NULL,
    distributor_store_id BIGINT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,      -- Total in MAD
    status ENUM('PENDING', 'APPROVED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED', 'DISPUTED') NOT NULL DEFAULT 'PENDING',
    payment_status ENUM('UNPAID', 'PAID_ON_DELIVERY', 'CREDIT_30_DAYS', 'PAID_ONLINE') NOT NULL DEFAULT 'UNPAID',
    delivery_notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_hanout FOREIGN KEY (hanout_store_id) REFERENCES stores(id) ON DELETE RESTRICT,
    CONSTRAINT fk_orders_distributor FOREIGN KEY (distributor_store_id) REFERENCES stores(id) ON DELETE RESTRICT,
    INDEX idx_order_status (status),
    INDEX idx_order_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. DETAIL: ORDER_ITEMS (Lignes de Commandes détaillées)
-- Prevents data drift by freezing unit prices at exact timeline of order agreement
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    price_at_order DECIMAL(10, 2) NOT NULL,     -- Pricing snapshot frozen in time (to handle future price volatility)
    CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================================================
-- BASE SEED DATA INSERTS (For testing the Database Integrity)
-- =============================================================================

-- Seed default user roles
INSERT INTO roles (id, name) VALUES 
(1, 'ROLE_HANOUT'),
(2, 'ROLE_DISTRIBUTOR'),
(3, 'ROLE_ADMIN');

-- Seed product categories
INSERT INTO categories (id, name, slug, description) VALUES
(1, 'Eaux et Boissons', 'boissons', 'Bouteilles d''eau gazeuses, jus, sodas de grande consommation.'),
(2, 'Produits Laitiers', 'produits-laitiers', 'Laits, beurres, yaourts et fromages locaux.'),
(3, 'Épicerie Sèche', 'epicerie-seche', 'Huiles, pâtes, riz, couscous et conserves.'),
(4, 'Hygiène et Entretien', 'hygiene-entretien', 'Détergents, savons et accessoires d''entretien ménager.');
