from pydantic import BaseModel, Field, EmailStr
class Credentials(BaseModel):
    email:EmailStr
    password:str=Field(min_length=12,max_length=128)
class Item(BaseModel):
    product_id:int
    quantity:int=Field(ge=1,le=20)
class Address(BaseModel):
    name:str=Field(min_length=2,max_length=100)
    street:str=Field(min_length=5,max_length=250)
    city:str=Field(min_length=2,max_length=80)
    state:str=Field(min_length=2,max_length=80)
    pin:str=Field(pattern=r'^[1-9][0-9]{5}$')
    phone:str=Field(pattern=r'^[6-9][0-9]{9}$')
class Checkout(BaseModel):
    items:list[Item]=Field(min_length=1,max_length=50)
    address:Address
    key:str=Field(min_length=16,max_length=80)
class ProductInput(BaseModel):
    name:str=Field(min_length=2,max_length=150)
    category:str=Field(min_length=2,max_length=80)
    description:str=Field(max_length=2000)
    price:int=Field(gt=0,le=100000000)
    stock:int=Field(ge=0,le=100000)
    active:bool=True
