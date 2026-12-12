<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Payment;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class MidtransService
{
    public function serverKey(): string
    {
        return (string) config('services.midtrans.server_key', '');
    }

    public function isProduction(): bool
    {
        return (bool) config('services.midtrans.is_production', false);
    }

    public function snapEndpoint(): string
    {
        return $this->isProduction()
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
    }

    public function coreBaseUrl(): string
    {
        return $this->isProduction()
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';
    }

    public function createSnapTransaction(Booking $booking, Payment $payment, array $customerInfo, string $itemName): array
    {
        $serverKey = $this->serverKey();
        if ($serverKey === '') {
            throw new RuntimeException('Konfigurasi MIDTRANS_SERVER_KEY belum tersedia di server.');
        }

        $grossAmount = (int) round((float) $payment->amount);
        $finishBase = rtrim((string) config('services.midtrans.finish_redirect_url', 'https://tripstay.me/payment-success'), '/');
        $overrideUrl = trim((string) config('services.midtrans.override_notification_url', ''));

        $payload = [
            'transaction_details' => [
                'order_id' => $payment->midtrans_order_id,
                'gross_amount' => $grossAmount,
            ],
            'item_details' => [
                [
                    'id' => Str::limit($booking->booking_code, 48, ''),
                    'price' => $grossAmount,
                    'quantity' => 1,
                    'name' => Str::limit($itemName, 48, ''),
                ],
            ],
            'customer_details' => [
                'first_name' => Str::limit((string) ($customerInfo['name'] ?? 'Traveler TripStay'), 50, ''),
                'email' => (string) ($customerInfo['email'] ?? 'traveler@tripstay.me'),
                'phone' => (string) ($customerInfo['phone'] ?? '081200000000'),
            ],
            'callbacks' => [
                'finish' => $finishBase . '/' . $booking->id,
            ],
            'credit_card' => [
                'secure' => true,
            ],
        ];

        $headers = [
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ];
        if ($overrideUrl !== '') {
            // Isolate TripStay webhooks without altering dashboard global URLs.
            $headers['X-Override-Notification'] = $overrideUrl;
        }

        $response = Http::withBasicAuth($serverKey, '')
            ->withHeaders($headers)
            ->timeout(15)
            ->post($this->snapEndpoint(), $payload);

        if (!$response->successful()) {
            $body = $response->json();
            $msg = is_array($body) && !empty($body['error_messages'])
                ? implode('; ', (array) $body['error_messages'])
                : ('Midtrans Snap HTTP ' . $response->status());
            throw new RuntimeException('Gagal membuat transaksi Midtrans: ' . $msg);
        }

        $data = $response->json();
        if (empty($data['token']) || empty($data['redirect_url'])) {
            throw new RuntimeException('Respons Midtrans Snap tidak memuat token atau redirect_url.');
        }

        return [
            'token' => (string) $data['token'],
            'redirect_url' => (string) $data['redirect_url'],
        ];
    }

    public function verifySignature(array $payload): bool
    {
        $serverKey = $this->serverKey();
        $signatureKey = (string) ($payload['signature_key'] ?? '');
        if ($serverKey === '' || $signatureKey === '') {
            return false;
        }

        $orderId = (string) ($payload['order_id'] ?? '');
        $statusCode = (string) ($payload['status_code'] ?? '');
        // Hash raw gross_amount string from Midtrans; reformatting breaks SHA-512 match.
        $grossAmountRaw = (string) ($payload['gross_amount'] ?? '');
        $expected = hash('sha512', $orderId . $statusCode . $grossAmountRaw . $serverKey);

        return hash_equals($expected, $signatureKey);
    }

    public function getTransactionStatus(string $orderId): array
    {
        $serverKey = $this->serverKey();
        if ($serverKey === '') {
            throw new RuntimeException('Konfigurasi MIDTRANS_SERVER_KEY belum tersedia di server.');
        }

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(15)
            ->get($this->coreBaseUrl() . '/v2/' . urlencode($orderId) . '/status');

        if (!$response->successful()) {
            throw new RuntimeException('Gagal memeriksa status Midtrans: HTTP ' . $response->status());
        }

        return (array) $response->json();
    }

    public function syncPaymentFromMidtransData(Payment $payment, array $data): Payment
    {
        return DB::transaction(function () use ($payment, $data) {
            $lockedPayment = Payment::lockForUpdate()->findOrFail($payment->id);
            $booking = Booking::lockForUpdate()->findOrFail($lockedPayment->booking_id);

            $trxStatus = (string) ($data['transaction_status'] ?? $lockedPayment->transaction_status);
            $fraudStatus = $data['fraud_status'] ?? $lockedPayment->fraud_status;
            $paymentType = $data['payment_type'] ?? $lockedPayment->payment_type;
            $trxId = $data['transaction_id'] ?? $lockedPayment->midtrans_transaction_id;
            $trxTime = !empty($data['settlement_time'])
                ? Carbon::parse($data['settlement_time'])
                : (!empty($data['transaction_time']) ? Carbon::parse($data['transaction_time']) : $lockedPayment->payment_time);

            $mappedPaymentStatus = $lockedPayment->status;
            $mappedBookingStatus = $booking->status;

            if ($trxStatus === 'settlement' || ($trxStatus === 'capture' && $fraudStatus !== 'challenge')) {
                $mappedPaymentStatus = 'paid';
                if ($booking->status === 'pending') {
                    $mappedBookingStatus = 'confirmed';
                }
            } elseif (in_array($trxStatus, ['refund', 'partial_refund'], true)) {
                $mappedPaymentStatus = 'refunded';
            } elseif (in_array($trxStatus, ['expire', 'cancel', 'deny'], true)) {
                // Monotonic guard: never let late cancel/expire overwrite an already paid payment.
                if ($lockedPayment->status !== 'paid') {
                    $mappedPaymentStatus = 'failed';
                }
            }

            if ($lockedPayment->status === 'paid' && $mappedPaymentStatus === 'pending') {
                $mappedPaymentStatus = 'paid';
            }

            $updates = [
                'midtrans_transaction_id' => $trxId ?: $lockedPayment->midtrans_transaction_id,
                'payment_type' => $paymentType ?: $lockedPayment->payment_type,
                'status' => $mappedPaymentStatus,
                'fraud_status' => $fraudStatus,
                'payment_time' => $trxTime,
            ];

            if (!($lockedPayment->status === 'paid' && in_array($trxStatus, ['pending', 'expire', 'cancel', 'deny'], true))) {
                $updates['transaction_status'] = $trxStatus;
            }
            if ($mappedPaymentStatus === 'paid' && !$lockedPayment->pay_date) {
                $updates['pay_date'] = $trxTime ?: now();
            }

            $lockedPayment->update($updates);

            if ($mappedBookingStatus !== $booking->status) {
                $booking->update(['status' => $mappedBookingStatus]);
            }

            return $lockedPayment->fresh('booking');
        });
    }
}
