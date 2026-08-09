CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_name VARCHAR(100) NOT NULL,
    room_type VARCHAR(50) NOT NULL,
    price_per_night DECIMAL(10,2) NOT NULL,
    capacity INT NOT NULL,
    availability BOOLEAN DEFAULT TRUE,
    description TEXT,
    image VARCHAR(255),
    rating DECIMAL(2,1) DEFAULT 0.0
);

INSERT INTO rooms
(room_name, room_type, price_per_night, capacity, availability, description, image, rating)
VALUES
(
    'Standard Room',
    'Standard',
    180.00,
    2,
    TRUE,
    'Comfortable room with queen bed and city view.',
    'standard-room.jpg',
    4.2
),
(
    'Deluxe Room',
    'Deluxe',
    280.00,
    2,
    TRUE,
    'Spacious deluxe room with balcony.',
    'deluxe-room.jpg',
    4.5
),
(
    'Executive Suite',
    'Suite',
    450.00,
    4,
    TRUE,
    'Luxury suite with separate living area.',
    'executive-suite.jpg',
    4.8
);

-- GUESTS TABLE

CREATE TABLE IF NOT EXISTS guests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_guest_email (email)
);

-- BOOKINGS TABLE

CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    guest_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,

    status ENUM(
        'pending',
        'confirmed',
        'checked_in',
        'checked_out',
        'cancelled'
    ) DEFAULT 'pending',

    special_requests TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (guest_id)
        REFERENCES guests(id)
        ON DELETE CASCADE,

    FOREIGN KEY (room_id)
        REFERENCES rooms(id),

    INDEX idx_booking_guest (guest_id),
    INDEX idx_booking_room (room_id),
    INDEX idx_booking_status (status)
);