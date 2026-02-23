import cors from "cors";
import { createApp } from "./app.js";

const app = createApp();
app.use(cors());

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`3Step API server running on http://localhost:${PORT}`);
});
