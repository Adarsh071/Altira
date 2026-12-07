# Altira Backend (Spring Boot + MySQL)

## Zaroorat
- JDK 17 ya naya  (java -version)
- MySQL chalu ho (Windows Services mein MySQL80 = Running)
- IntelliJ IDEA (ya VS Code / Eclipse)

## Setup
1. src/main/resources/application.properties kholo
2. spring.datasource.password mein apna MySQL password likho
3. IntelliJ mein is folder ko Open karo (Load Maven project -> accept)
4. AltiraBackendApplication.java ko Run karo
5. Console mein "Started AltiraBackendApplication" aana chahiye (port 8080)

## APIs
POST /api/auth/register   { name, email, password }  -> { token, user }
POST /api/auth/login      { email, password }        -> { token, user }
GET  /api/auth/me         Header: Authorization: Bearer <token>

Error aane par hamesha { "message": "..." } milta hai.
