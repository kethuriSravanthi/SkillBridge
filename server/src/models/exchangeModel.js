import mongoose from 'mongoose';

// One exchange request between two members.
// "sender" offers skillOffered and wants to learn skillWanted from "receiver".
const exchangeSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillOffered: {
      type: String,
      required: [true, 'Skill offered is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters'],
    },
    skillWanted: {
      type: String,
      required: [true, 'Skill wanted is required'],
      trim: true,
      maxlength: [50, 'Skill name cannot exceed 50 characters'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Helps queries that look up requests between two users.
exchangeSchema.index({ sender: 1, receiver: 1, status: 1 });

// Consistent JSON shape with the User model: use "id" instead of "_id".
exchangeSchema.set('toJSON', {
  transform: (_doc, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    return returnedObject;
  },
});

const Exchange = mongoose.model('Exchange', exchangeSchema);

export default Exchange;
