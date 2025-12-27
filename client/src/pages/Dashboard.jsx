import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyGroups } from "../services/groupService";
import Navbar from "../components/Navbar";

function Dashboard() {
  const [groups, setGroups] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const data = await getMyGroups();
        setGroups(data.groups);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchGroups();
  }, []);

  return (
    <div>
      {/* Navbar */}
      <Navbar />

      {/* Dashboard Content */}
      <div style={{ padding: "20px" }}>
        {/* Create Group Button */}
        <button onClick={() => navigate("/create-group")}>
          + Create Group
        </button>

      <button
        style={{ marginLeft: "10px" }}
        onClick={() => navigate("/join-group")}
      >
        🔑Join Group
      </button>


        <h2>My Groups</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        {groups.length === 0 ? (
          <p>No groups found</p>
        ) : (
          <ul>
            {groups.map((group) => (
              <li
                key={group._id}
                style={{ cursor: "pointer", color: "blue" }}
                onClick={() => navigate(`/group/${group._id}`)}
              >
                {group.name} ({group.groupCode})
              </li>

            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
