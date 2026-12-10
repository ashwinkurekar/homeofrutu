import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const FREE_SHIPPING_THRESHOLD = 2499;
const STANDARD_SHIPPING_FEE = 149;

function getServerSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.VITE_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';
  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
  };
}

function safeTimingEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

async function markOrderPaymentCaptured(
  supabaseAdmin: SupabaseClient,
  params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature?: string;
    method?: string | null;
  }
) {
  const { data: paymentRow, error: payErr } = await supabaseAdmin
    .from('payments')
    .select('id, order_id, user_id, status')
    .eq('razorpay_order_id', params.razorpayOrderId)
    .maybeSingle();

  if (payErr || !paymentRow) {
    throw new Error('Payment record not found for Razorpay order.');
  }

  // Idempotency guard: do not re-process already captured payments
  if (paymentRow.status === 'captured') {
    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, order_status, payment_status')
      .eq('id', paymentRow.order_id)
      .single();
    return { alreadyProcessed: true, order: existingOrder };
  }

  const nowIso = new Date().toISOString();

  const { error: updatePayErr } = await supabaseAdmin
    .from('payments')
    .update({
      razorpay_payment_id: params.razorpayPaymentId,
      razorpay_signature: params.razorpaySignature ?? null,
      method: params.method ?? null,
      status: 'captured',
      verified_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', paymentRow.id)
    .neq('status', 'captured');

  if (updatePayErr) {
    throw new Error('Failed to update payment status.');
  }

  const { data: updatedOrder, error: updateOrdErr } = await supabaseAdmin
    .from('orders')
    .update({
      payment_status: 'paid',
      order_status: 'confirmed',
      updated_at: nowIso,
    })
    .eq('id', paymentRow.order_id)
    .select('id, order_number, order_status, payment_status, total_amount')
    .single();

  if (updateOrdErr) {
    throw new Error('Failed to confirm order after payment capture.');
  }

  // Decrement stock based on order items
  const { data: orderItems } = await supabaseAdmin
    .from('order_items')
    .select('product_id, quantity')
    .eq('order_id', paymentRow.order_id);

  if (orderItems) {
    for (const item of orderItems) {
      if (!item.product_id) continue;
      const { data: prod } = await supabaseAdmin
        .from('products')
        .select('stock_count')
        .eq('id', item.product_id)
        .maybeSingle();

      if (prod && typeof prod.stock_count === 'number') {
        const nextStock = Math.max(0, prod.stock_count - item.quantity);
        const nextStatus =
          nextStock === 0 ? 'Out of Stock' : nextStock <= 8 ? 'Low Stock' : 'In Stock';
        await supabaseAdmin
          .from('products')
          .update({ stock_count: nextStock, stock_status: nextStatus })
          .eq('id', item.product_id);
      }
    }
  }

  // Clear customer's persisted cart after confirmed payment
  await supabaseAdmin.from('cart_items').delete().eq('user_id', paymentRow.user_id);

  return { alreadyProcessed: false, order: updatedOrder };
}

async function startServer() {
  const app = express();

  // Razorpay Webhook MUST read raw JSON bytes before express.json()
  app.post(
    '/api/webhooks/razorpay',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
      try {
        const { webhookSecret } = getRazorpayConfig();
        const supabaseAdmin = getServerSupabaseAdmin();

        if (!webhookSecret || !supabaseAdmin) {
          return res.status(503).json({ error: 'Webhook verification is not configured yet.' });
        }

        const signature = String(req.headers['x-razorpay-signature'] ?? '');
        const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
        const expectedSignature = crypto
          .createHmac('sha256', webhookSecret)
          .update(rawBody)
          .digest('hex');

        if (!safeTimingEqualHex(signature, expectedSignature)) {
          return res.status(400).json({ error: 'Invalid webhook signature.' });
        }

        const event = JSON.parse(rawBody);
        const eventType = event?.event as string | undefined;
        const paymentEntity = event?.payload?.payment?.entity;

        if (!paymentEntity?.order_id) {
          return res.status(200).json({ received: true });
        }

        if (eventType === 'payment.captured') {
          await markOrderPaymentCaptured(supabaseAdmin, {
            razorpayOrderId: paymentEntity.order_id,
            razorpayPaymentId: paymentEntity.id,
            method: paymentEntity.method ?? null,
          });
        } else if (eventType === 'payment.failed') {
          const nowIso = new Date().toISOString();
          const { data: payRow } = await supabaseAdmin
            .from('payments')
            .select('id, order_id, status')
            .eq('razorpay_order_id', paymentEntity.order_id)
            .maybeSingle();

          if (payRow && payRow.status !== 'captured') {
            await supabaseAdmin
              .from('payments')
              .update({
                razorpay_payment_id: paymentEntity.id ?? null,
                status: 'failed',
                failure_reason:
                  paymentEntity.error_description || 'Payment failed at gateway.',
                updated_at: nowIso,
              })
              .eq('id', payRow.id);

            await supabaseAdmin
              .from('orders')
              .update({ payment_status: 'failed', updated_at: nowIso })
              .eq('id', payRow.order_id);
          }
        }

        return res.status(200).json({ received: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Webhook processing failed.';
        return res.status(500).json({ error: message });
      }
    }
  );

  app.use(express.json());

function getPublicClientConfig() {
  return {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL?.trim() ?? '',
    VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '',
  };
}

function serializePublicConfigScript(): string {
  const safeJson = JSON.stringify(getPublicClientConfig())
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `<script>window.__PUBLIC_CONFIG__=${safeJson};</script>`;
}

function injectPublicConfigIntoHtml(html: string): string {
  const scriptTag = serializePublicConfigScript();
  if (html.includes('</head>')) {
    return html.replace('</head>', `${scriptTag}</head>`);
  }
  return `${scriptTag}${html}`;
}

  // Safe public client configuration endpoint (returns browser-safe Supabase URL & anon/publishable key only)
  app.get('/api/public-config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json(getPublicClientConfig());
  });

  // Safe configuration check endpoint (returns booleans only, never exposes secrets)
  app.get('/api/checkout/status', (_req, res) => {
    const rzp = getRazorpayConfig();
    const hasServerSupabase = Boolean(getServerSupabaseAdmin());
    return res.json({
      razorpayConfigured: rzp.isConfigured,
      serverSupabaseConfigured: hasServerSupabase,
      ready: rzp.isConfigured && hasServerSupabase,
    });
  });

  // Server-side order creation + Razorpay order generation
  app.post('/api/checkout/create-order', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      const rzp = getRazorpayConfig();

      if (!supabaseAdmin || !rzp.isConfigured) {
        const missing: string[] = [];
        if (!process.env.VITE_SUPABASE_URL) missing.push('VITE_SUPABASE_URL');
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
        if (!rzp.keyId) missing.push('RAZORPAY_KEY_ID');
        if (!rzp.keySecret) missing.push('RAZORPAY_KEY_SECRET');

        return res.status(503).json({
          code: 'GATEWAY_NOT_CONFIGURED',
          missing,
          message:
            'Online payment gateway is prepared but awaiting server secrets (Razorpay API keys and Supabase service_role key) and database tables.',
        });
      }

      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        return res.status(401).json({ error: 'Authentication required to place an order.' });
      }

      const {
        data: { user },
        error: userErr,
      } = await supabaseAdmin.auth.getUser(token);
      if (userErr || !user) {
        return res.status(401).json({ error: 'Invalid or expired customer session.' });
      }

      const { shipping, items } = req.body as {
        shipping?: {
          recipientName?: string;
          phone?: string;
          addressLine?: string;
          city?: string;
          state?: string;
          pinCode?: string;
          notes?: string;
        };
        items?: Array<{
          productId: string;
          selectedSize: string;
          selectedColorName: string;
          quantity: number;
        }>;
      };

      if (
        !shipping?.recipientName?.trim() ||
        !shipping?.phone?.trim() ||
        !shipping?.addressLine?.trim() ||
        !shipping?.city?.trim() ||
        !shipping?.state?.trim() ||
        !/^\d{6}$/.test(String(shipping?.pinCode ?? '').trim())
      ) {
        return res.status(400).json({ error: 'Complete valid delivery address details are required.' });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Shopping cart is empty.' });
      }

      // Fetch authoritative prices & stock from Supabase `products` table (never trust client prices)
      const productIds = [...new Set(items.map((i) => i.productId))];
      const { data: dbProducts, error: prodErr } = await supabaseAdmin
        .from('products')
        .select('id, sku, name, price, stock_count, is_active')
        .in('id', productIds);

      if (prodErr || !dbProducts || dbProducts.length === 0) {
        return res.status(400).json({ error: 'Unable to validate product pricing from database.' });
      }

      const productMap = new Map(dbProducts.map((p) => [p.id, p]));
      let subtotal = 0;
      const verifiedLines: Array<{
        product_id: string;
        product_name: string;
        sku: string;
        selected_size: string;
        selected_color_name: string;
        unit_price: number;
        quantity: number;
        line_total: number;
      }> = [];

      for (const reqItem of items) {
        const prod = productMap.get(reqItem.productId);
        const qty = Math.max(1, Math.min(20, Number(reqItem.quantity) || 1));
        if (!prod || !prod.is_active) {
          return res.status(400).json({ error: 'One or more products in your bag are unavailable.' });
        }
        if (prod.stock_count < qty) {
          return res.status(409).json({
            error: `Insufficient stock for ${prod.name}. Only ${prod.stock_count} remaining.`,
          });
        }
        const lineTotal = prod.price * qty;
        subtotal += lineTotal;
        verifiedLines.push({
          product_id: prod.id,
          product_name: prod.name,
          sku: prod.sku,
          selected_size: reqItem.selectedSize,
          selected_color_name: reqItem.selectedColorName,
          unit_price: prod.price,
          quantity: qty,
          line_total: lineTotal,
        });
      }

      const shippingFee =
        subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const totalAmount = subtotal + shippingFee;
      const amountPaise = totalAmount * 100;
      const orderNumber = `HR-${new Date().getFullYear()}-${crypto
        .randomInt(100000, 999999)}`;

      // Create Razorpay Order via Razorpay Orders REST API
      const authBasic = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authBasic}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: orderNumber,
          notes: {
            customer_id: user.id,
            order_number: orderNumber,
          },
        }),
      });

      const rzpOrder = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
      if (!rzpRes.ok || !rzpOrder.id) {
        return res.status(502).json({
          error: rzpOrder.error?.description || 'Failed to create Razorpay order.',
        });
      }

      const { data: createdOrder, error: orderErr } = await supabaseAdmin
        .from('orders')
        .insert({
          order_number: orderNumber,
          user_id: user.id,
          shipping_name: shipping.recipientName.trim(),
          shipping_phone: shipping.phone.trim(),
          shipping_address: shipping.addressLine.trim(),
          shipping_city: shipping.city.trim(),
          shipping_state: shipping.state.trim(),
          shipping_pin_code: String(shipping.pinCode ?? '').trim(),
          notes: shipping.notes?.trim() || '',
          subtotal,
          shipping_fee: shippingFee,
          total_amount: totalAmount,
          order_status: 'pending_payment',
          payment_status: 'pending',
        })
        .select('id, order_number')
        .single();

      if (orderErr || !createdOrder) {
        return res.status(500).json({ error: 'Failed to create pending order record.' });
      }

      await supabaseAdmin.from('order_items').insert(
        verifiedLines.map((line) => ({
          order_id: createdOrder.id,
          ...line,
        }))
      );

      await supabaseAdmin.from('payments').insert({
        order_id: createdOrder.id,
        user_id: user.id,
        provider: 'razorpay',
        razorpay_order_id: rzpOrder.id,
        amount_paise: amountPaise,
        currency: 'INR',
        status: 'created',
      });

      return res.json({
        orderId: createdOrder.id,
        orderNumber: createdOrder.order_number,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: rzp.keyId,
        amountPaise,
        currency: 'INR',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Checkout initialization failed.';
      return res.status(500).json({ error: message });
    }
  });

  // Server-side Razorpay signature verification
  app.post('/api/checkout/verify-payment', async (req, res) => {
    try {
      const supabaseAdmin = getServerSupabaseAdmin();
      const rzp = getRazorpayConfig();

      if (!supabaseAdmin || !rzp.isConfigured) {
        return res.status(503).json({ error: 'Payment verification is not configured.' });
      }

      const authHeader = req.headers.authorization ?? '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        return res.status(401).json({ error: 'Authentication required.' });
      }

      const {
        data: { user },
        error: userErr,
      } = await supabaseAdmin.auth.getUser(token);
      if (userErr || !user) {
        return res.status(401).json({ error: 'Invalid session.' });
      }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body as {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
      };

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: 'Missing Razorpay verification fields.' });
      }

      const expectedSignature = crypto
        .createHmac('sha256', rzp.keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (!safeTimingEqualHex(razorpay_signature, expectedSignature)) {
        return res.status(400).json({ error: 'Payment signature verification failed.' });
      }

      const { data: payOwner } = await supabaseAdmin
        .from('payments')
        .select('user_id')
        .eq('razorpay_order_id', razorpay_order_id)
        .maybeSingle();

      if (!payOwner || payOwner.user_id !== user.id) {
        return res.status(403).json({ error: 'Order ownership mismatch.' });
      }

      const result = await markOrderPaymentCaptured(supabaseAdmin, {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      return res.json({
        verified: true,
        alreadyProcessed: result.alreadyProcessed,
        orderNumber: result.order?.order_number,
        order: result.order,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Payment verification error.';
      return res.status(500).json({ error: message });
    }
  });

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (
        req.method !== 'GET' ||
        req.originalUrl.startsWith('/api/') ||
        (path.extname(req.path) && !req.path.endsWith('.html'))
      ) {
        return next();
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        const html = injectPublicConfigIntoHtml(transformed);
        res.status(200).set({
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store',
        });
        return res.send(html);
      } catch (err) {
        if (err instanceof Error) {
          vite.ssrFixStacktrace(err);
        }
        return next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        const template = fs.readFileSync(indexPath, 'utf8');
        const html = injectPublicConfigIntoHtml(template);
        res.status(200).set({
          'Content-Type': 'text/html',
          'Cache-Control': 'no-store',
        });
        res.send(html);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HOUSE OF RUTU server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
