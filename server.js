require("dotenv").config();

const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { createClient } = require("redis");

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

const PORT = process.env.PORT || 3000;
const CACHE_TTL = Number(process.env.CACHE_TTL || 60);
const CACHE_KEY = "task04:users";

const redis = createClient({
    url: process.env.REDIS_URL,
    disableOfflineQueue: true
});

redis.on("error", (err) => {
    console.error("Redis error:", err.message);
});

// Clear cached user list
async function invalidateCache() {
    await redis.del(CACHE_KEY);
}

// Validate user data
function validUser(name, email, age) {
    return (
        typeof name === "string" &&
        name.trim().length > 0 &&
        typeof email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        Number.isInteger(age) &&
        age >= 0 &&
        age <= 120
    );
}

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "User Caching API is running!"
    });
});

// GET ALL USERS - Redis caching
app.get("/users", async (req, res) => {
    const start = performance.now();

    try {
        const cachedUsers = await redis.get(CACHE_KEY);

        if (cachedUsers !== null) {
            return res.json({
                source: "Redis Cache",
                cache: "HIT",
                responseTime: `${(performance.now() - start).toFixed(2)} ms`,
                users: JSON.parse(cachedUsers)
            });
        }

        const users = await prisma.user.findMany();

        await redis.setEx(
            CACHE_KEY,
            CACHE_TTL,
            JSON.stringify(users)
        );

        res.json({
            source: "MySQL Database",
            cache: "MISS",
            responseTime: `${(performance.now() - start).toFixed(2)} ms`,
            users
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
});

// GET SINGLE USER
app.get("/users/:id", async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.params.id }
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(user);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch user"
        });
    }
});

// CREATE USER
app.post("/users", async (req, res) => {
    try {
        const { name, email, age } = req.body;

        if (!validUser(name, email, age)) {
            return res.status(400).json({
                message: "Invalid user data"
            });
        }

        const user = await prisma.user.create({
            data: { name, email, age }
        });

        await invalidateCache();

        res.status(201).json({
            message: "User created successfully",
            cache: "Invalidated",
            user
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message: "Create request failed"
        });
    }
});

// UPDATE USER
app.put("/users/:id", async (req, res) => {
    try {
        const { name, email, age } = req.body;

        if (!validUser(name, email, age)) {
            return res.status(400).json({
                message: "Invalid user data"
            });
        }

        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { name, email, age }
        });

        await invalidateCache();

        res.json({
            message: "User updated successfully",
            cache: "Invalidated",
            user
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message: "Update request failed"
        });
    }
});

// DELETE USER
app.delete("/users/:id", async (req, res) => {
    try {
        await prisma.user.delete({
            where: { id: req.params.id }
        });

        await invalidateCache();

        res.json({
            message: "User deleted successfully",
            cache: "Invalidated"
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(500).json({
            message: "Delete request failed"
        });
    }
});

// CHECK CACHE STATUS
app.get("/cache/status", async (req, res) => {
    try {
        const exists = await redis.exists(CACHE_KEY);
        const ttl = await redis.ttl(CACHE_KEY);

        res.json({
            cached: exists === 1,
            remainingTTL: ttl,
            unit: "seconds"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to check cache"
        });
    }
});

// Start server
async function startServer() {
    try {
        if (!Number.isInteger(CACHE_TTL) || CACHE_TTL <= 0) {
            throw new Error("Invalid CACHE_TTL");
        }

        await prisma.$connect();
        console.log("MySQL database connected successfully");

        await redis.connect();
        console.log("Redis connected successfully");

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running at http://localhost:${PORT}`);
            console.log(`Cache TTL: ${CACHE_TTL} seconds`);
        });

    } catch (error) {
        console.error("Startup error:", error.message);
        process.exit(1);
    }
}

startServer();
