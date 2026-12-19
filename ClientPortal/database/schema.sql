CREATE DATABASE IF NOT EXISTS client_portal
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE client_portal;

CREATE TABLE IF NOT EXISTS clients (
    client_id INT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NULL,
    password VARCHAR(255) NOT NULL,
    company_name VARCHAR(100) NULL,
    address TEXT NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (client_id),
    UNIQUE KEY uq_clients_email (email)
);

CREATE TABLE IF NOT EXISTS projects (
    project_id INT NOT NULL AUTO_INCREMENT,
    client_id INT NULL,
    project_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    status VARCHAR(50) NULL DEFAULT 'Pending',
    progress INT NULL DEFAULT 0,
    start_date DATE NULL,
    end_date DATE NULL,
    PRIMARY KEY (project_id),
    INDEX idx_projects_client (client_id),
    CONSTRAINT fk_projects_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
);

CREATE TABLE IF NOT EXISTS documents (
    document_id INT NOT NULL AUTO_INCREMENT,
    client_id INT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NULL,
    uploaded_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (document_id),
    INDEX idx_documents_client (client_id),
    CONSTRAINT fk_documents_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
);

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id INT NOT NULL AUTO_INCREMENT,
    client_id INT NULL,
    invoice_number VARCHAR(50) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(30) NULL DEFAULT 'Unpaid',
    invoice_date DATE NULL,
    due_date DATE NULL,
    PRIMARY KEY (invoice_id),
    UNIQUE KEY uq_invoices_number (invoice_number),
    INDEX idx_invoices_client (client_id),
    CONSTRAINT fk_invoices_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
);

CREATE TABLE IF NOT EXISTS support_tickets (
    ticket_id INT NOT NULL AUTO_INCREMENT,
    client_id INT NULL,
    subject VARCHAR(200) NOT NULL,
    category VARCHAR(100) NULL,
    priority VARCHAR(30) NULL,
    description TEXT NULL,
    status VARCHAR(50) NULL DEFAULT 'Pending',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (ticket_id),
    INDEX idx_tickets_client (client_id),
    CONSTRAINT fk_tickets_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
);

CREATE TABLE IF NOT EXISTS messages (
    message_id INT NOT NULL AUTO_INCREMENT,
    client_id INT NULL,
    sender VARCHAR(100) NULL,
    message TEXT NOT NULL,
    sent_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (message_id),
    INDEX idx_messages_client (client_id),
    CONSTRAINT fk_messages_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
);
