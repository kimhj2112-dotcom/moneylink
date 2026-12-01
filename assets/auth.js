// Firebase 로그인 · 진행 상황 저장 (브라우저에서 바로 — GitHub Pages라 서버가 없어요)
// app.js 와는 window.ML 과 "ml:auth" / "ml:progress" 이벤트로 이어져요.
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence,
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, updateProfile, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, remove, onValue, off } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const app = initializeApp(window.ML_FIREBASE_CONFIG);
// 폰 브라우저(사파리 개인정보 보호 모드, 앱 안 브라우저 등)에서 저장소가 막혀도 로그인되도록 순서대로 시도
let auth;
try {
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence] });
} catch (e) { auth = getAuth(app); }
auth.languageCode = "ko";
const db = getDatabase(app);

const ML = window.ML = {
  ready: false,
  user: null,          // { uid, email, name }
  profile: null,
  progress: {},        // { itemId: { startedAt, updatedAt, steps:{}, metrics:{}, note, link, goalDate } }
};
const emit = (name) => document.dispatchEvent(new CustomEvent(name));

const ERR = {
  "auth/email-already-in-use": "이미 가입된 이메일이에요. 로그인해 주세요.",
  "auth/invalid-email": "이메일 형식이 올바르지 않아요.",
  "auth/weak-password": "비밀번호가 너무 약해요. 8자 이상으로 정해 주세요.",
  "auth/invalid-credential": "이메일 또는 비밀번호가 맞지 않아요.",
  "auth/wrong-password": "이메일 또는 비밀번호가 맞지 않아요.",
  "auth/user-not-found": "이메일 또는 비밀번호가 맞지 않아요.",
  "auth/too-many-requests": "시도가 너무 많아요. 잠시 후 다시 해 주세요.",
  "auth/network-request-failed": "인터넷 연결을 확인해 주세요.",
  "auth/operation-not-allowed": "이 로그인 방법이 아직 켜져 있지 않아요.",
  "auth/internal-error": "로그인 서버와 연결하지 못했어요. 크롬이나 사파리에서 다시 열어 주세요.",
  "auth/web-storage-unsupported": "이 브라우저는 로그인 정보를 저장할 수 없어요. 크롬이나 사파리에서 열어 주세요.",
  "auth/user-disabled": "사용이 중지된 계정이에요.",
  "auth/missing-password": "비밀번호를 입력해 주세요.",
  "PERMISSION_DENIED": "저장 권한이 없어요. 다시 로그인해 주세요."
};
ML.message = (e) => {
  const code = e?.code || "";
  if (/referer|referrer|api-key-not-valid|requests-from/i.test(code + " " + (e?.message || "")))
    return "이 브라우저에서는 로그인 요청이 막혔어요. 카카오톡·네이버 앱 안에서 열었다면 '다른 브라우저로 열기'로 크롬이나 사파리에서 열어 주세요. (" + code + ")";
  const known = ERR[code] || ERR[(e?.message || "").match(/PERMISSION_DENIED/)?.[0]];
  return known || "잠시 후 다시 시도해 주세요." + (code ? " (" + code + ")" : "");
};

let progressRef = null;
onAuthStateChanged(auth, async (u) => {
  if (progressRef) { off(progressRef); progressRef = null; }
  if (!u) {
    Object.assign(ML, { user: null, profile: null, progress: {}, ready: true });
    emit("ml:auth"); emit("ml:progress");
    return;
  }
  ML.user = { uid: u.uid, email: u.email, name: u.displayName || (u.email || "").split("@")[0] };
  try {
    const snap = await get(ref(db, `users/${u.uid}`));
    ML.profile = snap.val();
    if (!ML.profile) {               // 가입 직후 프로필 저장이 실패했던 경우 다시 만든다
      ML.profile = { name: ML.user.name.slice(0, 40), createdAt: Date.now() };
      await set(ref(db, `users/${u.uid}`), ML.profile);
    }
    ML.user.name = ML.profile.name || ML.user.name;
  } catch (e) { console.warn("profile", e); }
  ML.ready = true;
  emit("ml:auth");
  progressRef = ref(db, `progress/${u.uid}`);
  onValue(progressRef, (snap) => { ML.progress = snap.val() || {}; emit("ml:progress"); },
    (e) => console.warn("progress", e));
});

ML.signUp = async ({ name, email, password }) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  const profile = { name, createdAt: Date.now() };
  await set(ref(db, `users/${cred.user.uid}`), profile);
  ML.profile = profile;
  if (ML.user) { ML.user.name = name; emit("ml:auth"); }
};
ML.signIn = ({ email, password }) => signInWithEmailAndPassword(auth, email, password);
ML.signOut = () => signOut(auth);
ML.resetPassword = (email) => sendPasswordResetEmail(auth, email);

// 항목 하나의 진행 상황을 부분 수정. 처음이면 startedAt 을 만든다.
ML.saveItem = async (itemId, patch = {}) => {
  if (!ML.user) throw new Error("login");
  const now = Date.now();
  const cur = ML.progress[itemId];
  const base = { updatedAt: now };
  if (!cur) base.startedAt = now;
  const flat = {};
  for (const [k, v] of Object.entries({ ...patch, ...base })) {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const [k2, v2] of Object.entries(v)) flat[`${k}/${k2}`] = v2 === false || v2 === "" ? null : v2;
    } else flat[k] = v === "" ? null : v;
  }
  if (!cur) flat.startedAt = now;
  // 로컬에도 먼저 반영해 화면이 바로 바뀌게
  const next = JSON.parse(JSON.stringify(cur || {}));
  for (const [k, v] of Object.entries(flat)) {
    const [a, b] = k.split("/");
    if (b) { next[a] = next[a] || {}; v === null ? delete next[a][b] : next[a][b] = v; }
    else v === null ? delete next[a] : next[a] = v;
  }
  ML.progress = { ...ML.progress, [itemId]: next };
  emit("ml:progress");
  await update(ref(db, `progress/${ML.user.uid}/${itemId}`), flat);
};
ML.removeItem = (itemId) => remove(ref(db, `progress/${ML.user.uid}/${itemId}`));
ML.setFocus = (trackId) => update(ref(db, `users/${ML.user.uid}`), { focus: trackId });

emit("ml:ready");
