CREATE DATABASE IF NOT EXISTS hostel_management;
USE hostel_management;

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    usn VARCHAR(20) NOT NULL UNIQUE,
    student_name VARCHAR(100) NOT NULL,
    branch VARCHAR(50) NOT NULL,
    phone VARCHAR(15),
    email VARCHAR(100)
) ENGINE=InnoDB;

CREATE TABLE rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(20) NOT NULL UNIQUE,
    floor INT NOT NULL,
    capacity INT NOT NULL,
    room_type VARCHAR(30),
    occupied_count INT NOT NULL DEFAULT 0,
    CHECK (capacity > 0),
    CHECK (occupied_count >= 0 AND occupied_count <= capacity)
) ENGINE=InnoDB;

CREATE TABLE allocations (
    allocation_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    room_id INT NOT NULL,
    allocation_date DATE NOT NULL,
    vacate_date DATE NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (room_id) REFERENCES rooms(room_id),
    CHECK (status IN ('ACTIVE', 'VACATED')),
    CHECK (vacate_date IS NULL OR vacate_date >= allocation_date)
) ENGINE=InnoDB;

CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_date DATE NOT NULL,
    payment_status VARCHAR(20) NOT NULL,
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    CHECK (amount > 0),
    CHECK (payment_status IN ('PAID', 'PENDING'))
) ENGINE=InnoDB;

CREATE TABLE complaints (
    complaint_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    complaint_text TEXT NOT NULL,
    complaint_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    CHECK (status IN ('OPEN', 'RESOLVED'))
) ENGINE=InnoDB;

SHOW TABLES;