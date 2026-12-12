# FoodieExpress – Food Delivery Website

FoodieExpress is a web-based food delivery application developed as a final-year B.Tech Computer Science Engineering project.

It allows customers to explore restaurants, browse food items, add products to their cart, place orders, and track order status. The application also provides an Admin Dashboard to manage food items, restaurants, customers, and orders.

---

## 🚀 Features

### 👤 Customer Features
- User Registration and Login
- Secure JWT Authentication
- Browse Restaurants
- Browse Available Food Items
- Search Food Items
- Filter Food by Category
- Add Food Items to Cart
- Place Food Orders
- Guest Checkout Support
- View Order History
- Track Order Status
- Manage User Profile
- Change Password

### 🛠️ Admin Features
- Admin Dashboard
- View Dashboard Statistics
- Manage Food Items
- Add New Food Items
- Edit Existing Food Items
- Manage Food Availability
- Upload Food Images
- Search Existing Food Items
- Filter Food Items by Category
- View Customer Orders
- Manage Order Status
- View Order Details

### 🎨 User Interface Features
- Modern Purple Theme
- Responsive Layout
- Interactive Food Menu
- Dynamic Search and Filtering
- User-Friendly Navigation
- Organized Admin Dashboard

---

## 💻 Technologies and Tools Used

| Technology | Purpose |
|---|---|
| HTML5 | Website Structure |
| CSS3 | Styling and Layout |
| JavaScript | Frontend Functionality |
| Python | Backend Programming |
| FastAPI | REST API Development |
| MySQL | Database Management |
| SQLAlchemy | Object Relational Mapping (ORM) |
| JWT | User Authentication |
| VS Code | Development Environment |
| MySQL Workbench | Database Management |

---

## 📂 Project Structure

```text
FoodieExpress/
│
├── foodyworld/
│   │
│   ├── backend/
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   ├── requirements.txt
│   │   ├── .env
│   │   └── uploads/
│   │       └── foods/
│   │
│   └── frontend/
│       ├── index.html
│       ├── style.css
│       └── script.js
│
├── README.md
└── .gitignore
```

*Note: This is a suggested structure. Adjust it to match your actual project files and folders.*

---

## ⚙️ Installation and Setup

Follow these steps to run FoodieExpress on your local computer.

### Step 1: Open PowerShell

Open PowerShell or the VS Code terminal.

Check your current working directory:

```powershell
pwd
```

### Step 2: Navigate to the Backend Folder

Navigate to the FoodieExpress backend directory:

```powershell
cd foodyworld/backend
```

### Step 3: Create a Virtual Environment

```powershell
python -m venv venv
```

### Step 4: Activate the Virtual Environment

```powershell
venv\Scripts\activate
```

### Step 5: Install Required Libraries

Install the project dependencies:

```powershell
pip install -r requirements.txt
```

### Step 6: Configure MySQL Database

1. Open MySQL Workbench.
2. Create a database named `foodieexpress`.
3. Configure your database connection.
4. Ensure the required database tables are created.

SQL command:

```sql
CREATE DATABASE foodieexpress;
```

### Step 7: Configure Environment Variables

Create a `.env` file inside the backend folder.

Add your database connection and JWT secret:

```env
DATABASE_URL=your_mysql_database_connection
JWT_SECRET_KEY=your_secret_key
```

Replace the placeholder values with your own credentials.

**Security Warning:** Never upload your actual `.env` file, database password, or JWT secret key to GitHub.

### Step 8: Run the Backend Server

Make sure you are inside `foodyworld/backend` and your virtual environment is activated.

Run:

```powershell
uvicorn main:app --reload
```

Backend Server:

```text
http://127.0.0.1:8000
```

FastAPI Swagger API Documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 9: Run the Frontend

1. Open the frontend folder in VS Code.
2. Open `index.html`.
3. Run it using the VS Code Live Server extension or your preferred local development method.
4. Ensure the backend server is running.

---

## 🗄️ Database Information

FoodieExpress uses MySQL as its relational database.

The database contains six main tables:

| Table | Purpose |
|---|---|
| Users | Stores customer and admin information |
| Restaurants | Stores restaurant information |
| Categories | Stores food categories |
| Foods | Stores food details and prices |
| Orders | Stores customer orders |
| Order Items | Stores individual items in orders |

SQLAlchemy is used to communicate with the MySQL database.

---

## 📦 Order Management

FoodieExpress supports the following order statuses:

1. Pending
2. Confirmed
3. Preparing
4. Out for Delivery
5. Delivered
6. Cancelled

Customers can view their order history, while administrators can manage orders and update their status.

---

## 🔐 Security Features

- Password Hashing
- JWT-Based Authentication
- Protected Admin APIs
- Role-Based Access Control
- Environment Variables for Sensitive Configuration
- Admin Authorization

---

## 📡 API Documentation

FoodieExpress uses FastAPI to provide REST APIs for frontend and backend communication.

After starting the backend server, access the interactive API documentation:

**Swagger UI:**

http://127.0.0.1:8000/docs

**API Base URL:**

http://127.0.0.1:8000

---

## 🎯 Project Objective

The main objective of FoodieExpress is to develop a practical food delivery platform that demonstrates full-stack web development concepts.

The project provides practical implementation of:

- Frontend Development
- Backend Development
- REST API Integration
- MySQL Database Management
- User Authentication
- Admin Dashboard Development
- CRUD Operations
- Order Management

---

## 🔮 Future Enhancements

Possible future improvements include:

- Online Payment Gateway Integration
- Live Order Tracking
- Restaurant Reviews and Ratings
- Email and SMS Notifications
- More Restaurant and Food Categories
- Advanced Food Recommendations

---
