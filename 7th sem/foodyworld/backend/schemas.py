
from pydantic import BaseModel, Field
from typing import List


class OrderItemRequest(BaseModel):
    food_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=100)
    customer_phone: str = Field(pattern=r"^[0-9]{10}$")
    delivery_address: str = Field(min_length=5, max_length=500)
    items: List[OrderItemRequest] = Field(min_length=1)


class OrderResponse(BaseModel):
    message: str
    order_id: int
    total_amount: float
    order_status: str


from typing import Literal

class OrderStatusUpdate(BaseModel):
    order_status: Literal[
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled"
    ]


# =====================================
# STEP 12.5: USER AUTHENTICATION SCHEMAS
# =====================================

class UserRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)

    email: str = Field(
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        max_length=150
    )

    password: str = Field(
        min_length=8,
        max_length=128
    )

    phone: str | None = Field(
        default=None,
        pattern=r"^[0-9]{10}$"
    )

    address: str | None = Field(
        default=None,
        max_length=500
    )


class UserLogin(BaseModel):
    email: str = Field(
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        max_length=150
    )

    password: str = Field(
        min_length=8,
        max_length=128
    )    

# =====================================
# STEP 12.23.1: CUSTOMER PROFILE SCHEMA
# =====================================

class UserProfileUpdate(BaseModel):

    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    phone: str | None = Field(
        default=None,
        pattern=r"^[0-9]{10}$"
    )

    address: str | None = Field(
        default=None,
        max_length=500
    )    



# =====================================
# STEP 12.24.1: CHANGE PASSWORD SCHEMA
# =====================================

class UserPasswordUpdate(BaseModel):

    current_password: str = Field(
        min_length=8,
        max_length=128
    )

    new_password: str = Field(
        min_length=8,
        max_length=128
    )




# =====================================
# STEP 16.1: ADMIN FOOD MANAGEMENT SCHEMA
# =====================================

class FoodCreate(BaseModel):
    restaurant_id: int = Field(gt=0)
    category_id: int | None = Field(default=None, gt=0)
    cuisine: str | None = Field(default=None, max_length=50)

    food_name: str = Field(min_length=2, max_length=150)
    description: str | None = Field(default=None)

    price: float = Field(gt=0, le=99999999.99)

    image_url: str | None = Field(default=None, max_length=500)
    is_available: bool = True


class FoodUpdate(BaseModel):
    restaurant_id: int | None = Field(default=None, gt=0)
    category_id: int | None = Field(default=None, gt=0)
    cuisine: str | None = Field(default=None, max_length=50)

    food_name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = Field(default=None)

    price: float | None = Field(default=None, gt=0, le=99999999.99)

    image_url: str | None = Field(default=None, max_length=500)
    is_available: bool | None = None
