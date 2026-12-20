import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import api from "./api.js";
import { useAuth } from "./auth.jsx";

export const CATEGORIES = [
  "All",
  "Electronics",
  "Art",
  "Collectibles",
  "Fashion",
  "Vehicles",
  "Home",
  "Other",
];
const money = (n) => `$${Number(n).toLocaleString()}`;
const imageFor = (a) => a.image || `https://picsum.photos/seed/${a.id}/900/600`;

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function timeLeft(endsAt, now) {
  const diff = new Date(endsAt) - now;
  if (diff <= 0) return "Ended";
  const d = Math.floor(diff / 864e5);
  const h = Math.floor(diff / 36e5) % 24;
  const m = Math.floor(diff / 6e4) % 60;
  const s = Math.floor(diff / 1000) % 60;
  return d
    ? `${d}d ${h}h`
    : `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function Timer({ endsAt }) {
  const now = useNow();
  return <span className="timer">{timeLeft(endsAt, now)}</span>;
}

function AuctionCard({ a }) {
  const live = a.status === "live";
  return (
    <Link to={`/auctions/${a.id}`} className="card auction">
      <div className="img" style={{ backgroundImage: `url(${imageFor(a)})` }}>
        <span className="pill">{a.category}</span>
        <span className={`status ${live ? "live" : "ended"}`}>
          {live ? "Live" : "Ended"}
        </span>
      </div>
      <div className="body">
        <h3>{a.title}</h3>
        <div className="row">
          <div>
            <small>Current bid</small>
            <strong>{money(a.currentPrice)}</strong>
          </div>
          <div className="right">
            <small>{live ? "Time left" : "Closed"}</small>
            <Timer endsAt={a.endsAt} />
          </div>
        </div>
        <small className="muted">
          {a.bidCount} {a.bidCount === 1 ? "bid" : "bids"}
        </small>
      </div>
    </Link>
  );
}

export function Home() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const search = params.get("search") || "";
  const category = params.get("category") || "All";
  const status = params.get("status") || "";

  useEffect(() => {
    setItems(null);
    const t = setTimeout(() => {
      api
        .get("/auctions", { params: { search, category, status } })
        .then((r) => setItems(r.data));
    }, 250);
    return () => clearTimeout(t);
  }, [search, category, status]);

  const update = (key, value) => {
    const p = new URLSearchParams(params);
    if (value && value !== "All") p.set(key, value);
    else p.delete(key);
    setParams(p);
  };

  return (
    <>
      <section className="hero">
        <h1>
          Rare finds, <em>fairly bid.</em>
        </h1>
        <input
          className="search"
          placeholder="Search auctions"
          value={search}
          onChange={(e) => update("search", e.target.value)}
        />
      </section>

      <div className="filters">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`chip ${category === c ? "on" : ""}`}
            onClick={() => update("category", c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="filters">
        {[
          ["", "Any status"],
          ["live", "Live now"],
          ["ended", "Ended"],
        ].map(([v, label]) => (
          <button
            key={label}
            className={`chip ${status === v ? "on" : ""}`}
            onClick={() => update("status", v)}
          >
            {label}
          </button>
        ))}
      </div>

      {!items ? (
        <p className="center">Loading auctions…</p>
      ) : items.length === 0 ? (
        <p className="center">No auctions match these filters.</p>
      ) : (
        <div className="grid">
          {items.map((a) => (
            <AuctionCard key={a.id} a={a} />
          ))}
        </div>
      )}
    </>
  );
}

function AuthPage({ mode }) {
  const { save } = useAuth();
  const navigate = useNavigate();
  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post(
        isLogin ? "/auth/login" : "/auth/register",
        form,
      );
      save(data);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={submit}>
        <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
        {error && <div className="error">{error}</div>}
        {!isLogin && (
          <input
            placeholder="Full name"
            value={form.name}
            onChange={set("name")}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={set("email")}
          required
        />
        <input
          type="password"
          placeholder="Password (6+ characters)"
          value={form.password}
          onChange={set("password")}
          required
          minLength={6}
        />
        <button className="btn" disabled={busy}>
          {busy ? "Please wait…" : isLogin ? "Log in" : "Sign up"}
        </button>
        <p className="muted small">
          {isLogin ? (
            <>
              New here? <Link to="/register">Create an account</Link>
            </>
          ) : (
            <>
              Already registered? <Link to="/login">Log in</Link>
            </>
          )}
        </p>
        {isLogin && (
          <p className="muted small">Demo: alice@example.com / password123</p>
        )}
      </form>
    </div>
  );
}

export const Login = () => <AuthPage mode="login" />;
export const Register = () => <AuthPage mode="register" />;

export function AuctionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [a, setA] = useState(null);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .get(`/auctions/${id}`)
      .then((r) => setA(r.data))
      .catch(() => setA(false));

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [id]);

  if (a === null) return <p className="center">Loading auction…</p>;
  if (a === false)
    return <p className="center">This auction could not be found.</p>;

  const ended = a.status === "ended";
  const minBid = a.bidCount ? a.currentPrice + 1 : a.startingPrice;
  const isSeller = !!user && a.seller?._id === user.id;
  const leading = !!user && a.bids.at(-1)?.bidder?._id === user.id;

  const placeBid = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      const { data } = await api.post(`/auctions/${id}/bids`, {
        amount: Number(amount),
      });
      setA(data);
      setAmount("");
      setMsg({
        type: "success",
        text: "Bid placed. You are now the highest bidder.",
      });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.response?.data?.message || "Your bid could not be placed.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="detail">
      <div className="card media">
        <img src={imageFor(a)} alt={a.title} />
      </div>

      <div className="card panel">
        <span className="pill">{a.category}</span>
        <h1>{a.title}</h1>
        <p className="muted">
          Listed by {a.seller?.name} · {a.bidCount}{" "}
          {a.bidCount === 1 ? "bid" : "bids"}
        </p>

        <div className="price">
          <small>{ended ? "Final price" : "Current bid"}</small>
          <strong>{money(a.currentPrice)}</strong>
        </div>
        <p className="timer-big">
          {ended ? (
            "Auction closed"
          ) : (
            <>
              Ends in <Timer endsAt={a.endsAt} />
            </>
          )}
        </p>

        {ended ? (
          <div className="notice">
            {a.winner
              ? `Sold to ${a.winner.name} for ${money(a.currentPrice)}.`
              : "Closed with no bids."}
          </div>
        ) : isSeller ? (
          <div className="notice">This is your listing.</div>
        ) : user ? (
          <form onSubmit={placeBid} className="bidform">
            <label className="muted small">
              Your bid (minimum {money(minBid)})
            </label>
            <div className="row-input">
              <input
                type="number"
                min={minBid}
                step="1"
                placeholder={String(minBid)}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <button className="btn" disabled={busy}>
                {busy ? "Placing…" : "Place bid"}
              </button>
            </div>
            <div className="quick">
              {[0, 10, 50, 100].map((n) => (
                <button
                  type="button"
                  key={n}
                  className="chip"
                  onClick={() => setAmount(String(minBid + n))}
                >
                  {n ? `+$${n}` : "Minimum"}
                </button>
              ))}
            </div>
          </form>
        ) : (
          <Link to="/login" className="btn full">
            Log in to bid
          </Link>
        )}

        {msg.text && <div className={msg.type}>{msg.text}</div>}
        {leading && !ended && (
          <div className="notice success">You are the highest bidder.</div>
        )}
      </div>

      <div className="card history">
        <h3>Bid history</h3>
        {a.bids.length === 0 ? (
          <p className="muted">No bids yet. Be the first.</p>
        ) : (
          <ul>
            {[...a.bids].reverse().map((b) => (
              <li key={b._id}>
                <span>{b.bidder?.name || "Anonymous"}</span>
                <strong>{money(b.amount)}</strong>
                <small className="muted">
                  {new Date(b.createdAt).toLocaleString()}
                </small>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card desc">
        <h3>About this item</h3>
        <p>{a.description}</p>
      </div>
    </div>
  );
}

export function CreateAuction() {
  const navigate = useNavigate();
  const minDate = new Date(Date.now() + 36e5).toISOString().slice(0, 16);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Other",
    image: "",
    startingPrice: "",
    endsAt: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/auctions", {
        ...form,
        startingPrice: Number(form.startingPrice),
        endsAt: new Date(form.endsAt).toISOString(),
      });
      navigate(`/auctions/${data.id}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Your listing could not be created.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="narrow">
      <h1>List an item</h1>
      <form className="card form" onSubmit={submit}>
        {error && <div className="error">{error}</div>}
        <label>Title</label>
        <input
          value={form.title}
          onChange={set("title")}
          required
          maxLength={120}
        />
        <label>Description</label>
        <textarea
          rows={5}
          value={form.description}
          onChange={set("description")}
          required
        />
        <div className="two">
          <div>
            <label>Category</label>
            <select value={form.category} onChange={set("category")}>
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Starting price ($)</label>
            <input
              type="number"
              min="0"
              step="1"
              value={form.startingPrice}
              onChange={set("startingPrice")}
              required
            />
          </div>
        </div>
        <label>Image URL (optional)</label>
        <input
          value={form.image}
          onChange={set("image")}
          placeholder="https://…"
        />
        <label>Auction ends</label>
        <input
          type="datetime-local"
          min={minDate}
          value={form.endsAt}
          onChange={set("endsAt")}
          required
        />
        <button className="btn" disabled={busy}>
          {busy ? "Publishing…" : "Publish listing"}
        </button>
      </form>
    </div>
  );
}

export function Dashboard() {
  const [tab, setTab] = useState("selling");
  const [list, setList] = useState(null);

  useEffect(() => {
    setList(null);
    api
      .get(tab === "selling" ? "/my/auctions" : "/my/bids")
      .then((r) => setList(r.data));
  }, [tab]);

  return (
    <>
      <h1 className="page-title">Your dashboard</h1>
      <div className="tabs">
        <button
          className={tab === "selling" ? "on" : ""}
          onClick={() => setTab("selling")}
        >
          Selling
        </button>
        <button
          className={tab === "bidding" ? "on" : ""}
          onClick={() => setTab("bidding")}
        >
          Bidding
        </button>
      </div>
      {!list ? (
        <p className="center">Loading…</p>
      ) : list.length === 0 ? (
        <p className="muted">
          {tab === "selling"
            ? "You haven't listed anything yet."
            : "You haven't placed any bids yet."}
        </p>
      ) : (
        <div className="grid">
          {list.map((a) => (
            <div key={a.id}>
              <AuctionCard a={a} />
              {tab === "bidding" && (
                <span className={`lead ${a.leading ? "yes" : ""}`}>
                  {a.status === "ended"
                    ? a.leading
                      ? "Won"
                      : "Lost"
                    : a.leading
                      ? "Leading"
                      : "Outbid"}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
