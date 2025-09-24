FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

COPY . /app

ENV DJANGO_SETTINGS_MODULE=config.settings

# Collect static only when building for production; allow to fail in dev context
RUN python manage.py collectstatic --noinput || true

# Default to Django dev server for a smoother local DX in compose
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

