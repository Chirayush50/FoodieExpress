USE foodieexpress;

SELECT
    order_id,
    total_amount,
    order_status,
    created_at
FROM orders
ORDER BY order_id DESC;