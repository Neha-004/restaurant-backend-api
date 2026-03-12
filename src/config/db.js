const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");
    console.log("Connected host:", mongoose.connection.host);
    console.log("Database name:", mongoose.connection.name);

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

module.exports = connectDB;
