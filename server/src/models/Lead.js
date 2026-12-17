import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, "Note text is required"],
    trim: true,
    maxlength: 1000,
  },
  createdBy: {
    type: String,
    trim: true,
    default: "Admin",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      maxlength: 254,
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "",
    },

    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: 2000,
    },

    source: {
      type: String,
      enum: ["Website", "Social Media", "Referral", "Other"],
      default: "Website",
    },

    status: {
      type: String,
      enum: ["new", "contacted", "converted"],
      default: "new",
    },

    followUpDate: {
      type: Date,
      default: null,
    },

    // Who submitted the lead (a logged-in user or an admin)
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    createdByRole: {
      type: String,
      enum: ["user", "admin"],
      default: null,
    },

    // Follow-up notes added by admins (newest appended last)
    notes: {
      type: [noteSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);


// Improve common search and filtering queries
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ email: 1 });
leadSchema.index({ followUpDate: 1 });
leadSchema.index({ createdBy: 1, createdAt: -1 });


const Lead = mongoose.model("Lead", leadSchema);

export default Lead;