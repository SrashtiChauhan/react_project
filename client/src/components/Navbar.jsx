import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div style={{ padding: "10px", borderBottom: "1px solid #ccc" }}>
      <span style={{ fontWeight: "bold", marginRight: "20px" }}>
        Edu Circle
      </span>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Navbar;
