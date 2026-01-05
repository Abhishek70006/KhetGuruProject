// middlewares/cropCategoryUpload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Destination folder set
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder = "uploads/cropcategory";
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true }); // folder create if not exist
    }
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    // File name = timestamp + extension (.jpg, .png, etc.)
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const uploadCropCategory = multer({ storage });

module.exports = uploadCropCategory;