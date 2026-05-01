import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || process.env.DATABASE_URL || 'mongodb+srv://tonny21:kCtyRn9OZfXUndee@cluster0.qzwdg98.mongodb.net/dreamport?retryWrites=true&w=majority';
    console.log(`🔍 Connecting to MongoDB...`);
    const conn = await mongoose.connect(mongoURI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.log(`⚠️ Server will continue without database connection`);
  }
};