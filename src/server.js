require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

let PORT = process.env.PORT || 5000;

connectDB();

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    PORT += 1;
    console.log(`Port ${PORT - 1} in use, trying port ${PORT}`);
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  }
});
