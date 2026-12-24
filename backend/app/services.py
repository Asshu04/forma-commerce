from collections import Counter
from sqlalchemy import select
from fastapi import HTTPException
from .models import Product,Order,User
def checkout(s,user,data):
    # Serialize checkout requests for this customer, then lock products in stable order.
    s.execute(select(User).where(User.id==user.id).with_for_update()).scalar_one()
    existing=s.scalar(select(Order).where(Order.user_id==user.id,Order.key==data.key))
    if existing: return existing
    quantities=Counter()
    for item in data.items: quantities[item.product_id]+=item.quantity
    products=s.scalars(select(Product).where(Product.id.in_(quantities)).order_by(Product.id).with_for_update()).all()
    if len(products)!=len(quantities): raise HTTPException(409,'Product unavailable')
    items=[]
    for p in products:
        q=quantities[p.id]
        if not p.active or p.stock<q or q>20: raise HTTPException(409,'Insufficient stock')
        p.stock-=q
        items.append(dict(product_id=p.id,name=p.name,price=p.price,quantity=q))
    total=sum(i['price']*i['quantity'] for i in items)
    order=Order(user_id=user.id,key=data.key,total=total,address=data.address.model_dump(),items=items)
    s.add(order);s.commit();return order
