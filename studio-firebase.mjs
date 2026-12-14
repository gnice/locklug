import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, updateProfile, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore, collection, doc, addDoc, deleteDoc, getDocs, orderBy, query, serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js';

const app = initializeApp({
  apiKey: 'AIzaSyDuBs5P1JeTZxGb5DoCk3OMTXYzGDgbkLk',
  authDomain: 'locklug-studio.firebaseapp.com',
  projectId: 'locklug-studio',
  appId: '1:252072907225:web:b2a4d4d6b2d968fad989c8'
});
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

export function signIn() {
  return signInWithPopup(auth, provider);
}

export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
  }
}

export async function request(path, method, data) {
  await auth.authStateReady();
  if (method === 'POST' && path === 'signup') {
    await createUserWithEmailAndPassword(auth, data.email, data.password);
  } else if (method === 'POST' && path === 'signin') {
    await signInWithEmailAndPassword(auth, data.email, data.password);
  }
  if (path === 'signout' && method === 'POST') await signOut(auth);
  const user = auth.currentUser;
  if (!user) {
    if (path === 'session' || path === 'signout') return {user: null, bikes: []};
    throw new Error('Sign in again to access your cloud saves.');
  }

  const bikes = collection(db, 'users', user.uid, 'bikes');
  const removal = /^bikes\/([A-Za-z0-9]+)$/.exec(path);
  let createdBike;
  let removedBikeId;
  if (path === 'profile' && method === 'PATCH') {
    await updateProfile(user, {displayName: data.name});
  } else if (path === 'bikes' && method === 'POST') {
    const {name, preset, settings, currentBike, paint, environment} = data;
    const build = {name, preset, settings, currentBike, paint, environment};
    const created = await addDoc(bikes, {name, build: JSON.stringify(build), createdAt: serverTimestamp()});
    createdBike = {...build, id: created.id};
  } else if (removal && method === 'DELETE') {
    await deleteDoc(doc(bikes, removal[1]));
    removedBikeId = removal[1];
  } else if (!['session', 'signin', 'signup'].includes(path)) {
    throw new Error('This action is unavailable for cloud saves.');
  }

  const account = {user: {email: user.email, name: user.displayName || ''}};
  if (createdBike || removedBikeId) return {...account, createdBike, removedBikeId};
  if (method === 'PATCH') return account;
  const saved = await getDocs(query(bikes, orderBy('createdAt', 'desc')));
  return {
    ...account,
    bikes: saved.docs.flatMap(entry => {
      try {
        return [{...JSON.parse(entry.data().build), id: entry.id, galleryId: undefined}];
      } catch {
        return [];
      }
    })
  };
}
