// models/User.ts
import mongoose, { Document, Model, Schema } from 'mongoose';


interface IUser extends Document {
  Name: string;
  email: string;
  profilePicture?: string; 
  isVerified: boolean;
}

const userSchema: Schema<IUser> = new Schema({
  Name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  },
  profilePicture: {
    type: String,
    default: '/defaultUserImg.png', 
  },
  
  isVerified: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt fields
});

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', userSchema);

export default User;