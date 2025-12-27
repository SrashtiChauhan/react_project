const Group = require("../models/Group");

/* ================= ADD TEXT / LINK ================= */
exports.addResource = async (req, res) => {
  try {
    const { groupId, type, title, data } = req.body;

    await Group.updateOne(
      { _id: groupId },
      {
        $push: {
          resources: {
            type,
            title,
            data,
            uploadedBy: req.user._id,
          },
        },
      }
    );

    const updated = await Group.findById(groupId)
      .populate("resources.uploadedBy", "name email");

    res.json({ resources: updated.resources });
  } catch (err) {
    console.error("ADD RESOURCE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ================= FILE UPLOAD (🔥 THIS WAS MISSING) ================= */
exports.uploadFile = async (req, res) => {
  try {
    const { groupId, title } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    await Group.updateOne(
      { _id: groupId },
      {
        $push: {
          resources: {
            type: "file",
            title,
            fileName: req.file.originalname,
            filePath: req.file.path,
            uploadedBy: req.user._id,
          },
        },
      }
    );

    const updated = await Group.findById(groupId)
      .populate("resources.uploadedBy", "name email");

    res.json({ resources: updated.resources });
  } catch (err) {
    console.error("UPLOAD FILE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

/* ================= DELETE RESOURCE ================= */
exports.deleteResource = async (req, res) => {
  try {
    const { groupId, resourceId } = req.params;
    const userId = req.user._id.toString();

    const group = await Group.findById(groupId).select("admins resources");
    if (!group) return res.status(404).json({ message: "Group not found" });

    const resource = group.resources.id(resourceId);
    if (!resource)
      return res.status(404).json({ message: "Resource not found" });

    const uploaderId = resource.uploadedBy.toString();
    const isAdmin = group.admins.some(
      (a) => a.toString() === userId
    );

    if (!isAdmin && uploaderId !== userId) {
      return res.status(403).json({ message: "No permission" });
    }

    await Group.updateOne(
      { _id: groupId },
      { $pull: { resources: { _id: resourceId } } }
    );

    const updated = await Group.findById(groupId)
      .populate("resources.uploadedBy", "name email");

    res.json({ resources: updated.resources });
  } catch (err) {
    console.error("DELETE RESOURCE ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};
