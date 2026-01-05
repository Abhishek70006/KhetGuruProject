const express = require("express");
const cors = require("cors");
const db = require("./models/model"); // ✅ import full db object
const FarmerRouters = require("./routes/farmerRoutes");
const path = require("path");

const app = express();
const port = 5000;

// ✅ Apply middleware
app.use(cors());
app.use(express.json());

// If "uploads" folder is inside backend folder, use this:
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads/cropcategory", express.static("uploads/cropcategory"));

// ✅ Use the crop routes
app.use("/api", FarmerRouters);

// ✅ Sync the DB
db.sequelize
  .sync()
  .then(() => {
    console.log("✅ Database synced");
    app.listen(port, () => {
      console.log(`Server running on https://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Error syncing database:", err);
  });
