FROM python:3.11-slim

WORKDIR /app

# Install backend dependencies first for better layer caching
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy the rest of the project (backend needs the datasets/ dir
# alongside it, since paths are resolved relative to project root)
COPY backend ./backend
COPY datasets ./datasets

RUN mkdir -p /app/data

EXPOSE 8000

ENV ENVIRONMENT=production

CMD ["uvicorn", "backend.app:app", "--host", "0.0.0.0", "--port", "8000"]
