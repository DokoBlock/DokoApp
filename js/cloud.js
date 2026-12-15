// Datenbank-Baustein: Anmeldung (Firebase Authentication) und Datenbank (Cloud Firestore, Lite-Variante).
// Die App (js/app.js) spricht nur über window.Cloud mit diesem Baustein. Soll die Datenbank irgendwann
// gewechselt werden, muss nur diese Datei ersetzt werden.
import { initializeApp, deleteApp } from '../vendor/firebase/firebase-app.js';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, inMemoryPersistence,
  signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword,
  updatePassword, reauthenticateWithCredential, EmailAuthProvider
} from '../vendor/firebase/firebase-auth.js';
import {
  getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, query, where, writeBatch
} from '../vendor/firebase/firebase-firestore-lite.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
const db = getFirestore(app);

// Anmeldung per Name: intern wird daraus eine feste Kunst-Adresse (kein echtes Postfach).
const slug = n => String(n).trim().toLowerCase()
  .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFKD').replace(/[^a-z0-9]/g, '');
const mail = n => { const s = slug(n); if (!s) throw new Error('Bitte einen Namen eingeben.'); return s + '@' + firebaseConfig.authDomain; };

const MSG = {
  'auth/invalid-credential': 'Name oder Kennwort stimmt nicht.',
  'auth/wrong-password': 'Name oder Kennwort stimmt nicht.',
  'auth/user-not-found': 'Name oder Kennwort stimmt nicht.',
  'auth/invalid-email': 'Dieser Name kann nicht verwendet werden.',
  'auth/too-many-requests': 'Zu viele Versuche. Bitte einige Minuten warten und dann erneut versuchen.',
  'auth/network-request-failed': 'Keine Verbindung zum Internet.',
  'auth/email-already-in-use': 'Für diesen Namen gibt es schon einen Anmelde-Zugang. Zum Zurücksetzen erst den Zugang in der Firebase-Konsole löschen (siehe Anleitung).',
  'auth/weak-password': 'Das Kennwort ist zu schwach (mindestens 8 Zeichen).',
  'auth/requires-recent-login': 'Bitte zur Sicherheit erneut anmelden und dann noch einmal versuchen.',
  'permission-denied': 'Dafür fehlt die Berechtigung.',
  'unavailable': 'Die Datenbank ist gerade nicht erreichbar (kein Internet?).',
  'not-found': 'Nicht gefunden.'
};
const nice = e => { const m = MSG[e && e.code]; const x = new Error(m || (e && e.message) || 'Unbekannter Fehler.'); x.code = e && e.code; return x; };
const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw nice(e); } };

async function profile(uid) {
  const s = await getDoc(doc(db, 'users', uid));
  if (!s.exists()) { const e = new Error('Für diesen Zugang gibt es kein Nutzerprofil. Bitte beim Admin melden.'); e.code = 'no-profile'; throw e; }
  const d = s.data();
  return { uid, name: d.name, groups: d.groups || [], admin: !!d.admin, darstellung: d.darstellung || null };
}

const summary = (id, o, fp) => ({
  team: o.team || '', datum: o.datum || '', suffix: o.suffix || '', spieler: o.spieler || [],
  spiele: (o.spiele || []).length, locked: !!o.locked, comment: o.comment || '', fp: fp || ''
});

window.Cloud = {
  slug,
  onAuth(cb) { return onAuthStateChanged(auth, u => cb(u ? { uid: u.uid } : null)); },
  me: wrap(async () => auth.currentUser ? profile(auth.currentUser.uid) : null),

  login: wrap(async (name, pw) => {
    const c = await signInWithEmailAndPassword(auth, mail(name), pw);
    try { return await profile(c.user.uid); } catch (e) { await signOut(auth); throw e; }
  }),
  logout: wrap(() => signOut(auth)),

  setupNeeded: wrap(async () => !(await getDoc(doc(db, 'config', 'setup'))).exists()),
  firstAdmin: wrap(async (name, pw) => {
    const c = await createUserWithEmailAndPassword(auth, mail(name), pw);
    const b = writeBatch(db);
    b.set(doc(db, 'users', c.user.uid), { name: name.trim(), groups: [], admin: true });
    b.set(doc(db, 'config', 'setup'), { done: true, by: c.user.uid, at: new Date().toISOString() });
    await b.commit();
    return profile(c.user.uid);
  }),

  directory: wrap(async () => {
    const [u, g] = await Promise.all([getDocs(collection(db, 'users')), getDocs(collection(db, 'groups'))]);
    const users = u.docs.map(d => ({ uid: d.id, name: d.data().name, groups: d.data().groups || [], admin: !!d.data().admin }))
      .sort((a, b) => a.name.localeCompare(b.name, 'de'));
    const groups = {}; g.docs.forEach(d => { groups[d.id] = { euro: !!d.data().euro }; });
    return { users, groups };
  }),

  // Neuen Nutzer anlegen, ohne den angemeldeten Admin abzumelden: eigene, kurzlebige App-Instanz.
  createUser: wrap(async (name, pw, groups, admin) => {
    const tmp = initializeApp(firebaseConfig, 'anlegen-' + Date.now());
    try {
      const a2 = initializeAuth(tmp, { persistence: inMemoryPersistence });
      const c = await createUserWithEmailAndPassword(a2, mail(name), pw);
      await signOut(a2);
      await setDoc(doc(db, 'users', c.user.uid), { name: name.trim(), groups, admin: !!admin });
      return c.user.uid;
    } finally { await deleteApp(tmp); }
  }),
  // Darstellung (Farbschema usw.) des angemeldeten Nutzers – das einzige Feld, das jeder bei sich selbst ändern darf
  saveDarstellung: wrap(d => updateDoc(doc(db, 'users', auth.currentUser.uid), { darstellung: d })),
  saveUser: wrap((uid, data) => setDoc(doc(db, 'users', uid), data, { merge: true })),
  deleteUser: wrap(uid => deleteDoc(doc(db, 'users', uid))),
  saveGroup: wrap((name, data) => setDoc(doc(db, 'groups', name), data, { merge: true })),

  changePassword: wrap(async (oldPw, newPw) => {
    const u = auth.currentUser; if (!u) throw new Error('Nicht angemeldet.');
    await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, oldPw));
    await updatePassword(u, newPw);
  }),

  // Spielblöcke: vollständiger Block in "blocks", kleine Übersicht in "blockindex" (für die Liste).
  listBlocks: wrap(async me => {
    const ref = collection(db, 'blockindex');
    const snaps = me.admin ? [await getDocs(ref)]
      : await Promise.all(me.groups.map(g => getDocs(query(ref, where('team', '==', g)))));
    return snaps.flatMap(s => s.docs.map(d => ({ id: d.id, ...d.data() })))
      .sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
  }),
  getBlock: wrap(async id => {
    const s = await getDoc(doc(db, 'blocks', id));
    if (!s.exists()) throw nice({ code: 'not-found' });
    return { _id: id, ...s.data() };
  }),
  uploadBlock: wrap(async (id, o, by, fp) => {
    const data = JSON.parse(JSON.stringify(o)); delete data._id; delete data._rev;
    data.hochgeladen = { am: new Date().toISOString(), von: by || '' };
    const b = writeBatch(db);
    b.set(doc(db, 'blocks', id), data);
    b.set(doc(db, 'blockindex', id), summary(id, data, fp));
    await b.commit();
  }),
  setFingerprint: wrap((id, fp) => setDoc(doc(db, 'blockindex', id), { fp }, { merge: true })),
  deleteBlock: wrap(async id => {
    const b = writeBatch(db);
    b.delete(doc(db, 'blocks', id)); b.delete(doc(db, 'blockindex', id));
    await b.commit();
  })
};

window.dispatchEvent(new Event('doko-cloud'));
