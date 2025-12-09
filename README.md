# ShipLite - USPS Shipping Label Generator

Full-stack web application for generating and storing USPS shipping labels using the EasyPost API.

## Tech Stack

- **Backend**: Laravel 10 (PHP 8.2)
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Database**: MySQL 8.0
- **Authentication**: Laravel Sanctum
- **API Integration**: EasyPost API

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Git
- EasyPost API key (test key is fine for development)

### Setup Instructions

1. **Clone the repository** (or extract the project folder)

   ```bash
   git clone <repository-url>
   cd ShipLite
   ```

2. **Configure Environment Variables**

   **Windows PowerShell:**
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   **Linux/Mac:**
   ```bash
   cp backend/.env.example backend/.env
   ```

   Edit `backend/.env` and set your EasyPost API key:
   ```
   EASYPOST_API_KEY=your_test_api_key_here
   ```

   > **Note**: You can get a free test API key from [EasyPost](https://www.easypost.com/). Test keys don't charge for labels.

3. **Start Docker Containers**

   ```bash
   docker-compose up -d
   ```

   That's it! 🎉 The setup script will automatically:
   - Wait for MySQL to be ready
   - Install all backend dependencies (Composer)
   - Set correct directory permissions
   - Generate Laravel application key
   - Run database migrations
   - Install all frontend dependencies (npm)
   - Start all services

   This will start:
   - MySQL database on port 3306
   - Laravel backend on port 8000
   - React frontend on port 5173

   > **Note**: First build may take a few minutes to download images and build containers. The setup process will show progress messages in the logs.

4. **Access the Application**

   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:8000/api

   > **Tip**: You can watch the setup progress with `docker-compose logs -f backend` or `docker-compose logs -f frontend`

### Verify Setup

After the containers start, verify everything is working:

```bash
# Check container status
docker-compose ps

# Check backend setup logs
docker-compose logs backend | tail -30

# Verify database migrations
docker-compose exec backend php artisan migrate:status
```

You should see:
- ✅ All containers running
- ✅ Setup completion messages in logs
- ✅ All migrations applied

## Development Workflow

- **Backend**: Code changes are automatically reflected (volume mounted)
- **Frontend**: Vite dev server with hot module replacement
- **Database**: Persistent volume, data survives container restarts

### Viewing Logs

To view Laravel logs in real-time for debugging:

```bash
# Backend logs (including setup messages)
docker-compose logs -f backend

# Frontend logs
docker-compose logs -f frontend

# Database logs
docker-compose logs -f db

# All logs
docker-compose logs -f

# Laravel application logs specifically
docker-compose exec backend tail -f /var/www/html/storage/logs/laravel.log
```

All API requests are automatically logged with method, URL, IP, and response status.

### Stopping the Application

```bash
docker-compose down
```

To remove volumes (clears database):
```bash
docker-compose down -v
```

### Rebuilding Containers

If you make changes to Dockerfiles or need a fresh start:

```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

The entrypoint scripts will automatically run all setup steps again.

## API Endpoints

### Authentication

- `POST /api/register` - Register new user
  - Body: `{ name, email, password, password_confirmation }`
  - Returns: `{ user, token }`

- `POST /api/login` - Login user
  - Body: `{ email, password }`
  - Returns: `{ user, token }`

- `GET /api/user` - Get current authenticated user (requires auth)
  - Returns: `{ id, name, email, ... }`

- `POST /api/logout` - Logout user (requires auth)

### Labels

- `GET /api/labels` - List user's labels (requires auth, paginated)
- `POST /api/labels` - Create new label (requires auth)
  - Body: Address fields, package details, optional `save_from_address`, `save_to_address`
  - Returns: Created label with EasyPost data
- `GET /api/labels/{id}` - Get specific label (requires auth)

### Saved Addresses

- `GET /api/saved-addresses` - List user's saved addresses (requires auth)
  - Returns: Array of saved addresses grouped by type
- `POST /api/saved-addresses` - Save a new address (requires auth)
  - Body: `{ type: 'from'|'to', name, street1, street2?, city, state, zip, label? }`
  - Returns: Created address object
- `DELETE /api/saved-addresses/{id}` - Delete saved address (requires auth)
  - Returns: Success message

> **Note**: Addresses can also be saved automatically when creating a label by including `save_from_address: true` and/or `save_to_address: true` in the label creation request.

## Features

### Current Implementation

✅ User authentication (register, login, logout)  
✅ Generate USPS shipping labels via EasyPost API  
✅ View and print shipping labels  
✅ Save addresses for future use  
✅ Select saved addresses when creating labels  
✅ User-specific label history  
✅ Automatic selection of cheapest USPS rate  
✅ Persistent storage of all labels  

### Address Management

- Save "From" and "To" addresses with custom labels
- Quick selection of saved addresses when creating labels
- Option to save addresses during label creation (even on errors)
- Manage saved addresses from "My Addresses" page

## Assumptions and Design Decisions

### Address Validation
- Only US addresses are accepted (state must be 2 uppercase letters, ZIP must be 5 digits)
- Address verification is not implemented (would use EasyPost Address Verification API in production)
- Street address 2 (apartment, suite, etc.) is optional

### Rate Selection
- Automatically selects the cheapest USPS rate available
- No user selection of service level (would add in production)
- Only USPS carrier is supported (as per requirements)

### Authentication
- Tokens stored in localStorage (prototype approach)
- User data persisted in localStorage for session restoration
- Token validation on page reload via `/api/user` endpoint
- In production, would migrate to httpOnly cookies with CSRF protection

### Error Handling
- Basic error messages returned to frontend
- EasyPost API errors are logged and user-friendly messages displayed
- Validation errors show field-specific messages
- Option to save addresses even when label creation fails

### Package Dimensions
- Weight is required (minimum 0.1 oz)
- Dimensions (length, width, height) are optional
- If dimensions are not provided, EasyPost will estimate

### Security
- All EasyPost API calls are made from backend only (as required)
- User isolation: all queries filtered by `user_id`
- Direct access to another user's resources returns 404
- CORS configured for development (localhost:5173)
- API routes protected with `auth:sanctum` middleware

## Troubleshooting

### Common Issues

**1. "Table not found" errors**
```bash
# Run migrations again
docker-compose exec backend php artisan migrate
```

**2. CORS errors**
- Ensure backend is running on port 8000
- Check `backend/config/cors.php` has correct origins
- Clear config cache: `docker-compose exec backend php artisan config:clear`

**3. Permission errors**
```bash
docker-compose exec backend chmod -R 775 /var/www/html/storage
docker-compose exec backend chmod -R 775 /var/www/html/bootstrap/cache
```

**4. "APP_KEY not set"**
```bash
docker-compose exec backend php artisan key:generate
```

**5. Frontend not loading**
- Check if frontend container is running: `docker-compose ps`
- Check frontend logs: `docker-compose logs frontend`
- Rebuild if needed: `docker-compose up -d --build frontend`

**6. Database connection errors**
- Wait a few seconds after starting containers for MySQL to initialize
- Check database is running: `docker-compose ps db`
- Verify credentials in `backend/.env` match `docker-compose.yml`

## What I'd Do Next

### Security Enhancements
1. **Move authentication to httpOnly cookies** with CSRF protection
   - More secure than localStorage tokens
   - Prevents XSS attacks on token storage
   - Better session management

2. **Implement rate limiting** on API endpoints
   - Prevent abuse and API quota exhaustion
   - Use Laravel's built-in throttle middleware
   - Different limits for authenticated vs anonymous users

3. **Add input sanitization** beyond Laravel's built-in validation
   - HTML entity encoding for user inputs
   - SQL injection protection (Laravel handles this, but extra validation)
   - XSS prevention in API responses

4. **Implement API versioning** for future compatibility
   - `/api/v1/` prefix for current version
   - Allows breaking changes in future versions
   - Maintain backward compatibility

5. **Add request signing/verification** for sensitive operations
   - Verify EasyPost webhooks if implemented
   - Sign critical API requests

### User Experience Improvements
1. **Address autocomplete/verification** using EasyPost Address Verification API
   - Real-time address suggestions
   - Validate addresses before label creation
   - Reduce failed label attempts
   - Improve data quality

2. **Allow users to select shipping service** instead of auto-selecting cheapest
   - Show all available USPS rates
   - Let users choose based on speed vs cost
   - Display delivery time estimates

3. **Support multiple carriers** (FedEx, UPS) in addition to USPS
   - Carrier selection in UI
   - Compare rates across carriers
   - Carrier-specific features

4. **Bulk label generation** for multiple packages
   - Upload CSV with multiple shipments
   - Batch processing with progress indicator
   - Background job processing

5. **Label templates** for frequently used addresses
   - Save common shipment configurations
   - Quick label creation from templates
   - Template management UI

6. **Address book improvements**
   - Edit saved addresses
   - Set default "from" address
   - Address groups/categories
   - Import/export addresses

7. **Better error messages and recovery**
   - More specific error messages from EasyPost
   - Retry mechanisms for transient failures
   - Save draft labels on error

### Technical Improvements
1. **Background jobs (queue)** for label creation
   - Use Laravel queues for async processing
   - Better UX for bulk operations
   - Retry failed jobs automatically
   - Progress tracking for users

2. **Caching** for frequently accessed data
   - Cache saved addresses
   - Cache user profile
   - Redis for session storage
   - Query result caching

3. **Pagination improvements**
   - Infinite scroll for labels list
   - Better pagination controls
   - Filter and sort options
   - Search functionality

4. **Real-time updates** using WebSockets
   - Live label status updates
   - Notification system
   - Real-time collaboration features

5. **Export functionality** (CSV/Excel) for label history
   - Export labels with filters
   - Include tracking information
   - Bulk operations on exported data

6. **Search and filtering** on labels list page
   - Search by tracking number, recipient, date
   - Filter by status, carrier, date range
   - Saved filter presets

7. **API response optimization**
   - Eager loading to prevent N+1 queries
   - Response caching
   - Pagination for large datasets
   - Field selection (sparse fieldsets)

8. **Database optimizations**
   - Additional indexes for common queries
   - Archive old labels to separate table
   - Database query optimization

## Database Schema

### Tables

The following tables are created by migrations:

1. **users** - User accounts (Laravel default)
2. **personal_access_tokens** - Sanctum authentication tokens (Laravel default)
3. **shipment_labels** - Generated shipping labels with EasyPost data
   - Stores from/to addresses, package details, and EasyPost response data
   - Foreign key: `user_id` → `users.id`
4. **saved_addresses** - User's saved from/to addresses
   - Stores reusable addresses with optional labels
   - Foreign key: `user_id` → `users.id`
   - Indexed on `user_id` and `(user_id, type)` for performance
5. **sessions** - Laravel session storage (Laravel default)
6. **cache** - Application cache (Laravel default)
7. **jobs** - Queue jobs (Laravel default)
8. **failed_jobs** - Failed queue jobs (Laravel default)
9. **password_reset_tokens** - Password reset tokens (Laravel default)

### Key Relationships

- `users` 1:N `shipment_labels` (cascade delete)
- `users` 1:N `saved_addresses` (cascade delete)
- `users` 1:N `personal_access_tokens` (cascade delete)

### Migration Files

All migrations are in `backend/database/migrations/`:

- `2014_10_12_000000_create_users_table.php`
- `2014_10_12_100000_create_password_reset_tokens_table.php`
- `2019_01_01_000001_create_jobs_table.php`
- `2019_01_01_000002_create_cache_table.php`
- `2019_08_19_000000_create_failed_jobs_table.php`
- `2019_12_14_000001_create_personal_access_tokens_table.php`
- `2019_12_14_000002_create_sessions_table.php`
- `2024_01_01_000000_create_shipment_labels_table.php`
- `2024_01_02_000000_create_saved_addresses_table.php`

### Migration Order

Migrations are automatically run in chronological order. The key application migrations are:

1. `2024_01_01_000000_create_shipment_labels_table.php` - Creates the main labels table
2. `2024_01_02_000000_create_saved_addresses_table.php` - Creates the saved addresses table

Both depend on the `users` table created by Laravel's default migration.

If you need to reset the database:

```bash
docker-compose exec backend php artisan migrate:fresh
```

⚠️ **Warning**: This will delete all data!

## Notes

- This is a prototype implementation
- Test labels are used (no real charges from EasyPost with test keys)
- Production deployment would require additional security, testing, and infrastructure considerations
- All EasyPost API calls use test mode by default (configured via API key)
- The application persists user sessions across page reloads using localStorage
- All migrations are included and will run automatically with `php artisan migrate`
