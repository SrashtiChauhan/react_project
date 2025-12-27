const mongoose = require("mongoose");

/* RESOURCE */
const resourceSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["text", "link", "file"], required: true },
    title: { type: String, required: true },
    data: String,
    fileName: String,
    filePath: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

/* CHAT */
const chatSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    text: String,
  },
  { timestamps: true }
);

/* GROUP */
const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    groupCode: { type: String, unique: true },

    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    resources: [resourceSchema],
    chat: [chatSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Group", groupSchema);
