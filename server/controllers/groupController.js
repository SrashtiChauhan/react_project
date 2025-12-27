const Group = require("../models/Group");
const User = require("../models/User");

/* CREATE GROUP */
exports.createGroup = async (req, res) => {
  const group = await Group.create({
    name: req.body.name,
    description: req.body.description,
    groupCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
    owner: req.user._id,
    admins: [req.user._id],
    members: [req.user._id],
  });

  res.status(201).json({ group });
};

/* GET MY GROUPS */
exports.getMyGroups = async (req, res) => {
  const groups = await Group.find({ members: req.user._id })
    .populate("owner", "name")
    .populate("admins", "name");

  res.json({ groups });
};

/* GET GROUP */
exports.getGroupById = async (req, res) => {
  const { groupId } = req.params;

  if (!groupId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ message: "Invalid group id" });
  }

  let group = await Group.findById(groupId)
    .populate("owner", "name")
    .populate("admins", "name")
    .populate("members", "name")
    .populate("resources.uploadedBy", "name");

  if (!group) return res.status(404).json({ message: "Group not found" });

  const safeChat = [];
  for (const msg of group.chat) {
    const user = await User.findById(msg.sender).select("name");
    if (!user) continue;
    safeChat.push({ ...msg.toObject(), sender: user });
  }

  group = group.toObject();
  group.chat = safeChat;

  res.json({ group });
};

/* ADD ADMIN (ADMIN ONLY) */
exports.addAdmin = async (req, res) => {
  const { groupId, userId } = req.body;

  const group = await Group.findById(groupId);
  if (!group) return res.status(404).json({ message: "Group not found" });

  const isAdmin = group.admins.some(
    (a) => a.toString() === req.user._id.toString()
  );
  if (!isAdmin) return res.status(403).json({ message: "Admins only" });

  await Group.updateOne(
    { _id: groupId },
    { $addToSet: { admins: userId } }
  );

  res.json({ success: true });
};

/* REMOVE MEMBER (ADMIN ONLY) */
exports.removeMember = async (req, res) => {
  const { groupId, userId } = req.body;

  const group = await Group.findById(groupId);
  if (!group) return res.status(404).json({ message: "Group not found" });

  const isAdmin = group.admins.some(
    (a) => a.toString() === req.user._id.toString()
  );
  if (!isAdmin) return res.status(403).json({ message: "Admins only" });

  await Group.updateOne(
    { _id: groupId },
    { $pull: { members: userId, admins: userId } }
  );

  res.json({ success: true });
};
