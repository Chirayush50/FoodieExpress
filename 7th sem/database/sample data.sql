/*USE foodieexpress;

-- Insert a sample restaurant
INSERT INTO restaurants (name, address, phone)
VALUES (
    'FoodieExpress Kitchen',
    'Indore, Madhya Pradesh',
    '9876543210'
);

-- Insert food categories
INSERT INTO categories (category_name)
VALUES
    ('Burgers'),
    ('Pizza'),
    ('Indian');

-- Insert food items
INSERT INTO foods
(restaurant_id, category_id, food_name, description, price, image_url)
VALUES
(1, 1, 'Veg Burger', 'Fresh vegetable burger', 149.00, NULL),
(1, 2, 'Cheese Pizza', 'Pizza topped with cheese', 249.00, NULL),
(1, 3, 'Veg Biryani', 'Traditional vegetable biryani', 199.00, NULL);
*/

USE foodieexpress;

SELECT * FROM restaurants;

SELECT * FROM categories;

SELECT * FROM foods;