import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, db, provider } from "./firebase";
import "./App.css";

const defaultRooms = ["General", "React", "JavaScript", "Projects"];

function App() {
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState("General");
  const [rooms, setRooms] = useState(defaultRooms);
  const [newRoom, setNewRoom] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);



  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, "rooms"), orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const firebaseRooms = snapshot.docs.map((doc) => doc.data().name);
      const allRooms = [...new Set([...defaultRooms, ...firebaseRooms])];
      setRooms(allRooms);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user || !room) return;

    const q = query(
      collection(db, "rooms", room, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messageList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMessages(messageList);
    });

    return () => unsubscribe();
  }, [user, room]);

  async function login() {
    await signInWithPopup(auth, provider);
  }

  async function logout() {
    await signOut(auth);
  }

  async function createRoom(e) {
    e.preventDefault();

    if (newRoom.trim() === "") return;

    const roomName = newRoom.trim();

    await addDoc(collection(db, "rooms"), {
      name: roomName,
      createdAt: serverTimestamp(),
    });

    setRoom(roomName);
    setNewRoom("");
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (message.trim() === "" || !user) return;

    await addDoc(collection(db, "rooms", room, "messages"), {
      text: message,
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      createdAt: serverTimestamp(),
    });

    setMessage("");
  }

  async function deleteMessage(id) {
    await deleteDoc(doc(db, "rooms", room, "messages", id));
  }

  function formatTime(timestamp) {
    if (!timestamp) return "";

    return new Date(timestamp.seconds * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (!user) {
    return (
      <main className="login-page">
        <div className="login-card">
          <h1> Chat App</h1>
          <p>Login with Google to join real-time chat rooms.</p>
          <button onClick={login}>Sign in with Google</button>
        </div>
      </main>
    );
  }

  return (
       <main className="app">
      <section className="chat-container">
        <aside className="sidebar">
          <h2>Chat Rooms</h2>

          <form className="room-form" onSubmit={createRoom}>
            <input
              type="text"
              placeholder="Create room"
              value={newRoom}
              onChange={(e) => setNewRoom(e.target.value)}
            />
            <button type="submit">+</button>
          </form>

          {rooms.map((item) => (
            <button
              key={item}
              className={room === item ? "active" : ""}
              onClick={() => setRoom(item)}
            >
              # {item}
            </button>
          ))}

          <div className="profile-box">
            <img src={user.photoURL} alt={user.displayName} />
            <strong>{user.displayName}</strong>
            <p>{user.email}</p>

             
            <button className="logout" onClick={logout}>
              Logout
            </button>
          </div>
        </aside>

        <section className="chat-area">
          <header>
            <h1>#{room}</h1>
            <p>Real-time chat powered by Firebase Authentication & Firestore</p>
          </header>

          <div className="messages">
            {messages.length === 0 ? (
              <p className="empty">No messages yet. Start the conversation!</p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`message ${msg.uid === user.uid ? "own" : ""}`}
                >
                  <img src={msg.photoURL} alt={msg.name} />

                  <div className="message-content">
                    <div className="message-top">
                      <strong>{msg.name}</strong>
                      <span>{formatTime(msg.createdAt)}</span>
                    </div>

                    <p>{msg.text}</p>

                    {msg.uid === user.uid && (
                      <button
                        className="delete-btn"
                        onClick={() => deleteMessage(msg.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <form className="message-form" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder={`Message #${room}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </section>
      </section>
    </main>
  );
}

export default App;