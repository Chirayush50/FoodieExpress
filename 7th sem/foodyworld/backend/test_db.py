
from sqlalchemy import text
from database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT DATABASE(), VERSION()"))
        database, version = result.fetchone()

        print("Database connection successful!")
        print("Database:", database)
        print("MySQL Version:", version)

except Exception as e:
    print("Database connection failed!")
    print("Error:", e)
