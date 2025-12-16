# Инструкция по развёртыванию системы управления складом

## Общие требования

- Node.js v18 или выше
- Docker и Docker Compose
- PostgreSQL (если используется без Docker)
- Git

## Подготовка к установке

1. Скопируйте репозиторий:
```bash
git clone <repository-url>
cd warehouse-system
```

2. Установите зависимости:
```bash
cd backend
npm install
```

## Настройка переменных окружения

1. Создайте файл `.env` в корне директории `backend`:
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=warehouse_user
DB_PASSWORD=warehouse_password
DB_NAME=warehouse_db
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_token_secret
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
PORT=3000
NODE_ENV=production
```

2. Обязательные параметры:
- `DB_HOST` - хост базы данных PostgreSQL
- `DB_PORT` - порт базы данных (обычно 5432)
- `DB_USERNAME` - имя пользователя для подключения к БД
- `DB_PASSWORD` - пароль пользователя БД
- `DB_NAME` - имя базы данных
- `JWT_SECRET` - секретный ключ для JWT токенов
- `JWT_REFRESH_SECRET` - секретный ключ для refresh токенов
- `TELEGRAM_BOT_TOKEN` - токен Telegram бота (если используется)
- `PORT` - порт, на котором будет работать приложение
- `NODE_ENV` - режим окружения (development/production)

## Запуск с использованием Docker

### Запуск всей системы

1. Убедитесь, что Docker и Docker Compose установлены
2. В корне проекта выполните:
```bash
docker-compose up -d
```

3. Система будет доступна по адресу: http://localhost:3000

### Запуск только базы данных

1. Запустите PostgreSQL с помощью Docker:
```bash
docker-compose up -d postgres
```

## Миграция базы данных

После первого запуска или при обновлении системы выполните миграции:

1. В директории `backend` выполните:
```bash
npm run typeorm migration:run
```

2. Для проверки статуса миграций:
```bash
npm run typeorm migration:show
```

## Запуск приложения

### В режиме разработки:
```bash
cd backend
npm run dev
```

### В режиме production:
```bash
cd backend
npm start
```

## Настройка Telegram бота

1. Найдите @BotFather в Telegram
2. Создайте нового бота командой `/newbot`
3. Скопируйте токен
4. Добавьте токен в файл `.env` как `TELEGRAM_BOT_TOKEN`
5. Зарегистрируйте webhook для бота (если требуется):
```bash
curl -F "url=https://<your-domain>/telegram-webhook" https://api.telegram.org/bot<TOKEN>/setWebhook
```

## Фронтенд (Flutter)

1. Установите Flutter SDK
2. В директории `frontend` выполните:
```bash
flutter pub get
```

3. Запустите приложение:
```bash
flutter run
```

## Docker Compose конфигурация

Файл `docker-compose.yml` содержит:
- `postgres`: PostgreSQL база данных (порт 5432)
- `backend`: Node.js приложение (порт 3000)

### Доступ к контейнерам

1. Для доступа к базе данных:
```bash
docker exec -it warehouse_postgres psql -U warehouse_user -d warehouse_db
```

2. Для просмотра логов:
```bash
docker-compose logs -f
```

## Обновление системы

1. Стяните последние изменения:
```bash
git pull
```

2. Обновите зависимости:
```bash
cd backend
npm install
```

3. Выполните миграции:
```bash
npm run typeorm migration:run
```

4. Перезапустите приложение:
```bash
docker-compose restart backend
```

## Устранение неполадок

### Приложение не запускается

1. Проверьте правильность настроек в `.env`
2. Убедитесь, что база данных доступна
3. Проверьте логи:
```bash
docker-compose logs backend
```

### Ошибка подключения к базе данных

1. Проверьте, запущен ли контейнер с PostgreSQL:
```bash
docker-compose ps
```

2. Убедитесь, что настройки в `.env` совпадают с параметрами в `docker-compose.yml`

### Frontend не может подключиться к API

1. Убедитесь, что backend запущен и доступен
2. Проверьте URL API в настройках flutter
3. Для локального запуска используйте `http://localhost:3000`

## Производство

Для запуска в production среде:

1. Используйте SSL сертификаты
2. Установите NODE_ENV=production
3. Настройте reverse proxy (nginx/apache)
4. Обеспечьте резервное копирование
5. Настройте мониторинг

## Завершение работы

Остановить все контейнеры:
```bash
docker-compose down
```

Остановить и удалить контейнеры, сети, тома:
```bash
docker-compose down -v
```

## Дополнительные команды

- Просмотреть статус контейнеров: `docker-compose ps`
- Пересобрать образы: `docker-compose build`
- Запустить shell в контейнере: `docker-compose exec backend bash`
- Посмотреть логи конкретного сервиса: `docker-compose logs <service-name>`

---
Система управления складом v1.0
Дата последнего обновления: 16 декабря 2025