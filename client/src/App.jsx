import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import {
  Home,
  Login,
  Register,
  AuctionDetail,
  CreateAuction,
  Dashboard,
} from "./pages.jsx";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="nav">
      <Link to="/" className="brand">
        Bidly
      </Link>
      <nav>
        <Link to="/">Browse</Link>
        {user ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/create" className="btn btn-sm">
              Sell an item
            </Link>
            <button
              className="link"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Log out
            </button>
            <span className="avatar" title={user.name}>
              {user.name[0]}
            </span>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="btn btn-sm">
              Sign up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auctions/:id" element={<AuctionDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/create"
            element={
              <Protected>
                <CreateAuction />
              </Protected>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Protected>
                <Dashboard />
              </Protected>
            }
          />
          <Route
            path="*"
            element={<p className="center">This page doesn't exist.</p>}
          />
        </Routes>
      </main>
    </>
  );
}
