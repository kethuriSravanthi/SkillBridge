import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Shared option lists — the backend validator imports these so there is one source of truth.
export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
export const AVAILABILITY_OPTIONS = ['Weekdays', 'Weekends', 'Evenings', 'Flexible'];

// A sub-schema describes each item inside skillsOffered / skillsWanted.
// _id: false avoids generating unnecessary MongoDB IDs for every skill entry.
const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters'],
    },
    level: {
      type: String,
      required: [true, 'Experience level is required'],
      enum: EXPERIENCE_LEVELS,
    },
  },
  { _id: false }
);

// A Mongoose schema describes the shape of documents in the "users" collection.
// MongoDB itself is schemaless; Mongoose adds structure and validation.
const userSchema = new mongoose.Schema(
  {
    // --- Authentication fields (Phase 2) ---
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // Creates a unique index in MongoDB
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Never include the password hash in normal queries
    },

    // --- Profile fields (Phase 3) ---
    headline: {
      type: String,
      trim: true,
      maxlength: [100, 'Headline cannot exceed 100 characters'],
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, 'Location cannot exceed 80 characters'],
      default: '',
    },
    availability: {
      type: String,
      enum: AVAILABILITY_OPTIONS,
      default: 'Flexible',
    },
    skillsOffered: {
      type: [skillSchema],
      default: [],
    },
    skillsWanted: {
      type: [skillSchema],
      default: [],
    },
  },
  { timestamps: true } // Adds createdAt and updatedAt automatically
);

// "pre('save')" runs before a document is saved. If the password changed, hash it first.
// "this" is the document being saved, so a regular function (not an arrow) is required.
// Mongoose 9 runs async hooks as promises (no next callback) — just return.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10); // 10 = cost factor (salt rounds)
});

// Instance method available on every user document: compares plain text with the stored hash.
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Public view of a profile: deliberately excludes email and any private fields.
userSchema.methods.toPublicProfile = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    headline: this.headline,
    bio: this.bio,
    location: this.location,
    availability: this.availability,
    skillsOffered: this.skillsOffered,
    skillsWanted: this.skillsWanted,
    createdAt: this.createdAt,
  };
};

// Convert documents to JSON safely: add "id", remove "_id", "__v", and never send "password".
userSchema.set('toJSON', {
  transform: (_doc, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.password;
    delete returnedObject.__v;
    return returnedObject;
  },
});

// mongoose.model('User', userSchema) uses the "users" collection in MongoDB.
const User = mongoose.model('User', userSchema);

export default User;
