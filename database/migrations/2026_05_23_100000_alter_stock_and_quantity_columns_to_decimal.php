<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement('ALTER TABLE products MODIFY stock DECIMAL(12,2) NOT NULL DEFAULT 0');
            DB::statement('ALTER TABLE transaction_details MODIFY quantity DECIMAL(10,2) NOT NULL');
        } elseif ($driver === 'pgsql') {
            DB::statement('ALTER TABLE products ALTER COLUMN stock TYPE numeric(12,2) USING stock::numeric');
            DB::statement('ALTER TABLE transaction_details ALTER COLUMN quantity TYPE numeric(10,2) USING quantity::numeric');
        } else {
            // For SQLite and other drivers, Doctrine DBAL may be needed to change column types.
            // If your database does not support direct ALTER COLUMN type changes, install doctrine/dbal or recreate tables manually.
        }
    }

    public function down(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'mysql' || $driver === 'mariadb') {
            DB::statement('ALTER TABLE products MODIFY stock INT NOT NULL DEFAULT 0');
            DB::statement('ALTER TABLE transaction_details MODIFY quantity INT NOT NULL');
        } elseif ($driver === 'pgsql') {
            DB::statement('ALTER TABLE products ALTER COLUMN stock TYPE integer USING floor(stock)');
            DB::statement('ALTER TABLE transaction_details ALTER COLUMN quantity TYPE integer USING floor(quantity)');
        }
    }
};
