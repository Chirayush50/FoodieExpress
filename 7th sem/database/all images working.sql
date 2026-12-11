
SELECT
    food_id,
    food_name,
    image_url
FROM foods
WHERE food_name IN (
    'Veg Burger',
    'Cheese Pizza',
    'Veg Biryani'
);
