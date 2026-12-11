USE foodieexpress;
-- Customer and Order Details Verification
SELECT
    o.order_id,
    u.name AS customer_name,
    u.phone,
    o.total_amount,
    o.delivery_address,
    o.order_status,
    o.created_at
FROM orders o
JOIN users u
    ON o.user_id = u.user_id
ORDER BY o.order_id DESC;


-- Ordered Food Items Verification
 
SELECT
    oi.order_item_id,
    oi.order_id,
    f.food_name,
    oi.quantity,
    oi.unit_price,
    (oi.quantity * oi.unit_price) AS item_total
FROM order_items oi
JOIN foods f
    ON oi.food_id = f.food_id
ORDER BY oi.order_id DESC;