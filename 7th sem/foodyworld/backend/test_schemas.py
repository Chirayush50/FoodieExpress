
from schemas import OrderCreate

test_order = OrderCreate(
    customer_name="Test Customer",
    customer_phone="9876543210",
    delivery_address="Test Address, Indore",
    items=[
        {"food_id": 1, "quantity": 2},
        {"food_id": 2, "quantity": 1}
    ]
)

print("Order schema validation: SUCCESS")
print(test_order.model_dump())
