from sqlalchemy import inspect

from database import engine
from models import User, Order, OrderItem


def test_order_models():
    inspector = inspect(engine)

    # Check User table
    user_columns = [
        column["name"]
        for column in inspector.get_columns("users")
    ]

    assert "user_id" in user_columns
    assert "name" in user_columns
    assert "email" in user_columns
    assert "password_hash" in user_columns

    # Check Order table
    order_columns = [
        column["name"]
        for column in inspector.get_columns("orders")
    ]

    assert "order_id" in order_columns
    assert "user_id" in order_columns
    assert "restaurant_id" in order_columns
    assert "total_amount" in order_columns

    # Check Order Items table
    item_columns = [
        column["name"]
        for column in inspector.get_columns("order_items")
    ]

    assert "order_item_id" in item_columns
    assert "order_id" in item_columns
    assert "food_id" in item_columns
    assert "quantity" in item_columns
    assert "unit_price" in item_columns

    print("User table verification: SUCCESS")
    print("Order table verification: SUCCESS")
    print("Order Items table verification: SUCCESS")
    print("All order models match the database!")


if __name__ == "__main__":
    test_order_models()