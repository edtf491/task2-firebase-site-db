import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, signInWithPopup, signOut, onAuthStateChanged,
  GoogleAuthProvider, GithubAuthProvider
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, collection, addDoc, query, where, onSnapshot, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// TODO: вставь свои данные из Firebase Console -> Project settings -> Your apps -> Web
const firebaseConfig = {
  apiKey: "AIzaSyDY9ytQWvH-6iBJxJz3Bm2yarAbcJVTvzo",
  authDomain: "brouser-d6c8f.firebaseapp.com",
  projectId: "brouser-d6c8f",
  appId: "1:937201136687:web:0c4bf156f97b1bf06c42da"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = (id) => document.getElementById(id);

async function login(provider) {
  $("error").textContent = "";
  try { await signInWithPopup(auth, provider); }
  catch (e) { $("error").textContent = e.message; }
}
$("btn-google").onclick = () => login(new GoogleAuthProvider());
$("btn-github").onclick = () => login(new GithubAuthProvider());
$("btn-logout").onclick = () => signOut(auth);

let unsubscribe = null;

onAuthStateChanged(auth, (user) => {
  $("login").classList.toggle("hidden", !!user);
  $("app").classList.toggle("hidden", !user);
  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
  if (!user) return;

  $("user-name").textContent = user.displayName || user.email;

  // ЧТЕНИЕ данных из БД (только записи текущего пользователя)
  const q = query(collection(db, "notes"), where("uid", "==", user.uid));
  unsubscribe = onSnapshot(q, (snap) => {
    const ul = $("notes");
    ul.innerHTML = "";
    snap.docs
      .map((d) => d.data())
      .sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0))
      .forEach((n) => {
        const li = document.createElement("li");
        li.textContent = n.text;
        ul.appendChild(li);
      });
  });
});

// ЗАПИСЬ данных в БД
$("btn-add").onclick = async () => {
  const text = $("note-text").value.trim();
  if (!text || !auth.currentUser) return;
  await addDoc(collection(db, "notes"), {
    text,
    uid: auth.currentUser.uid,
    createdAt: serverTimestamp()
  });
  $("note-text").value = "";
};
