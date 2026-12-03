import asyncio
import bcrypt
import jwt
import logging
import os
import uuid
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Annotated, List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Request, Response, HTTPException, Query, Depends
from pydantic import BaseModel, Field, ConfigDict, BeforeValidator
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = "HS256"

INDEXES: dict = {
    "users": [IndexModel([("email", ASCENDING)], name="email", unique=True)],
    "login_attempts": [IndexModel([("identifier", ASCENDING)], name="identifier")],
    "products": [IndexModel([("category_key", ASCENDING)], name="category_key")],
    "categories": [IndexModel([("sort_order", ASCENDING)], name="sort_order")],
    "orders": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api_router = APIRouter(prefix="/api")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def oid_to_str(v):
    return str(v) if isinstance(v, ObjectId) else v


PyObjectId = Annotated[Optional[str], BeforeValidator(oid_to_str)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    id: PyObjectId = Field(default=None, alias="_id")

    def to_mongo(self) -> dict:
        data = self.model_dump(by_alias=True, exclude_none=True)
        if not data.get("_id"):
            data.pop("_id", None)
        return data

    @classmethod
    def from_mongo(cls, doc):
        return cls(**doc) if doc else None


class Category(BaseDocument):
    key: str
    name: str
    description: str = ""
    sort_order: int = 0


class Product(BaseDocument):
    category_key: str
    name: str
    description: str = ""
    price: float
    weight: str = ""
    badge: str = ""
    image_url: str = ""
    available: bool = True
    sort_order: int = 0
    created_at: str = Field(default_factory=now_iso)


class OrderItem(BaseModel):
    product_id: str = ""
    name: str
    price: float
    quantity: int


class Order(BaseDocument):
    items: List[OrderItem] = Field(default_factory=list)
    total: float = 0
    customer_name: str = ""
    customer_address: str = ""
    notes: str = ""
    status: str = "pendiente"
    created_at: str = Field(default_factory=now_iso)


class SiteSettings(BaseDocument):
    whatsapp_number: str = "2644538202"
    logo_url: str = ""
    announcement: str = "ENVÍOS DESDE SAN JUAN A TODO EL PAÍS • ATENCIÓN PERSONALIZADA POR WHATSAPP • PEDIDOS AL 264 453-8202"


class CategoryIn(BaseModel):
    key: str
    name: str
    description: str = ""
    sort_order: int = 0


class ProductIn(BaseModel):
    category_key: str
    name: str
    description: str = ""
    price: float
    weight: str = ""
    badge: str = ""
    image_url: str = ""
    available: bool = True
    sort_order: int = 0


class OrderIn(BaseModel):
    items: List[OrderItem] = Field(default_factory=list)
    customer_name: str = ""
    customer_address: str = ""
    notes: str = ""


class StatusIn(BaseModel):
    status: str


class SettingsIn(BaseModel):
    whatsapp_number: str = "2644538202"
    logo_url: str = ""
    announcement: str = ""


# ---------------- Auth helpers ----------------

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "exp": datetime.now(timezone.utc) + timedelta(hours=12), "type": "access"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, access: str, refresh: str) -> None:
    response.set_cookie(key="access_token", value=access, httponly=True, secure=True, samesite="none", max_age=43200, path="/")
    response.set_cookie(key="refresh_token", value=refresh, httponly=True, secure=True, samesite="none", max_age=604800, path="/")


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Token inválido")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Sesión expirada")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")


# ---------------- Root ----------------

@api_router.get("/")
async def root():
    return {"message": "PRODUCTOS REGIONALES DON RIQUELME API", "status": "ok"}


# ---------------- Auth ----------------

@api_router.post("/auth/login")
async def login(request: Request, response: Response):
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Solicitud inválida")
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email y contraseña son obligatorios")

    identifier = f"{request.client.host}:{email}" if request.client else email
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("locked_until"):
        try:
            if datetime.now(timezone.utc) < datetime.fromisoformat(attempt["locked_until"]):
                raise HTTPException(status_code=429, detail="Demasiados intentos fallidos. Espera 15 minutos.")
        except ValueError:
            pass

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(password, user.get("password_hash", "")):
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {"$inc": {"count": 1}, "$setOnInsert": {"identifier": identifier}},
            upsert=True,
        )
        attempt = await db.login_attempts.find_one({"identifier": identifier})
        if attempt and attempt.get("count", 0) >= 5:
            await db.login_attempts.update_one(
                {"identifier": identifier},
                {"$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat(), "count": 0}},
            )
            raise HTTPException(status_code=429, detail="Demasiados intentos fallidos. Espera 15 minutos.")
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")

    await db.login_attempts.delete_one({"identifier": identifier})
    access = create_access_token(str(user["_id"]), user["email"])
    refresh = create_refresh_token(str(user["_id"]))
    set_auth_cookies(response, access, refresh)
    return {"id": str(user["_id"]), "email": user["email"], "name": user.get("name", "Admin"), "role": user.get("role", "admin")}


@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api_router.get("/auth/me")
async def me(request: Request):
    return await get_current_user(request)


@api_router.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Token inválido")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Sesión expirada")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")
    user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    access = create_access_token(str(user["_id"]), user["email"])
    new_refresh = create_refresh_token(str(user["_id"]))
    set_auth_cookies(response, access, new_refresh)
    return {"ok": True}


# ---------------- Categories ----------------

@api_router.get("/categories")
async def list_categories():
    docs = await db.categories.find().sort("sort_order", ASCENDING).to_list(100)
    return [Category.from_mongo(d).model_dump() for d in docs]


@api_router.post("/categories")
async def create_category(input: CategoryIn, user: dict = Depends(get_current_user)):
    if await db.categories.find_one({"key": input.key}):
        raise HTTPException(status_code=400, detail="Ya existe una categoría con esa clave")
    doc = Category(**input.model_dump()).to_mongo()
    res = await db.categories.insert_one(doc)
    saved = await db.categories.find_one({"_id": res.inserted_id})
    return Category.from_mongo(saved).model_dump()


@api_router.put("/categories/{category_id}")
async def update_category(category_id: str, input: CategoryIn, user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(category_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    res = await db.categories.update_one({"_id": oid}, {"$set": input.model_dump()})
    if not res.matched_count:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    doc = await db.categories.find_one({"_id": oid})
    return Category.from_mongo(doc).model_dump()


@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(category_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    cat = await db.categories.find_one({"_id": oid})
    if not cat:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    if await db.products.count_documents({"category_key": cat["key"]}) > 0:
        raise HTTPException(status_code=400, detail="No se puede borrar: la categoría tiene productos")
    await db.categories.delete_one({"_id": oid})
    return {"ok": True}


# ---------------- Products ----------------

@api_router.get("/products")
async def list_products(category: Optional[str] = Query(None)):
    query = {"category_key": category} if category else {}
    docs = await db.products.find(query).sort([("sort_order", ASCENDING), ("created_at", ASCENDING)]).to_list(500)
    return [Product.from_mongo(d).model_dump() for d in docs]


@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    doc = await db.products.find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return Product.from_mongo(doc).model_dump()


@api_router.post("/products")
async def create_product(input: ProductIn, user: dict = Depends(get_current_user)):
    if not await db.categories.find_one({"key": input.category_key}):
        raise HTTPException(status_code=400, detail="Categoría inválida")
    doc = Product(**input.model_dump()).to_mongo()
    res = await db.products.insert_one(doc)
    saved = await db.products.find_one({"_id": res.inserted_id})
    return Product.from_mongo(saved).model_dump()


@api_router.put("/products/{product_id}")
async def update_product(product_id: str, input: ProductIn, user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    updates = input.model_dump(exclude_unset=True)
    updates["updated_at"] = now_iso()
    res = await db.products.update_one({"_id": oid}, {"$set": updates})
    if not res.matched_count:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    doc = await db.products.find_one({"_id": oid})
    return Product.from_mongo(doc).model_dump()


@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, user: dict = Depends(get_current_user)):
    try:
        oid = ObjectId(product_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    res = await db.products.delete_one({"_id": oid})
    if not res.deleted_count:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"ok": True}


# ---------------- Orders ----------------

@api_router.post("/orders")
async def create_order(input: OrderIn):
    if not input.items:
        raise HTTPException(status_code=400, detail="El pedido está vacío")
    validated = []
    total = 0.0
    for item in input.items:
        try:
            prod_doc = await db.products.find_one({"_id": ObjectId(item.product_id)})
        except Exception:
            prod_doc = None
        if not prod_doc:
            raise HTTPException(status_code=400, detail=f"Producto no encontrado: {item.name}")
        qty = max(1, min(99, int(item.quantity)))
        price = float(prod_doc["price"])
        validated.append({"product_id": str(prod_doc["_id"]), "name": prod_doc["name"], "price": price, "quantity": qty})
        total += price * qty
    order = Order(
        items=validated,
        total=total,
        customer_name=input.customer_name.strip(),
        customer_address=input.customer_address.strip(),
        notes=input.notes.strip(),
    )
    res = await db.orders.insert_one(order.to_mongo())
    saved = await db.orders.find_one({"_id": res.inserted_id})
    return Order.from_mongo(saved).model_dump()


@api_router.get("/orders")
async def list_orders(user: dict = Depends(get_current_user)):
    docs = await db.orders.find().sort("created_at", DESCENDING).to_list(300)
    return [Order.from_mongo(d).model_dump() for d in docs]


@api_router.put("/orders/{order_id}")
async def update_order(order_id: str, input: StatusIn, user: dict = Depends(get_current_user)):
    allowed = {"pendiente", "en-preparacion", "despachado", "cancelado"}
    if input.status not in allowed:
        raise HTTPException(status_code=400, detail="Estado inválido")
    try:
        oid = ObjectId(order_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    res = await db.orders.update_one({"_id": oid}, {"$set": {"status": input.status}})
    if not res.matched_count:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")
    doc = await db.orders.find_one({"_id": oid})
    return Order.from_mongo(doc).model_dump()


# ---------------- Settings ----------------

@api_router.get("/settings")
async def get_settings():
    doc = await db.settings.find_one({"_id": "site"})
    if not doc:
        base = SiteSettings()
        doc = {"_id": "site", **base.model_dump(exclude={"id"})}
        await db.settings.insert_one(doc)
    return SiteSettings.from_mongo(doc).model_dump()


@api_router.put("/settings")
async def update_settings(input: SettingsIn, user: dict = Depends(get_current_user)):
    await db.settings.update_one({"_id": "site"}, {"$set": input.model_dump(exclude_unset=True)}, upsert=True)
    doc = await db.settings.find_one({"_id": "site"})
    return SiteSettings.from_mongo(doc).model_dump()


# ---------------- Seed ----------------

SEED_CATEGORIES = [
    {"key": "aceitunas", "name": "ACEITUNAS", "description": "Aceitunas sanjuaninas preparadas con recetas de familia: dulces, al ají y rellenas con morrón asado.", "sort_order": 1},
    {"key": "dulces-artesanales", "name": "DULCES ARTESANALES", "description": "Frutas de la estación cocidas a fuego lento, con la paciencia de las pailas de siempre.", "sort_order": 2},
    {"key": "picles-conservas", "name": "PICLES Y CONSERVAS", "description": "Encurtidos crocantes y conservas en aceite de oliva y vinagre artesanal.", "sort_order": 3},
]

SEED_PRODUCTS = [
    {"category_key": "aceitunas", "name": "Aceitunas Dulces Artesanales", "price": 4800, "weight": "800g escurrido", "badge": "Edición Limitada", "sort_order": 1,
     "description": "Receta tradicional de los valles sanjuaninos. Maceradas pacientemente en almíbar especiado con toques de canela y clavo, logrando un equilibrio agridulce noble para tablas gourmet.",
     "image_url": "https://images.unsplash.com/photo-1706378398576-57a21244ef7a?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "aceitunas", "name": "Aceitunas al Ají Criollo & Pimentón", "price": 4500, "weight": "850g frasco", "badge": "Favorito Cuyano", "sort_order": 2,
     "description": "Variedad Arauco carnosa marinada en aceite de primera prensa con trozos de ají calahorra secado al sol y hojas de laurel silvestre.",
     "image_url": "https://images.unsplash.com/photo-1708949124687-8de24592d365?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "aceitunas", "name": "Aceitunas Rellenas con Morrón Asado", "price": 5200, "weight": "800g frasco", "badge": "Tradición Riquelme", "sort_order": 3,
     "description": "Descarozadas a mano y rellenas con pimiento morrón asado a fuego lento en salmuera suave al punto de sal marina de puna.",
     "image_url": "https://images.unsplash.com/photo-1622341357129-c460d41da93d?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "dulces-artesanales", "name": "Dulce de Membrillo Rubio Sanjuanino", "price": 4200, "weight": "750g barra artesanal", "badge": "El Clásico", "sort_order": 1,
     "description": "Elaborado con membrillos seleccionados cocidos en pailas de cobre con azúcar justa, color ámbar cristalino y textura firme inolvidable.",
     "image_url": "https://images.unsplash.com/photo-1645871317023-00ca188755de?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "dulces-artesanales", "name": "Dulce de Alcayota con Nueces", "price": 4900, "weight": "450g frasco vidrio", "badge": "Joya Cordillerana", "sort_order": 2,
     "description": "Hebras doradas de alcayota cuyana confitadas con tropezones crocantes de nueces peladas a mano de la precordillera.",
     "image_url": "https://images.unsplash.com/photo-1691480208637-6ed63aac6694?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "dulces-artesanales", "name": "Mermelada de Higos Blancos en Almíbar", "price": 4600, "weight": "500g frasco vidrio", "badge": "Cosecha Temprana", "sort_order": 3,
     "description": "Higos enteros macerados en almíbar denso con aromas a vainilla natural y un toque sutil de limón.",
     "image_url": "https://images.unsplash.com/photo-1632848129232-f816b590e5e3?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "picles-conservas", "name": "Picles Mixtos Crocantes en Vinagre de Manzana", "price": 4100, "weight": "650g frasco", "badge": "Receta Ancestral", "sort_order": 1,
     "description": "Zanahorias de huerta, coliflor, pepinillos y cebollitas perla encurtidos con vinagre artesanal aromático y granos de pimienta negra.",
     "image_url": "https://images.unsplash.com/photo-1612151387873-c8ac8578d4cb?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "picles-conservas", "name": "Berenjenas al Escabeche en Aceite de Oliva", "price": 4700, "weight": "600g frasco", "badge": "Bestseller", "sort_order": 2,
     "description": "Tiernas láminas de berenjena desaguadas con sal gruesa, perfumadas con orégano fresco de montaña, ajo morado y ají molido suave.",
     "image_url": "https://images.unsplash.com/photo-1760368104013-3a52a7f4e07b?crop=entropy&cs=srgb&fm=jpg&q=85"},
    {"category_key": "picles-conservas", "name": "Tomates Secos al Sol en Aceite de Oliva", "price": 5400, "weight": "480g frasco", "badge": "Selección Oro", "sort_order": 3,
     "description": "Tomates perita hidratados y reposados en aceite virgen extra con romero y tomillo silvestre.",
     "image_url": "https://images.unsplash.com/photo-1788517810996-e4fe31aab066?crop=entropy&cs=srgb&fm=jpg&q=85"},
]


async def seed() -> None:
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@donriquelme.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "donriquelme2025")
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Don Riquelme",
            "role": "admin",
            "created_at": now_iso(),
        })
    if await db.categories.count_documents({}) == 0:
        await db.categories.insert_many([Category(**c).to_mongo() for c in SEED_CATEGORIES])
    if await db.products.count_documents({}) == 0:
        await db.products.insert_many([Product(**p).to_mongo() for p in SEED_PRODUCTS])
    if not await db.settings.find_one({"_id": "site"}):
        base = SiteSettings()
        await db.settings.insert_one({"_id": "site", **base.model_dump(exclude={"id"})})


app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.environ.get('CORS_ORIGINS', '').split(',') if o.strip()] or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed()


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()


app.include_router(api_router)
