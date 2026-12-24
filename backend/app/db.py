import os
from sqlalchemy import create_engine, URL
from sqlalchemy.orm import DeclarativeBase, sessionmaker
url = os.getenv('DATABASE_URL') or URL.create('postgresql+psycopg',username='forma',password=os.getenv('DB_PASSWORD'),host='db',database='forma')
engine=create_engine(url,pool_pre_ping=True)
Session=sessionmaker(engine,expire_on_commit=False)
class Base(DeclarativeBase): pass
def db():
    with Session() as s: yield s
