-- SELECT USER(), VERSION(), DATABASE();

-- SHOW DATABASES;

-- select count(*) As total_food_items
-- from foods;

-- select count(*) As total_food_items
-- from users
-- where role = 'customers';

-- select count(*) As total_food_items
-- from orders;

-- SELECT SUM(total_amount) AS total_revenue
-- FROM orders;

-- SELECT SUM(total_amount) AS revenue_excluding_cancelled
-- FROM orders
-- WHERE order_status != 'cancelled';
select * from orders;