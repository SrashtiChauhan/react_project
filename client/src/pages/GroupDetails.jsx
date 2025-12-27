import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import GroupChat from "../components/GroupChat";
import DragDropUpload from "../components/DragDropUpload";

function GroupDetails() {
  const { groupId } = useParams();

  const [group, setGroup] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const [showOptions, setShowOptions] = useState(false);
  const [resourceType, setResourceType] = useState("");
  const [title, setTitle] = useState("");
  const [data, setData] = useState("");

  /* ================= FETCH CURRENT USER ================= */
  const fetchCurrentUser = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://127.0.0.1:5000/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const d = await res.json();
    setCurrentUser(d.user);
  };

  /* ================= FETCH GROUP ================= */
  const fetchGroup = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(
      `http://127.0.0.1:5000/api/groups/${groupId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const d = await res.json();
    setGroup(d.group);
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchGroup();
  }, [groupId]);

  if (!group || !currentUser) {
    return (
      <>
        <Navbar />
        <p style={{ padding: 20 }}>Loading...</p>
      </>
    );
  }

  /* ================= ROLE LOGIC ================= */
  const currentUserId = String(currentUser._id);

  const isAdmin = group.admins.some(
    (a) => String(a._id) === currentUserId
  );

  /* ================= STYLES ================= */
  const btn = {
    marginLeft: 8,
    padding: "4px 10px",
    border: "1px solid #333",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
  };

  const dangerBtn = {
    ...btn,
    border: "1px solid red",
    color: "red",
  };

  /* ================= ADD RESOURCE ================= */
  const addResource = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    await fetch("http://127.0.0.1:5000/api/resources/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ groupId, type: resourceType, title, data }),
    });

    setTitle("");
    setData("");
    setResourceType("");
    setShowOptions(false);
    fetchGroup();
  };

  /* ================= DELETE RESOURCE ================= */
  const deleteResource = async (resourceId) => {
    const token = localStorage.getItem("token");

    await fetch(
      `http://127.0.0.1:5000/api/resources/${groupId}/${resourceId}`,
      { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
    );

    fetchGroup();
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: 20 }}>

        <h2>{group.name}</h2>
        <p>{group.description}</p>

        {/* ================= ADMINS ================= */}
        <h3>⭐ Admins</h3>
        <ul>
          {group.admins.map((a) => (
            <li key={a._id}>
              {a.name}
              {String(a._id) === currentUserId && " (You)"}
            </li>
          ))}
        </ul>

        {/* ================= MEMBERS ================= */}
        <h3>👥 Members</h3>
        <ul>
          {group.members.map((m) => {
            const memberId = String(m._id);
            const memberIsAdmin = group.admins.some(
              (a) => String(a._id) === memberId
            );

            return (
              <li key={m._id} style={{ marginBottom: 8 }}>
                {m.name}
                {memberIsAdmin && " ⭐"}

                {/* ADMIN CONTROLS */}
                {isAdmin && memberId !== currentUserId && (
                  <>
                    {!memberIsAdmin && (
                      <button
                        style={btn}
                        onClick={async () => {
                          const token = localStorage.getItem("token");
                          await fetch(
                            "http://127.0.0.1:5000/api/groups/add-admin",
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({
                                groupId,
                                userId: m._id,
                              }),
                            }
                          );
                          fetchGroup();
                        }}
                      >
                        Make Admin
                      </button>
                    )}

                    <button
                      style={dangerBtn}
                      onClick={async () => {
                        const token = localStorage.getItem("token");
                        await fetch(
                          "http://127.0.0.1:5000/api/groups/remove-member",
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                              groupId,
                              userId: m._id,
                            }),
                          }
                        );
                        fetchGroup();
                      }}
                    >
                      Remove
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>

        {/* ================= RESOURCES ================= */}
        <h3>📁 Resources</h3>
        <ul>
          {group.resources.map((r) => {
            const uploaderId =
              typeof r.uploadedBy === "object"
                ? String(r.uploadedBy._id)
                : String(r.uploadedBy);

            const canDelete = isAdmin || uploaderId === currentUserId;

            return (
              <li key={r._id} style={{ marginBottom: 14 }}>
                {r.type === "file" && (
                  <a
                    href={`http://127.0.0.1:5000/${r.filePath}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📄 {r.title}
                  </a>
                )}

                {r.type === "link" && (
                  <>
                    🔗 {r.title} —{" "}
                    <a href={r.data} target="_blank" rel="noreferrer">
                      open
                    </a>
                  </>
                )}

                {r.type === "text" && (
                  <>
                    🧾 <b>{r.title}</b>
                    <p>{r.data}</p>
                  </>
                )}

                <div style={{ fontSize: 12 }}>
                  Uploaded by: {r.uploadedBy?.name || "Unknown"}
                </div>

                {canDelete && (
                  <button
                    style={{ ...dangerBtn, marginTop: 4 }}
                    onClick={() => deleteResource(r._id)}
                  >
                    Delete
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {/* ================= SHARE ================= */}
        <button onClick={() => setShowOptions(!showOptions)}>
          + Share Resource
        </button>

        {showOptions && (
          <>
            <button onClick={() => setResourceType("text")}>Text</button>
            <button onClick={() => setResourceType("link")}>Link</button>
          </>
        )}

        {resourceType && (
          <form onSubmit={addResource}>
            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              value={data}
              onChange={(e) => setData(e.target.value)}
              required
            />
            <button type="submit">Upload</button>
          </form>
        )}

        <DragDropUpload groupId={groupId} onUploadSuccess={fetchGroup} />

        {/* ================= CHAT ================= */}
        <GroupChat groupId={groupId} isAdmin={isAdmin} />
      </div>
    </div>
  );
}

export default GroupDetails;
