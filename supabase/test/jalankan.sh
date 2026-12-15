#!/bin/sh
# Menguji migrasi + keamanan di PostgreSQL lokal (port 5433, socket /tmp)
cd "$(dirname "$0")/.."
P="psql -h /tmp -p 5433 -U postgres -q"
$P -c "drop database if exists t" 2>/dev/null; $P -c "create database t"
$P -d t -v ON_ERROR_STOP=1 -f test/stub_supabase.sql
for f in migrations/*.sql; do $P -d t -v ON_ERROR_STOP=1 -f "$f" 2>&1 | grep -v NOTICE; done
$P -d t -f test/uji_keamanan.sql 2>&1
