
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError

import os
import jwt
import secrets
import uuid

from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from pathlib import Path

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import func

from pwdlib import PasswordHash

from database import get_db

from models import (
    Food,
    Restaurant,
    Category,
    User,
    Order,
    OrderItem
)

from schemas import (
    OrderCreate,
    OrderResponse,
    OrderStatusUpdate,
    UserRegister,
    UserLogin,
    UserProfileUpdate,
    UserPasswordUpdate,
    FoodCreate,
    FoodUpdate
)


app = FastAPI(title="FoodieExpress API")


# =====================================
# STEP 12.9: JWT CONFIGURATION
# =====================================

load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")

if not JWT_SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from .env")

JWT_ALGORITHM = "HS256"
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = 60


# =====================================
# STEP 12.13: JWT TOKEN VERIFICATION
# =====================================

security = HTTPBearer()

# Optional authentication for guest checkout
optional_security = HTTPBearer(auto_error=False)


# =====================================
# REQUIRED CURRENT USER
# =====================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    credentials_exception = HTTPException(
        status_code=401,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:

        token = credentials.credentials

        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (InvalidTokenError, ValueError, TypeError):
        raise credentials_exception

    user = (
        db.query(User)
        .filter(User.user_id == user_id)
        .first()
    )

    if user is None:
        raise credentials_exception

    return user


# =====================================
# STEP 13.2: ADMIN AUTHENTICATION
# =====================================

def get_current_admin(
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "admin":

        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    return current_user



# =====================================
# STEP 16.3: ADMIN FOOD MANAGEMENT APIs
# =====================================

@app.post("/api/admin/foods")
def create_food(
    food_data: FoodCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    # Check whether the restaurant exists
    restaurant = db.query(Restaurant).filter(
        Restaurant.restaurant_id == food_data.restaurant_id
    ).first()

    if not restaurant or not restaurant.is_active:
        raise HTTPException(
            status_code=404,
            detail="Active restaurant not found."
        )

    # Check whether the category exists
    if food_data.category_id is not None:
        category = db.query(Category).filter(
            Category.category_id == food_data.category_id
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found."
            )

    new_food = Food(
        restaurant_id=food_data.restaurant_id,
        category_id=food_data.category_id,
        cuisine=food_data.cuisine,
        food_name=food_data.food_name,
        description=food_data.description,
        price=food_data.price,
        image_url=food_data.image_url,
        is_available=food_data.is_available
    )

    db.add(new_food)
    db.commit()
    db.refresh(new_food)

    return {
        "message": "Food added successfully!",
        "food_id": new_food.food_id,
        "food_name": new_food.food_name
    }


@app.put("/api/admin/foods/{food_id}")
def update_food(
    food_id: int,
    food_data: FoodUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    food = db.query(Food).filter(
        Food.food_id == food_id
    ).first()

    if not food:
        raise HTTPException(
            status_code=404,
            detail="Food item not found."
        )

    update_data = food_data.model_dump(exclude_unset=True)

    # Validate restaurant if it is being changed
    if "restaurant_id" in update_data:
        restaurant = db.query(Restaurant).filter(
            Restaurant.restaurant_id == update_data["restaurant_id"]
        ).first()

        if not restaurant or not restaurant.is_active:
            raise HTTPException(
                status_code=404,
                detail="Active restaurant not found."
            )

    # Validate category if it is being changed
    if "category_id" in update_data:
        category_id = update_data["category_id"]

        if category_id is not None:
            category = db.query(Category).filter(
                Category.category_id == category_id
            ).first()

            if not category:
                raise HTTPException(
                    status_code=404,
                    detail="Category not found."
                )

    for field, value in update_data.items():
        setattr(food, field, value)

    db.commit()
    db.refresh(food)

    return {
        "message": "Food updated successfully!",
        "food_id": food.food_id,
        "food_name": food.food_name
    }


@app.delete("/api/admin/foods/{food_id}")
def deactivate_food(
    food_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    food = db.query(Food).filter(
        Food.food_id == food_id
    ).first()

    if not food:
        raise HTTPException(
            status_code=404,
            detail="Food item not found."
        )

    # Soft delete: preserve food records linked to previous orders
    food.is_available = False

    db.commit()

    return {
        "message": "Food item deactivated successfully!",
        "food_id": food.food_id
    }



# =====================================
# STEP 12.22.1: OPTIONAL CURRENT USER
# =====================================

def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(optional_security),
    db: Session = Depends(get_db)
):

    # Allow guest customers
    if credentials is None:
        return None

    try:

        token = credentials.credentials

        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token."
            )

        user_id = int(user_id)

    except (InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired authentication token."
        )

    user = (
        db.query(User)
        .filter(User.user_id == user_id)
        .first()
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User account not found."
        )

    return user


# =====================================
# STEP 12.13: CURRENT USER PROFILE API
# =====================================

@app.get("/api/me")
def get_my_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "message": "Authentication successful!",
        "user_id": current_user.user_id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }


# =====================================
# STEP 13.3: ADMIN DASHBOARD STATISTICS
# =====================================

@app.get("/api/admin/dashboard")
def get_admin_dashboard(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):

    try:

        # Total registered customers
        total_customers = db.query(User).filter(
            User.role == "customer"
        ).count()

        # Total food items
        total_foods = db.query(Food).count()

        # Total orders
        total_orders = db.query(Order).count()

        # Total restaurants
        total_restaurants = db.query(Restaurant).count()

        # Total revenue
        total_revenue = db.query(
            func.coalesce(func.sum(Order.total_amount), 0)
        ).scalar()

        return {
            "total_customers": total_customers,
            "total_foods": total_foods,
            "total_orders": total_orders,
            "total_restaurants": total_restaurants,
            "total_revenue": float(total_revenue)
        }

    except SQLAlchemyError:

        raise HTTPException(
            status_code=500,
            detail="Unable to load admin dashboard statistics."
        )


# =====================================
# STEP 12.23.2: GET CUSTOMER PROFILE
# =====================================

@app.get("/api/profile")
def get_customer_profile(
    current_user: User = Depends(get_current_user)
):

    return {
        "message": "Customer profile retrieved successfully!",
        "user": {
            "user_id": current_user.user_id,
            "name": current_user.name,
            "email": current_user.email,
            "phone": current_user.phone,
            "address": current_user.address,
            "role": current_user.role
        }
    }


# =====================================
# STEP 12.23.3: UPDATE CUSTOMER PROFILE
# =====================================

@app.put("/api/profile")
def update_customer_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:

        update_data = profile_data.model_dump(
            exclude_unset=True
        )

        if not update_data:
            raise HTTPException(
                status_code=400,
                detail="Please provide at least one field to update."
            )

        for field, value in update_data.items():
            setattr(current_user, field, value)

        db.commit()
        db.refresh(current_user)

        return {
            "message": "Customer profile updated successfully!",
            "user": {
                "user_id": current_user.user_id,
                "name": current_user.name,
                "email": current_user.email,
                "phone": current_user.phone,
                "address": current_user.address,
                "role": current_user.role
            }
        }

    except HTTPException:
        db.rollback()
        raise

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error while updating profile."
        )


# =====================================
# STEP 12.24.3: CHANGE CUSTOMER PASSWORD
# =====================================

@app.put("/api/change-password")
def change_customer_password(
    password_data: UserPasswordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    try:

        if not password_hash.verify(
            password_data.current_password,
            current_user.password_hash
        ):
            raise HTTPException(
                status_code=400,
                detail="Current password is incorrect."
            )

        if password_data.current_password == password_data.new_password:
            raise HTTPException(
                status_code=400,
                detail="New password must be different from the current password."
            )

        new_hashed_password = password_hash.hash(
            password_data.new_password
        )

        current_user.password_hash = new_hashed_password

        db.commit()

        return {
            "message": "Password changed successfully!"
        }

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error while changing password."
        )


# =====================================
# FOOD IMAGE UPLOAD CONFIGURATION
# =====================================

UPLOAD_DIR = Path("uploads/foods")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory="uploads"),
    name="uploads"
)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024


# =====================================
# FOOD IMAGE UPLOAD API
# =====================================

@app.post("/api/upload-food-image")
async def upload_food_image(
    file: UploadFile = File(...),
    current_admin: User = Depends(get_current_admin)
):

    try:

        if file.content_type not in ALLOWED_IMAGE_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, PNG and WEBP images are allowed."
            )

        image_data = await file.read()

        if not image_data:
            raise HTTPException(
                status_code=400,
                detail="Please select an image."
            )

        if len(image_data) > MAX_IMAGE_SIZE:
            raise HTTPException(
                status_code=400,
                detail="Image size must not exceed 5 MB."
            )

        extension = ALLOWED_IMAGE_TYPES[file.content_type]
        filename = f"{uuid.uuid4().hex}{extension}"

        file_path = UPLOAD_DIR / filename
        file_path.write_bytes(image_data)

        return {
            "message": "Food image uploaded successfully!",
            "filename": filename,
            "image_url": f"/uploads/foods/{filename}"
        }

    except OSError:

        raise HTTPException(
            status_code=500,
            detail="Unable to save uploaded image."
        )

    finally:
        await file.close()


# =====================================
# PASSWORD HASHER
# =====================================

password_hash = PasswordHash.recommended()


# =====================================
# CORS CONFIGURATION
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# HOME API
# =====================================

@app.get("/")
def home():

    return {
        "message": "Welcome to FoodieExpress!",
        "status": "API is running"
    }


# =====================================
# STEP 12.6: USER REGISTRATION API
# =====================================

@app.post("/api/register")
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):

    try:

        existing_user = (
            db.query(User)
            .filter(
                func.lower(User.email) == user_data.email.strip().lower()
            )
            .first()
        )

        if existing_user:

            raise HTTPException(
                status_code=409,
                detail="Email is already registered."
            )

        hashed_password = password_hash.hash(
            user_data.password
        )

        new_user = User(
            name=user_data.name.strip(),
            email=user_data.email.strip().lower(),
            password_hash=hashed_password,
            phone=user_data.phone,
            address=user_data.address,
            role="customer"
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {
            "message": "Registration successful!",
            "user": {
                "user_id": new_user.user_id,
                "name": new_user.name,
                "email": new_user.email,
                "phone": new_user.phone,
                "address": new_user.address,
                "role": new_user.role
            }
        }

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error during registration."
        )


# =====================================
# STEP 12.10: JWT TOKEN GENERATION
# =====================================

def create_access_token(user_id: int):

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    )

    token_data = {
        "sub": str(user_id),
        "exp": expire
    }

    return jwt.encode(
        token_data,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


# =====================================
# STEP 12.10: USER LOGIN API
# =====================================

@app.post("/api/login")
def login_user(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):

    try:

        user = (
            db.query(User)
            .filter(
                func.lower(User.email) == login_data.email.strip().lower()
            )
            .first()
        )

        if not user or not password_hash.verify(
            login_data.password,
            user.password_hash
        ):

            raise HTTPException(
                status_code=401,
                detail="Invalid email or password."
            )

        access_token = create_access_token(user.user_id)

        return {
            "message": "Login successful!",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "user_id": user.user_id,
                "name": user.name,
                "email": user.email,
                "phone": user.phone,
                "address": user.address,
                "role": user.role
            }
        }

    except HTTPException:
        raise

    except SQLAlchemyError:

        raise HTTPException(
            status_code=500,
            detail="Database error during login."
        )


# =====================================
# GET ALL FOODS
# =====================================

@app.get("/api/foods")
def get_foods(
    db: Session = Depends(get_db)
):

    foods = db.query(Food).all()

    return [
        {
            "food_id": food.food_id,
            "food_name": food.food_name,
            "description": food.description,
            "price": float(food.price),
            "restaurant_id": food.restaurant_id,
            "category_id": food.category_id,
            "cuisine": food.cuisine,
            "image_url": food.image_url,
            "is_available": food.is_available
        }
        for food in foods
    ]


# =====================================
# GET ALL RESTAURANTS
# =====================================

@app.get("/api/restaurants")
def get_restaurants(
    db: Session = Depends(get_db)
):

    restaurants = db.query(Restaurant).all()

    return [
        {
            "restaurant_id": restaurant.restaurant_id,
            "name": restaurant.name,
            "address": restaurant.address,
            "phone": restaurant.phone,
            "is_active": restaurant.is_active
        }
        for restaurant in restaurants
    ]


# =====================================
# GET ALL CATEGORIES
# =====================================

@app.get("/api/categories")
def get_categories(
    db: Session = Depends(get_db)
):

    categories = db.query(Category).all()

    return [
        {
            "category_id": category.category_id,
            "category_name": category.category_name
        }
        for category in categories
    ]


# =====================================
# STEP 12.22.2: PLACE ORDER API
# =====================================

@app.post("/api/orders", response_model=OrderResponse)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_current_user)
):

    try:

        food_ids = [
            item.food_id for item in order_data.items
        ]

        if len(food_ids) != len(set(food_ids)):

            raise HTTPException(
                status_code=400,
                detail="Duplicate food items are not allowed."
            )

        foods = (
            db.query(Food)
            .filter(Food.food_id.in_(food_ids))
            .all()
        )

        food_map = {
            food.food_id: food for food in foods
        }

        if len(food_map) != len(food_ids):

            raise HTTPException(
                status_code=404,
                detail="One or more food items were not found."
            )

        for item in order_data.items:

            food = food_map[item.food_id]

            if not food.is_available:

                raise HTTPException(
                    status_code=400,
                    detail=f"{food.food_name} is unavailable."
                )

        restaurant_ids = {
            food_map[item.food_id].restaurant_id
            for item in order_data.items
        }

        if len(restaurant_ids) != 1:

            raise HTTPException(
                status_code=400,
                detail="Please order from one restaurant at a time."
            )

        restaurant_id = restaurant_ids.pop()

        total = sum(
            float(food_map[item.food_id].price) * item.quantity
            for item in order_data.items
        )

        if current_user:

            customer_user_id = current_user.user_id

        else:

            guest_email = (
                f"guest_{secrets.token_hex(12)}@foodieexpress.local"
            )

            guest_user = User(
                name=order_data.customer_name,
                email=guest_email,
                password_hash=password_hash.hash(
                    secrets.token_urlsafe(32)
                ),
                phone=order_data.customer_phone,
                address=order_data.delivery_address,
                role="customer"
            )

            db.add(guest_user)
            db.flush()

            customer_user_id = guest_user.user_id

        new_order = Order(
            user_id=customer_user_id,
            restaurant_id=restaurant_id,
            total_amount=total,
            delivery_address=order_data.delivery_address,
            order_status="pending"
        )

        db.add(new_order)
        db.flush()

        for item in order_data.items:

            food = food_map[item.food_id]

            order_item = OrderItem(
                order_id=new_order.order_id,
                food_id=food.food_id,
                quantity=item.quantity,
                unit_price=food.price
            )

            db.add(order_item)

        db.commit()
        db.refresh(new_order)

        return OrderResponse(
            message="Order placed successfully!",
            order_id=new_order.order_id,
            total_amount=total,
            order_status=new_order.order_status
        )

    except HTTPException:

        db.rollback()
        raise

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error while placing order."
        )


# =====================================
# STEP 12.22.3: CUSTOMER ORDER HISTORY
# =====================================

@app.get("/api/orders")
def get_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.user_id)
        .order_by(Order.order_id.desc())
        .all()
    )

    order_history = []

    for order in orders:

        items = (
            db.query(OrderItem)
            .filter(
                OrderItem.order_id == order.order_id
            )
            .all()
        )

        food_items = []

        for item in items:

            food = (
                db.query(Food)
                .filter(
                    Food.food_id == item.food_id
                )
                .first()
            )

            if food:

                food_items.append({
                    "food_name": food.food_name,
                    "quantity": item.quantity,
                    "unit_price": float(item.unit_price),
                    "item_total": (
                        float(item.unit_price) * item.quantity
                    )
                })

        order_history.append({
            "order_id": order.order_id,
            "total_amount": float(order.total_amount),
            "order_status": order.order_status,
            "created_at": (
                order.created_at.isoformat()
                if order.created_at else None
            ),
            "items": food_items
        })

    return order_history


# =====================================
# STEP 13.5: GET ALL ORDERS FOR ADMIN
# =====================================

@app.get("/api/admin/orders")
def get_all_admin_orders(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):

    orders = (
        db.query(Order)
        .order_by(Order.order_id.desc())
        .all()
    )

    all_orders = []

    for order in orders:

        # Get customer details
        customer = (
            db.query(User)
            .filter(User.user_id == order.user_id)
            .first()
        )

        # Get ordered items
        items = (
            db.query(OrderItem)
            .filter(OrderItem.order_id == order.order_id)
            .all()
        )

        food_items = []

        for item in items:

            food = (
                db.query(Food)
                .filter(Food.food_id == item.food_id)
                .first()
            )

            if food:

                food_items.append({
                    "food_id": food.food_id,
                    "food_name": food.food_name,
                    "quantity": item.quantity,
                    "unit_price": float(item.unit_price),
                    "item_total": (
                        float(item.unit_price) * item.quantity
                    )
                })

        # Add complete order details
        all_orders.append({
            "order_id": order.order_id,
            "customer_name": (
                customer.name if customer else "Unknown Customer"
            ),
            "customer_email": (
                customer.email if customer else None
            ),
            "customer_phone": (
                customer.phone if customer else None
            ),
            "delivery_address": order.delivery_address,
            "total_amount": float(order.total_amount),
            "order_status": order.order_status,
            "created_at": (
                order.created_at.isoformat()
                if order.created_at else None
            ),
            "items": food_items
        })

    return {
        "message": "All orders retrieved successfully!",
        "total_orders": len(all_orders),
        "orders": all_orders
    }


# =====================================
# STEP 7.4.2: UPDATE ORDER STATUS API
# =====================================

@app.patch("/api/orders/{order_id}/status")
def update_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):

    try:

        order = (
            db.query(Order)
            .filter(Order.order_id == order_id)
            .first()
        )

        if not order:

            raise HTTPException(
                status_code=404,
                detail="Order not found."
            )

        order.order_status = status_data.order_status

        db.commit()
        db.refresh(order)

        return {
            "message": "Order status updated successfully!",
            "order_id": order.order_id,
            "order_status": order.order_status
        }

    except HTTPException:
        raise

    except SQLAlchemyError:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Database error while updating order status."
        )
