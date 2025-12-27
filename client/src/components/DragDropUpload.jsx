import { useState } from "react";

function DragDropUpload({ groupId, onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");

  const uploadFile = async () => {
    if (!file || !title) return alert("Missing file or title");

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("groupId", groupId);

    const res = await fetch(
      "http://127.0.0.1:5000/api/resources/upload",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await res.json();
    if (!res.ok) return alert(data.message);

    onUploadSuccess(data.resources);
    setFile(null);
    setTitle("");
  };

  return (
    <div style={{ border: "2px dashed #aaa", padding: "20px", marginTop: "20px" }}>
      <h4>📤 Drag & Drop File</h4>

      <input
        placeholder="File title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <br /><br />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />
      <button onClick={uploadFile}>Upload</button>
    </div>
  );
}

export default DragDropUpload;
