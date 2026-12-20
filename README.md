# SmartDesk AI

Full-stack support ticket management application built with React,
FastAPI, MySQL, JWT authentication, role-based access control (RBAC),
and optional local AI through Ollama.

## Requirements

-   Windows 11
-   Python 3.12
-   Node.js and npm
-   MySQL Server 8.4
-   Ollama (optional; required only for AI analysis)

## Project structure

``` text
SmartDeskAI/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── .env
│   └── .venv/
└── frontend/
    ├── src/
    └── package.json
```

## 1. Start MySQL

In PowerShell, check the MySQL service:

``` powershell
Get-Service MySQL84
```

If stopped, open PowerShell as Administrator and run:

``` powershell
Start-Service MySQL84
```

Make sure the `smartdesk_ai` database and the database user in your
backend configuration exist.

## 2. Configure the backend

Open the first PowerShell terminal:

``` powershell
cd C:\Users\asus\Documents\SmartDeskAI\backend
```

Activate the virtual environment:

``` powershell
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation:

``` powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

``` powershell
python -m pip install -r requirements.txt
```

If `requirements.txt` does not exist yet, install the packages used by
this project:

``` powershell
python -m pip install fastapi "uvicorn[standard]" sqlalchemy pymysql python-dotenv httpx "PyJWT[crypto]" "pwdlib[argon2]" python-multipart email-validator
```

Create or update `backend/.env`:

``` dotenv
DATABASE_URL=mysql+pymysql://smartdesk_user:YOUR_URL_ENCODED_DATABASE_PASSWORD@localhost:3306/smartdesk_ai

OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:1b

JWT_SECRET_KEY=PASTE_A_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=15
REFRESH_TOKEN_EXPIRE_DAYS=7

FRONTEND_URL=http://localhost:5173
COOKIE_SECURE=false

ADMIN_NAME=SmartDesk Administrator
ADMIN_EMAIL=admin@smartdesk.local
ADMIN_PASSWORD=REPLACE_WITH_A_STRONG_PASSWORD
```

Generate a JWT secret:

``` powershell
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Put the generated value in `JWT_SECRET_KEY`. URL-encode special
characters in the database password used in `DATABASE_URL` (for example,
`@` becomes `%40`). Do not commit or share `.env`.

## 3. Initialize the database

From the `backend` directory, with the virtual environment activated:

``` powershell
python -m app.database.init_db
```

This project script creates mapped tables and seeds roles and
permissions and the initial administrator based on the environment
configuration.

Note: SQLAlchemy `create_all()` does not add new columns to tables that
already exist. Apply database migrations or the required `ALTER TABLE`
statement separately when changing an existing table.

## 4. Run the backend

In the first terminal, from `backend`:

``` powershell
python -m uvicorn app.main:app --reload
```

Backend: http://localhost:8000

Swagger API documentation: http://localhost:8000/docs

Health checks:

-   http://localhost:8000/
-   http://localhost:8000/api/health
-   http://localhost:8000/api/health/db

Keep the terminal open. Press `Ctrl+C` to stop FastAPI.

## 5. Run the frontend

Open a **second PowerShell terminal**:

``` powershell
cd C:\Users\asus\Documents\SmartDeskAI\frontend
```

Install frontend dependencies (first run, or after package changes):

``` powershell
npm install
```

Create or check `frontend/.env`:

``` dotenv
VITE_API_URL=http://localhost:8000
```

Start the React/Vite development server:

``` powershell
npm run dev
```

Open: http://localhost:5173

Keep the terminal open. Press `Ctrl+C` to stop the frontend. Restart
Vite after changing `frontend/.env`.

## 6. Start Ollama (AI features)

Ollama is needed only for AI features. Start Ollama, then check that the
configured model is installed:

``` powershell
ollama pull llama3.2:1b
ollama list
```

Ollama API URL: http://127.0.0.1:11434

Ensure `OLLAMA_MODEL` in `backend/.env` matches an installed model.

## 7. Recommended startup order

1.  Start MySQL.
2.  Start Ollama if AI features are needed.
3.  Start FastAPI in the first terminal.
4.  Start React/Vite in the second terminal.
5.  Open http://localhost:5173.

## 8. Role-based ticket visibility

  Role            Ticket visibility
  --------------- -------------------------------------------
  Admin           All tickets, including unassigned tickets
  Support Agent   All tickets, including unassigned tickets
  Employee        Only tickets created by that employee

An Employee receives an empty list (`[]`) when they have no tickets of
their own. Tickets with `created_by_id = NULL` are not visible to
Employees.

Use an account that exists in the `users` table. The initial
administrator account is created using `ADMIN_EMAIL` and
`ADMIN_PASSWORD` when the database initialization script runs.

## Troubleshooting

### `ModuleNotFoundError` in the backend

Confirm `.venv` is activated, then install dependencies:

``` powershell
python -m pip install -r requirements.txt
```

### MySQL connection failure

-   Check that `MySQL84` is running.
-   Check the database name, username, password, and port in
    `backend/.env`.
-   URL-encode special characters in the password inside `DATABASE_URL`.

### Frontend cannot connect to FastAPI

-   Confirm FastAPI is running at `http://localhost:8000`.
-   Confirm `frontend/.env` contains
    `VITE_API_URL=http://localhost:8000`.
-   Restart Vite after changing `.env`.

### API returns 401 after login

Sign in again and retry. Confirm the frontend sends the current access
token in the `Authorization: Bearer <token>` header.

### Employee sees no tickets

This is expected if no ticket has that employee's user ID in
`tickets.created_by_id`. A `NULL` creator ID does not belong to an
employee.

### `Ticket` has no attribute `created_by_id`

Confirm `backend/app/models/ticket.py` declares `created_by_id` and the
MySQL `tickets` table has the matching column. Restart Uvicorn after
editing the model. `create_all()` does not add columns to an existing
table.

## Security notes

-   Never commit `.env`, database credentials, JWT secrets, or real user
    passwords.
-   Use a strong, unique administrator password.
-   Keep `COOKIE_SECURE=false` only for local HTTP development. Use
    HTTPS and secure cookies in production.
-   Review authentication, authorization, CORS, cookies, and deployment
    configuration before production use.
