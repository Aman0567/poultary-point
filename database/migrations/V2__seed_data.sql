-- Seed Users
-- admin@poultarypoint.com / password: admin123
INSERT INTO users (id, email, password_hash, first_name, last_name, role)
VALUES (
    'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    'admin@poultarypoint.com',
    '$2a$10$8.K9.p1Ff.eAhyg2/uK2t.qZ8v/q1/qXk5c2/QcUXyJXeX4Z.U.XG',
    'Poultary',
    'Admin',
    'ADMIN'
) ON CONFLICT (email) DO NOTHING;

-- customer@poultarypoint.com / password: user123
INSERT INTO users (id, email, password_hash, first_name, last_name, role)
VALUES (
    'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
    'customer@poultarypoint.com',
    '$2a$10$d6hQn5wQp2h9LhG1e4yG0eO7G7h7XyXk5c2/QcUXyJXeX4Z.U.XG',
    'Jane',
    'Doe',
    'CUSTOMER'
) ON CONFLICT (email) DO NOTHING;

-- Seed Products
INSERT INTO products (id, name, description, price, stock_quantity, image_url, category, is_available)
VALUES 
(
    'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    'Premium Chicken Breast',
    'Fresh, boneless, and skinless chicken breasts. High in protein and low in fat, perfect for healthy meals.',
    12.99,
    150,
    'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400',
    'Fresh Cuts',
    TRUE
),
(
    'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
    'Organic Chicken Thighs',
    'Juicy, bone-in chicken thighs with skin. Packed with flavor and perfect for roasting or grilling.',
    9.49,
    120,
    'https://images.unsplash.com/photo-1587593817642-59996151042a?auto=format&fit=crop&q=80&w=400',
    'Fresh Cuts',
    TRUE
),
(
    'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
    'Spicy Tandoori Wings',
    'Wings marinated in a blend of yogurt and aromatic tandoori spices. Ready to grill or bake.',
    14.99,
    80,
    'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=400',
    'Marinated',
    TRUE
),
(
    'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
    'Garlic Herb Chicken Drumsticks',
    'Tender chicken drumsticks infused with garlic, rosemary, and olive oil marinade.',
    10.99,
    95,
    'https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=400',
    'Marinated',
    TRUE
),
(
    'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
    'Crispy Chicken Nuggets',
    'Bite-sized chicken breast pieces coated in crispy golden breadcrumbs. Kids favorite!',
    8.99,
    200,
    'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=400',
    'Ready to Cook',
    TRUE
),
(
    'b8c9d0e1-f2a3-4b5c-6d7e-8f9a0b1c2d3e',
    'Gourmet Chicken Burgers',
    'Juicy ground chicken patties seasoned with fresh herbs and spices. Pack of 4.',
    11.49,
    60,
    'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=400',
    'Ready to Cook',
    TRUE
)
ON CONFLICT (name) DO NOTHING;
