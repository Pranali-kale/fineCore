
# FinCore Analytics Service

## Overview
An independent FastAPI analytics service that calculates project health, workload distribution, delivery rate, and average task cycle time.

## Tech Stack
- Python 3.9+
- FastAPI
- Pydantic
- Uvicorn
- Pytest
- HTTPX

## Features
- Project health analytics
- Workload distribution by assignee
- Task delivery rate
- Average cycle time
- Overdue task calculation
- API key authentication
- Health and readiness endpoints
- Request validation

## Project Structure
```text
python-service/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── schemas.py
│   └── analytics.py
├── tests/
│   └── test_analytics.py
├── .env
├── .env.example
├── requirements.txt
├── benchmark.py
└── README.md
```

## Setup

### 1. Create a virtual environment
```powershell
py -m venv venv
```

### 2. Activate it
```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies
```powershell
py -m pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file and add:

```env
SERVICE_API_KEY=replace-with-a-secure-secret
```

Never commit the `.env` file.

### 5. Run the service
```powershell
py -m uvicorn app.main:app --reload --port 8001
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Health check |
| GET | /ready | Readiness check |
| POST | /analytics | Calculate analytics |

### Authentication
The `/analytics` endpoint requires the `x-service-token` header containing the configured service API key.

### API Documentation
Open:
http://localhost:8001/docs

## Run Automated Tests
```powershell
py -m pytest -v
```

## Run Benchmark
```powershell
py benchmark.py
```

The benchmark processes 5,000 sample tasks and checks the correctness of the result.

## Analytics Output
The analytics response includes:
- Total projects and tasks
- Completed and overdue tasks
- Delivery rate
- Average cycle time in days
- Workload per assignee
- Project health status

## Security
- API key authentication protects analytics requests.
- Input data is validated using Pydantic.
- Environment secrets must not be committed to source control.
