<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TransactionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Transaction::with(['user', 'customer', 'details.product']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('date_from')) {
            $query->whereDate('transaction_date', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('transaction_date', '<=', $request->date_to);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('invoice_number', 'like', "%{$search}%");
        }

        $transactions = $query->latest()->paginate($request->get('per_page', 20));
        return response()->json($transactions);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => 'nullable|exists:customers,id',
            'payment_method' => 'required|in:cash,transfer,qris',
            'payment_amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.01',
        ]);

        $invoiceNumber = 'INV-' . date('Ymd') . '-' . strtoupper(Str::random(6));

        $totalAmount = 0;
        $items = [];

        DB::beginTransaction();
        try {
            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    return response()->json([
                        'message' => "Stok {$product->name} tidak mencukupi. Tersedia: {$product->stock}",
                    ], 422);
                }

                $subtotal = $product->price * $item['quantity'];
                $totalAmount += $subtotal;

                $items[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                    'subtotal' => $subtotal,
                ];

                $product->decrement('stock', $item['quantity']);
            }

            $paymentAmount = (float) $validated['payment_amount'];
            $changeAmount = max(0, $paymentAmount - $totalAmount);

            if ($paymentAmount < $totalAmount) {
                return response()->json([
                    'message' => 'Pembayaran kurang dari total belanja',
                ], 422);
            }

            $transaction = Transaction::create([
                'user_id' => $request->user()->id,
                'customer_id' => $validated['customer_id'] ?? null,
                'invoice_number' => $invoiceNumber,
                'total_amount' => $totalAmount,
                'payment_amount' => $paymentAmount,
                'change_amount' => $changeAmount,
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'notes' => $validated['notes'] ?? null,
                'transaction_date' => Carbon::today(),
            ]);

            $transaction->details()->createMany($items);

            DB::commit();

            $transaction->load(['user', 'customer', 'details.product']);

            return response()->json($transaction, 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Transaksi gagal: ' . $e->getMessage()], 500);
        }
    }

    public function show(Transaction $transaction): JsonResponse
    {
        $transaction->load(['user', 'customer', 'details.product']);
        return response()->json($transaction);
    }

    public function destroy(Transaction $transaction): JsonResponse
    {
        DB::beginTransaction();
        try {
            foreach ($transaction->details as $detail) {
                $detail->product->increment('stock', $detail->quantity);
            }

            $transaction->details()->delete();
            $transaction->delete();

            DB::commit();
            return response()->json(['message' => 'Transaksi berhasil dibatalkan']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal membatalkan transaksi'], 500);
        }
    }

    public function report(Request $request): JsonResponse
    {
        $period = $request->get('period', 'month');
        $now = Carbon::now();

        $dateRange = match ($period) {
            'today' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'week' => [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()],
            'month' => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
            'year' => [$now->copy()->startOfYear(), $now->copy()->endOfYear()],
            default => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
        };

        $query = Transaction::where('status', 'completed')
            ->whereBetween('created_at', $dateRange);

        $totalRevenue = (float) $query->sum('total_amount');
        $totalTransactions = $query->count();

        $paymentMethodStats = Transaction::where('status', 'completed')
            ->whereBetween('created_at', $dateRange)
            ->groupBy('payment_method')
            ->select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(total_amount) as total'))
            ->get();

        $dailyRevenue = Transaction::where('status', 'completed')
            ->whereBetween('created_at', $dateRange)
            ->groupBy(DB::raw('DATE(created_at)'))
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(total_amount) as revenue'), DB::raw('COUNT(*) as count'))
            ->orderBy('date')
            ->get();

        return response()->json([
            'total_revenue' => $totalRevenue,
            'total_transactions' => $totalTransactions,
            'payment_method_stats' => $paymentMethodStats,
            'daily_revenue' => $dailyRevenue,
        ]);
    }
}
