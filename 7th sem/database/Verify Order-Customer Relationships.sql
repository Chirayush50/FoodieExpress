SELECT
    o.order_id,
    o.user_id,
    u.name AS customer_name,
    u.email AS customer_email,
    o.total_amount,
    o.order_status
FROM orders o
JOIN users u
    ON o.user_id = u.user_id
ORDER BY o.order_id DESC
LIMIT 10;