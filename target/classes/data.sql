-- Seed data for BIO BOTTLE

-- Default Users (Passwords are BCrypt encrypted hashes of 'admin123' and 'user123')
-- admin123 -> $2a$10$iyOmk3e632d1C/yz/yBX2OOCAgEoIXLjXY.G/S7JzrgCcjxS9yUvm
-- user123  -> $2a$10$Ob31T4BU9Vu8cmVJdtBLoOcjw/QK6hS.jENkT0vREUpwXdiuFWvf2

-- Clean-up before insert in H2 (due to initialization ordering)
DELETE FROM reward_redemptions;
DELETE FROM plant_uploads;
DELETE FROM scans;
DELETE FROM rewards;
DELETE FROM bottles;
DELETE FROM users;

-- Insert Users
INSERT INTO users (id, fullname, email, mobile, password, role, eco_points, created_at) VALUES 
(1, 'Eco Admin', 'admin@biobottle.com', '9876543210', '$2a$10$iyOmk3e632d1C/yz/yBX2OOCAgEoIXLjXY.G/S7JzrgCcjxS9yUvm', 'ADMIN', 1200, CURRENT_TIMESTAMP),
(2, 'Aarav Sharma', 'user@biobottle.com', '9876543211', '$2a$10$Ob31T4BU9Vu8cmVJdtBLoOcjw/QK6hS.jENkT0vREUpwXdiuFWvf2', 'USER', 560, CURRENT_TIMESTAMP),
(3, 'Neha Verma', 'neha@biobottle.com', '9876543212', '$2a$10$Ob31T4BU9Vu8cmVJdtBLoOcjw/QK6hS.jENkT0vREUpwXdiuFWvf2', 'USER', 480, CURRENT_TIMESTAMP),
(4, 'Rohan Mehta', 'rohan@biobottle.com', '9876543213', '$2a$10$Ob31T4BU9Vu8cmVJdtBLoOcjw/QK6hS.jENkT0vREUpwXdiuFWvf2', 'USER', 370, CURRENT_TIMESTAMP),
(5, 'Priya Singh', 'priya@biobottle.com', '9876543214', '$2a$10$Ob31T4BU9Vu8cmVJdtBLoOcjw/QK6hS.jENkT0vREUpwXdiuFWvf2', 'USER', 290, CURRENT_TIMESTAMP);

-- Insert Bottles with Seed QR codes
INSERT INTO bottles (id, qr_code, plant_name, plant_type, description) VALUES 
(1, 'BOTTLE-001', 'Butter Beans', 'Legume / Nutritious', 'Butter Beans (Lima Beans) are a highly nutritious legume known for their creamy texture and rich protein content. They are easy to grow and contribute nitrogen to the soil, making them an excellent eco-friendly crop.'),
(2, 'BOTTLE-002', 'Tulsi (Holy Basil)', 'Medicinal / Herb', 'Tulsi is a sacred herbal plant in India, highly regarded for its stress-relieving properties, immune system support, and soothing tea infusions.'),
(3, 'BOTTLE-003', 'Aloe Vera', 'Succulent / Skincare', 'Aloe Vera is a succulent plant species known for its thick, fleshy green leaves containing a soothing gel widely used in skincare, cosmetics, and health supplements.'),
(4, 'BOTTLE-004', 'Lavender', 'Aromatic / Flowering', 'Lavender is a highly popular aromatic flowering herb celebrated for its calming aroma, beautiful violet blooms, and essential oil extracts.'),
(5, 'Project_0_5cj0rr7bvh', 'Butter Beans (AR)', 'Legume / AR Enhanced', 'Scan this bottle to load the live Augmented Reality plant. Use your camera to project the interactive 3D model in your physical room.');

-- Insert Rewards
INSERT INTO rewards (id, reward_name, points_required, description, image_url) VALUES 
(1, '₹50 Coupon', 100, 'Get ₹50 discount coupon on our entire eco-friendly product catalog.', '/assets/reward_coupon_50.png'),
(2, '₹100 Coupon', 180, 'Get ₹100 discount coupon on our entire eco-friendly product catalog.', '/assets/reward_coupon_100.png'),
(3, 'Plant A Tree', 300, 'We will plant a real native sapling on your behalf in our designated reserve. Receive a digital certificate!', '/assets/reward_plant_tree.png'),
(4, 'Eco Kit', 500, 'A complete sustainable kit featuring bamboo toothbrush, organic jute bag, and reusable steel straw.', '/assets/reward_eco_kit.png');

-- Insert Initial Scans
INSERT INTO scans (id, user_id, bottle_id, scan_date) VALUES 
(1, 2, 1, DATEADD('DAY', -10, CURRENT_TIMESTAMP)),
(2, 2, 2, DATEADD('DAY', -5, CURRENT_TIMESTAMP)),
(3, 3, 1, DATEADD('DAY', -7, CURRENT_TIMESTAMP)),
(4, 4, 3, DATEADD('DAY', -3, CURRENT_TIMESTAMP));

-- Insert Initial Uploads for verification test
INSERT INTO plant_uploads (id, user_id, bottle_id, image_url, notes, status, uploaded_at) VALUES 
(1, 2, 1, '/uploads/proof_neem.jpg', 'Planted Butter Beans in my backyard. Soil is moist and watered properly!', 'VERIFIED', DATEADD('DAY', -8, CURRENT_TIMESTAMP)),
(2, 2, 2, '/uploads/proof_tulsi.jpg', 'My Tulsi has started sprouting! Watering twice a day.', 'PENDING', DATEADD('DAY', -2, CURRENT_TIMESTAMP)),
(3, 3, 1, '/uploads/proof_neem2.jpg', 'Planted Butter Beans in community park.', 'VERIFIED', DATEADD('DAY', -6, CURRENT_TIMESTAMP));

-- Insert Reward Redemptions
INSERT INTO reward_redemptions (id, user_id, reward_id, redeemed_at) VALUES 
(1, 2, 1, DATEADD('DAY', -4, CURRENT_TIMESTAMP));

-- Sync auto-increment sequences for H2 to prevent primary key collisions
ALTER TABLE users ALTER COLUMN id RESTART WITH 6;
ALTER TABLE bottles ALTER COLUMN id RESTART WITH 6;
ALTER TABLE rewards ALTER COLUMN id RESTART WITH 5;
ALTER TABLE scans ALTER COLUMN id RESTART WITH 5;
ALTER TABLE plant_uploads ALTER COLUMN id RESTART WITH 4;
ALTER TABLE reward_redemptions ALTER COLUMN id RESTART WITH 2;
