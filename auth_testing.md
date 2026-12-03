# Auth Testing Playbook — Don Riquelme

## MongoDB Verification
```
mongosh
use test_database
db.users.find({role: "admin"}).pretty()
db.users.findOne({role: "admin"}, {password_hash: 1})
```
Verify: bcrypt hash starts with `$2b$`, indexes exist on users.email (unique), login_attempts.identifier.

## API Testing
```
curl -c cookies.txt -X POST http://localhost:8001/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@donriquelme.com","password":"donriquelme2025"}'
cat cookies.txt
curl -b cookies.txt http://localhost:8001/api/auth/me
```
Login should return the user object and set `access_token` + `refresh_token` cookies. The `/me` call should return the same user using those cookies.

## Other endpoints
- Public: GET /api/products, GET /api/categories, GET /api/settings, POST /api/orders
- Admin (cookie auth): POST/PUT/DELETE /api/products, /api/categories, GET /api/orders, PUT /api/orders/{id}, PUT /api/settings

## Notes
- JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD live in /app/backend/.env
- Brute force: 5 failed logins per ip:email → 15 min lockout (login_attempts collection)
- Seed runs on startup: admin user only created if missing (never overwrites changed password)
