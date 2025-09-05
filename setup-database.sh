#!/bin/bash

# Database setup script for Oriane App
# Make sure PostgreSQL is running and environment variables are set

set -e

echo "🏗️  Setting up Oriane App database..."

# Check if environment variables are set
if [[ -z "$NUXT_APP_DB_HOST" ]]; then
    echo "❌ Error: Environment variables not set. Make sure to source your .env file or set them manually."
    echo "Required variables: NUXT_APP_DB_HOST, NUXT_APP_DB_PORT, NUXT_APP_DB_NAME, NUXT_APP_DB_USER, NUXT_APP_DB_PASSWORD"
    exit 1
fi

# Database connection parameters
DB_HOST=${NUXT_APP_DB_HOST:-localhost}
DB_PORT=${NUXT_APP_DB_PORT:-5432}
DB_NAME=${NUXT_APP_DB_NAME}
DB_USER=${NUXT_APP_DB_USER}

echo "📡 Connecting to database: $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"

# Set PGPASSWORD for non-interactive connection
export PGPASSWORD="$NUXT_APP_DB_PASSWORD"

# Check if database is accessible
if ! psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c '\q' 2>/dev/null; then
    echo "❌ Error: Cannot connect to database. Make sure PostgreSQL is running and credentials are correct."
    exit 1
fi

echo "✅ Database connection successful"

# Create tables in the correct order (due to foreign key dependencies)
echo "📋 Creating database tables..."

tables=(
    "organizations.sql"
    "users.sql" 
    "credit_balances.sql"
    "api_keys.sql"
    "chats.sql"
    "chat_results.sql" 
    "transaction_types.sql"
    "credit_transactions.sql"
)

for table in "${tables[@]}"; do
    echo "   Creating table from $table..."
    if psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "server/database/tables/$table" -q; then
        echo "   ✅ $table created successfully"
    else
        echo "   ❌ Failed to create table from $table"
        exit 1
    fi
done

echo "🎉 Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure all environment variables are configured in your .env file"
echo "2. Start the application with: bun run dev"
echo "3. The application should now connect to the database successfully"
