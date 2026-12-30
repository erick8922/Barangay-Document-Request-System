import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import apiRoutes from "./routes/index.js";

const app = express();

// Allow the React app to call this API
app.use(cors({ origin: env.CLIENT_URL }));

// Read JSON request bodies
app.use(express.json());

app.use("/api", apiRoutes);

// These two must stay last
app.use(notFound);
app.use(errorHandler);

export default app;