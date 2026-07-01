#!/bin/bash

DB_HOST="localhost"
DB_PORT="6666"
DB_ADMIN_USER="user"
ADMIN_DB_NAME="postgres"
NEW_DB_NAME="production_warehouse"

read -s -p "Enter password for PostgreSQL user '$DB_ADMIN_USER': " DB_ADMIN_PASSWORD
echo

echo "Attempting to connect to PostgreSQL on $DB_HOST:$DB_PORT as user '$DB_ADMIN_USER'..."

DB_EXISTS_CHECK_COMMAND="SELECT 1 FROM pg_database WHERE datname = '$NEW_DB_NAME'"
DB_EXISTS=$(PGPASSWORD="$DB_ADMIN_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_ADMIN_USER" -d "$ADMIN_DB_NAME" -tAc "$DB_EXISTS_CHECK_COMMAND" 2>/dev/null)

if [ "$DB_EXISTS" = "1" ]; then
  echo "Database '$NEW_DB_NAME' already exists. No action taken."
else
  echo "Database '$NEW_DB_NAME' does not exist. Attempting to create..."
  CREATE_DB_COMMAND="CREATE DATABASE \"$NEW_DB_NAME\";"

  PGPASSWORD="$DB_ADMIN_PASSWORD" psql -h "$DB_HOST" \
                                     -p "$DB_PORT" \
                                     -U "$DB_ADMIN_USER" \
                                     -d "$ADMIN_DB_NAME" \
                                     -v ON_ERROR_STOP=1 \
                                     -c "$CREATE_DB_COMMAND"

  if [ $? -eq 0 ]; then
    echo "Database '$NEW_DB_NAME' created successfully!"
  else
    echo "ERROR: Failed to create database '$NEW_DB_NAME'."
    unset PGPASSWORD
    exit 1
  fi
fi

unset PGPASSWORD
echo "Script finished."