
from models import Food

print("Food model imported successfully!")
print("Table name:", Food.__tablename__)
print("Columns:")

for column in Food.__table__.columns:
    print(column.name)
