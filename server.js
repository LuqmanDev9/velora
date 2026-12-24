
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pg from 'pg';

const { Pool } = pg;

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('Configure a secure JWT_SECRET');
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(helmet());

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300
}));

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20
});

const route = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

function fail(status, message) {
    const error = new Error(message);
    error.status = status;
    throw error;
}

function text(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function validPrice(value) {
    return /^[0-9]{1,10}(\.[0-9]{1,2})?$/.test(
        String(value)
    ) && Number(value) > 0;
}

function validStock(value) {
    return Number.isInteger(value) &&
        value >= 0 && value <= 2147483647;
}

function validQuantity(value) {
    return Number.isInteger(value) &&
        value >= 1 && value <= 100;
}

function validId(value) {
    return Number.isInteger(value) &&
        value > 0 && value <= 2147483647;
}

async function transaction(fn) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const result = await fn(client);

        await client.query('COMMIT');

        return result;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
}

// ==========================================
// AUTHENTICATION
// ==========================================

const authenticate = route(async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
        fail(401, 'Authentication required');
    }

    let decoded;

    try {
        decoded = jwt.verify(
            authorization.slice(7),
            JWT_SECRET,
            { algorithms: ['HS256'] }
        );
    } catch {
        fail(401, 'Invalid or expired token');
    }

    const result = await pool.query(
        `SELECT id, name, email, role
         FROM "User"
         WHERE id = $1`,
        [decoded.id]
    );

    if (!result.rows[0]) {
        fail(401, 'User not found');
    }

    req.user = result.rows[0];

    next();
});

function adminOnly(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Admin access required'
        });
    }

    next();
}

function createToken(user) {
    return jwt.sign(
        { id: user.id },
        JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: '1h'
        }
    );
}

// ==========================================
// HOME
// ==========================================

app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to VELORA Backend',
        status: 'running'
    });
});

app.get('/about', (req, res) => {
    res.json({
        message: 'VELORA is a luxury perfume store'
    });
});

// ==========================================
// REGISTER
// ==========================================

app.post('/auth/register', authLimiter, route(async (req, res) => {
    const name = text(req.body.name);
    const email = text(req.body.email).toLowerCase();
    const password = req.body.password;

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail(400, 'Valid name and email required');
    }

    if (
        typeof password !== 'string' ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        fail(400, 'Password must be at least 8 characters and at most 72 bytes');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await pool.query(
        `INSERT INTO "User"
        (name, email, password, role)
        VALUES ($1, $2, $3, 'customer')
        RETURNING id, name, email, role`,
        [name, email, hashedPassword]
    );

    const user = result.rows[0];

    res.status(201).json({
        message: 'Registration successful',
        token: createToken(user),
        user
    });
}));

// ==========================================
// LOGIN
// ==========================================

app.post('/auth/login', authLimiter, route(async (req, res) => {
    const email = text(req.body.email).toLowerCase();
    const password = req.body.password;

    if (!email || typeof password !== 'string') {
        fail(400, 'Email and password required');
    }

    const result = await pool.query(
        `SELECT * FROM "User" WHERE email = $1`,
        [email]
    );

    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
        fail(401, 'Invalid email or password');
    }

    res.json({
        message: 'Login successful',
        token: createToken(user),
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
}));

app.get('/auth/me', authenticate, (req, res) => {
    res.json(req.user);
});

// ==========================================
// GET PRODUCTS
// ==========================================

app.get('/products', route(async (req, res) => {
    const {
        search,
        category,
        brand,
        minPrice,
        maxPrice,
        sort
    } = req.query;

    const conditions = [];
    const values = [];

    function add(condition, value) {
        values.push(value);
        conditions.push(
            condition.replaceAll('?', `$${values.length}`)
        );
    }

    if (search) {
        add(
            '(name ILIKE ? OR brand ILIKE ? OR description ILIKE ?)',
            `%${String(search)}%`
        );
    }

    if (category && category !== 'All') {
        add('LOWER(category) = LOWER(?)', String(category));
    }

    if (brand && brand !== 'All') {
        add('LOWER(brand) = LOWER(?)', String(brand));
    }

    if (minPrice !== undefined) {
        if (!validPrice(minPrice) && String(minPrice) !== '0') {
            fail(400, 'Invalid minimum price');
        }

        add('price >= ?', minPrice);
    }

    if (maxPrice !== undefined) {
        if (!validPrice(maxPrice)) {
            fail(400, 'Invalid maximum price');
        }

        add('price <= ?', maxPrice);
    }

    const sorting = {
        'price-asc': 'price ASC',
        'price-desc': 'price DESC',
        'name': 'name ASC',
        'newest': '"createdAt" DESC'
    };

    const orderBy = Object.hasOwn(sorting, sort)
        ? sorting[sort]
        : '"createdAt" DESC';

    const where = conditions.length
        ? `WHERE ${conditions.join(' AND ')}`
        : '';

    const result = await pool.query(
        `SELECT * FROM "Product"
         ${where}
         ORDER BY ${orderBy}`,
        values
    );

    res.json(result.rows);
}));

// ==========================================
// GET SINGLE PRODUCT
// ==========================================

app.get('/products/:slug', route(async (req, res) => {
    const result = await pool.query(
        `SELECT * FROM "Product" WHERE slug = $1`,
        [req.params.slug]
    );

    if (!result.rows[0]) {
        fail(404, 'Product not found');
    }

    res.json(result.rows[0]);
}));

// ==========================================
// CREATE PRODUCT — ADMIN
// ==========================================

app.post('/products', authenticate, adminOnly, route(async (req, res) => {
    const {
        name,
        slug,
        brand,
        description,
        price,
        category,
        image,
        stock = 0
    } = req.body;

    const fields = [
        name, slug, brand,
        description, category, image
    ].map(text);

    if (fields.some(value => !value)) {
        fail(400, 'All product fields are required');
    }

    if (!validPrice(price) || !validStock(stock)) {
        fail(400, 'Invalid price or stock');
    }

    const result = await pool.query(
        `INSERT INTO "Product"
         (name, slug, brand, description,
          price, category, image, stock,
          "createdAt", "updatedAt")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW())
         RETURNING *`,
        [
            fields[0],
            fields[1],
            fields[2],
            fields[3],
            String(price),
            fields[4],
            fields[5],
            stock
        ]
    );

    res.status(201).json(result.rows[0]);
}));

// ==========================================
// UPDATE PRODUCT — ADMIN
// ==========================================

app.patch('/products/:slug', authenticate, adminOnly, route(async (req, res) => {
    const allowed = [
        'name',
        'slug',
        'brand',
        'description',
        'price',
        'category',
        'image',
        'stock'
    ];

    const updates = [];
    const values = [];

    for (const field of allowed) {
        if (req.body[field] === undefined) continue;

        let value = req.body[field];

        if (field === 'price') {
            if (!validPrice(value)) {
                fail(400, 'Invalid price');
            }

            value = String(value);

        } else if (field === 'stock') {
            if (!validStock(value)) {
                fail(400, 'Invalid stock');
            }

        } else {
            value = text(value);

            if (!value) {
                fail(400, `Invalid ${field}`);
            }
        }

        values.push(value);
        updates.push(`"${field}" = $${values.length}`);
    }

    if (!updates.length) {
        fail(400, 'No valid fields to update');
    }

    values.push(req.params.slug);

    const result = await pool.query(
        `UPDATE "Product"
         SET ${updates.join(', ')},
             "updatedAt" = NOW()
         WHERE slug = $${values.length}
         RETURNING *`,
        values
    );

    if (!result.rows[0]) {
        fail(404, 'Product not found');
    }

    res.json(result.rows[0]);
}));

// ==========================================
// DELETE PRODUCT — ADMIN
// ==========================================

app.delete('/products/:slug', authenticate, adminOnly, route(async (req, res) => {
    await transaction(async client => {
        const result = await client.query(
            `DELETE FROM "Product"
             WHERE slug = $1
             RETURNING id`,
            [req.params.slug]
        );

        if (!result.rows[0]) {
            fail(404, 'Product not found');
        }

        await client.query(
            `DELETE FROM "CartItem"
             WHERE "productId" = $1`,
            [result.rows[0].id]
        );
    });

    res.json({
        message: 'Product deleted successfully'
    });
}));

// ==========================================
// GET SHOPPING CART
// ==========================================

app.get('/cart', authenticate, route(async (req, res) => {
    const result = await pool.query(
        `SELECT
            c.id AS "cartItemId",
            c.quantity,
            p.id AS "productId",
            p.name,
            p.slug,
            p.brand,
            p.price,
            p.image,
            p.stock,
            p.price * c.quantity AS subtotal
         FROM "CartItem" c
         JOIN "Product" p
            ON p.id = c."productId"
         WHERE c."userId" = $1
         ORDER BY c.id`,
        [req.user.id]
    );

    const total = await pool.query(
        `SELECT COALESCE(
            SUM(p.price * c.quantity), 0
         ) AS total
         FROM "CartItem" c
         JOIN "Product" p
            ON p.id = c."productId"
         WHERE c."userId" = $1`,
        [req.user.id]
    );

    res.json({
        items: result.rows,
        total: total.rows[0].total
    });
}));

// ==========================================
// ADD PRODUCT TO CART
// ==========================================

app.post('/cart', authenticate, route(async (req, res) => {
    const { productId, quantity = 1 } = req.body;

    if (!validId(productId) || !validQuantity(quantity)) {
        fail(400, 'Invalid product or quantity');
    }

    const item = await transaction(async client => {
        await client.query(
            `SELECT id FROM "User"
             WHERE id = $1 FOR UPDATE`,
            [req.user.id]
        );

        const product = await client.query(
            `SELECT id, stock FROM "Product"
             WHERE id = $1 FOR UPDATE`,
            [productId]
        );

        if (!product.rows[0]) {
            fail(404, 'Product not found');
        }

        const existing = await client.query(
            `SELECT quantity FROM "CartItem"
             WHERE "userId" = $1
             AND "productId" = $2`,
            [req.user.id, productId]
        );

        const newQuantity =
            (existing.rows[0]?.quantity || 0) + quantity;

        if (
            newQuantity > product.rows[0].stock ||
            newQuantity > 100
        ) {
            fail(400, 'Insufficient stock or quantity limit exceeded');
        }

        const result = await client.query(
            `INSERT INTO "CartItem"
             ("userId", "productId", quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT ("userId", "productId")
             DO UPDATE SET quantity = EXCLUDED.quantity
             RETURNING *`,
            [req.user.id, productId, newQuantity]
        );

        return result.rows[0];
    });

    res.status(201).json(item);
}));

// ==========================================
// UPDATE CART QUANTITY
// ==========================================

app.patch('/cart/:productId', authenticate, route(async (req, res) => {
    const productId = Number(req.params.productId);
    const { quantity } = req.body;

    if (!validId(productId) || !validQuantity(quantity)) {
        fail(400, 'Invalid product or quantity');
    }

    const item = await transaction(async client => {
        await client.query(
            `SELECT id FROM "User"
             WHERE id = $1 FOR UPDATE`,
            [req.user.id]
        );

        const product = await client.query(
            `SELECT stock FROM "Product"
             WHERE id = $1 FOR UPDATE`,
            [productId]
        );

        if (!product.rows[0]) {
            fail(404, 'Product not found');
        }

        if (quantity > product.rows[0].stock) {
            fail(400, 'Insufficient stock');
        }

        const result = await client.query(
            `UPDATE "CartItem"
             SET quantity = $1
             WHERE "userId" = $2
             AND "productId" = $3
             RETURNING *`,
            [quantity, req.user.id, productId]
        );

        if (!result.rows[0]) {
            fail(404, 'Cart item not found');
        }

        return result.rows[0];
    });

    res.json(item);
}));

// ==========================================
// REMOVE CART ITEM
// ==========================================

app.delete('/cart/:productId', authenticate, route(async (req, res) => {
    const productId = Number(req.params.productId);

    if (!validId(productId)) {
        fail(400, 'Invalid product ID');
    }

    await transaction(async client => {
        await client.query(
            `SELECT id FROM "User"
             WHERE id = $1 FOR UPDATE`,
            [req.user.id]
        );

        await client.query(
            `DELETE FROM "CartItem"
             WHERE "userId" = $1
             AND "productId" = $2`,
            [req.user.id, productId]
        );
    });

    res.json({
        message: 'Item removed from cart'
    });
}));

// ==========================================
// CLEAR CART
// ==========================================

app.delete('/cart', authenticate, route(async (req, res) => {
    await transaction(async client => {
        await client.query(
            `SELECT id FROM "User"
             WHERE id = $1 FOR UPDATE`,
            [req.user.id]
        );

        await client.query(
            `DELETE FROM "CartItem"
             WHERE "userId" = $1`,
            [req.user.id]
        );
    });

    res.json({
        message: 'Cart cleared'
    });
}));

// ==========================================
// CHECKOUT
// ==========================================

app.post('/orders', authenticate, route(async (req, res) => {
    const address = text(req.body.address);
    const phone = text(req.body.phone);

    if (!address || !phone) {
        fail(400, 'Address and phone are required');
    }

    const order = await transaction(async client => {
        await client.query(
            `SELECT id FROM "User"
             WHERE id = $1 FOR UPDATE`,
            [req.user.id]
        );

        const cart = await client.query(
            `SELECT
                c."productId",
                c.quantity,
                p.name,
                p.price,
                p.stock
             FROM "CartItem" c
             JOIN "Product" p
                ON p.id = c."productId"
             WHERE c."userId" = $1
             ORDER BY p.id
             FOR UPDATE OF p`,
            [req.user.id]
        );

        if (!cart.rows.length) {
            fail(400, 'Your cart is empty');
        }

        for (const item of cart.rows) {
            if (
                item.quantity <= 0 ||
                item.quantity > item.stock
            ) {
                fail(409, `Insufficient stock for ${item.name}`);
            }
        }

        const created = await client.query(
            `INSERT INTO "Order"
             ("userId", total, status, address, phone)
             SELECT $1,
                    SUM(p.price * c.quantity),
                    'pending',
                    $2,
                    $3
             FROM "CartItem" c
             JOIN "Product" p
                ON p.id = c."productId"
             WHERE c."userId" = $1
             RETURNING *`,
            [req.user.id, address, phone]
        );

        const order = created.rows[0];

        for (const item of cart.rows) {
            await client.query(
                `INSERT INTO "OrderItem"
                 ("orderId", "productId",
                  name, quantity, price)
                 VALUES ($1,$2,$3,$4,$5)`,
                [
                    order.id,
                    item.productId,
                    item.name,
                    item.quantity,
                    item.price
                ]
            );

            const updated = await client.query(
                `UPDATE "Product"
                 SET stock = stock - $1,
                     "updatedAt" = NOW()
                 WHERE id = $2 AND stock >= $1
                 RETURNING id`,
                [item.quantity, item.productId]
            );

            if (!updated.rowCount) {
                fail(409, 'Insufficient stock');
            }
        }

        await client.query(
            `DELETE FROM "CartItem"
             WHERE "userId" = $1`,
            [req.user.id]
        );

        return order;
    });

    res.status(201).json({
        message: 'Order placed successfully',
        order
    });
}));

// ==========================================
// CUSTOMER ORDER HISTORY
// ==========================================

app.get('/orders', authenticate, route(async (req, res) => {
    const result = await pool.query(
        `SELECT o.*,
            COALESCE(
                (
                    SELECT json_agg(
                        json_build_object(
                            'id', i.id,
                            'productId', i."productId",
                            'name', i.name,
                            'quantity', i.quantity,
                            'price', i.price::text
                        )
                    )
                    FROM "OrderItem" i
                    WHERE i."orderId" = o.id
                ),
                '[]'::json
            ) AS items
         FROM "Order" o
         WHERE o."userId" = $1
         ORDER BY o."createdAt" DESC`,
        [req.user.id]
    );

    res.json(result.rows);
}));

// ==========================================
// GET INDIVIDUAL ORDER
// ==========================================

app.get('/orders/:id', authenticate, route(async (req, res) => {
    const orderId = Number(req.params.id);

    if (!validId(orderId)) {
        fail(400, 'Invalid order ID');
    }

    const result = await pool.query(
        `SELECT * FROM "Order"
         WHERE id = $1
         AND ("userId" = $2 OR $3 = 'admin')`,
        [orderId, req.user.id, req.user.role]
    );

    if (!result.rows[0]) {
        fail(404, 'Order not found');
    }

    const items = await pool.query(
        `SELECT * FROM "OrderItem"
         WHERE "orderId" = $1`,
        [orderId]
    );

    res.json({
        ...result.rows[0],
        items: items.rows
    });
}));

// ==========================================
// ADMIN — GET ALL ORDERS
// ==========================================

app.get('/admin/orders', authenticate, adminOnly, route(async (req, res) => {
    const result = await pool.query(
        `SELECT o.*,
                u.name AS "customerName",
                u.email AS "customerEmail"
         FROM "Order" o
         JOIN "User" u ON u.id = o."userId"
         ORDER BY o."createdAt" DESC`
    );

    res.json(result.rows);
}));

// ==========================================
// ADMIN — UPDATE ORDER STATUS
// ==========================================

app.patch('/admin/orders/:id', authenticate, adminOnly, route(async (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const transitions = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['shipped', 'cancelled'],
        shipped: ['delivered'],
        delivered: [],
        cancelled: []
    };

    if (!validId(orderId)) {
        fail(400, 'Invalid order ID');
    }

    const order = await transaction(async client => {
        const existing = await client.query(
            `SELECT * FROM "Order"
             WHERE id = $1 FOR UPDATE`,
            [orderId]
        );

        const current = existing.rows[0];

        if (!current) {
            fail(404, 'Order not found');
        }

        if (!transitions[current.status]?.includes(status)) {
            fail(400, 'Invalid order status transition');
        }

        if (status === 'cancelled') {
            const items = await client.query(
                `SELECT "productId", quantity
                 FROM "OrderItem"
                 WHERE "orderId" = $1
                 ORDER BY "productId"`,
                [orderId]
            );

            for (const item of items.rows) {
                await client.query(
                    `UPDATE "Product"
                     SET stock = stock + $1,
                         "updatedAt" = NOW()
                     WHERE id = $2`,
                    [item.quantity, item.productId]
                );
            }
        }

        const result = await client.query(
            `UPDATE "Order"
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, orderId]
        );

        return result.rows[0];
    });

    res.json(order);
}));

// ==========================================
// ADMIN DASHBOARD
// ==========================================

app.get('/admin/dashboard', authenticate, adminOnly, route(async (req, res) => {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM "Product")
                AS "totalProducts",

            (SELECT COUNT(*) FROM "User"
             WHERE role = 'customer')
                AS "totalCustomers",

            (SELECT COUNT(*) FROM "Order")
                AS "totalOrders",

            (SELECT COALESCE(SUM(total), 0)
             FROM "Order"
             WHERE status = 'delivered')
                AS "deliveredOrderValue",

            (SELECT COUNT(*) FROM "Product"
             WHERE stock <= 5)
                AS "lowStockProducts",

            (SELECT COUNT(*) FROM "Order"
             WHERE status = 'pending')
                AS "pendingOrders"
    `);

    res.json(result.rows[0]);
}));

// ==========================================
// ERROR HANDLING
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

app.use((error, req, res, next) => {
    console.error(error);

    if (error.code === '23505') {
        return res.status(409).json({
            message: 'Email or product slug already exists'
        });
    }

    const status = error.status || 500;

    res.status(status).json({
        message: status >= 500
            ? 'Internal server error'
            : error.message
    });
});

// ==========================================
// START SERVER
// ==========================================

async function start() {
    await pool.query('SELECT 1');

app.listen(PORT, "0.0.0.0", () => {
  console.log(`VELORA API running on port ${PORT}`);
});
}

start().catch(error => {
    console.error('Server startup failed:', error);
    process.exit(1);
});
