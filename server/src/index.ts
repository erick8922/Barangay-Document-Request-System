import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.PORT, (error?: Error) => {
  if (error) {
    console.error("Failed to start the server:", error.message);
    process.exit(1);
  }

  console.log(`Server running on http://localhost:${env.PORT}`);
});