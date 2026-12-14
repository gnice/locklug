import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, updateProfile, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail, sendEmailVerification, reload, getIdToken} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {getFirestore, collection, doc, setDoc, deleteDoc, getDocs, orderBy, query, serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore-lite.js';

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

export async function realViewAIToken(){
  await auth.authStateReady();
  const user=auth.currentUser;
  if(!user)throw new Error('Sign in with a verified LOCKLUG account to use Real View AI.');
  await reload(user);
  if(!user.emailVerified)throw new Error('Verify your email before using Real View AI.');
  return getIdToken(user,true);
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

  const account = {user: {email: user.email, name: user.displayName || '', verified: user.emailVerified}};
  if (path === 'verification' && method === 'POST') {
    if (!user.emailVerified) await sendEmailVerification(user);
    return {...account, bikes: []};
  }
  if (path === 'verify-status' || (path === 'session' && !user.emailVerified)) {
    await reload(user);
    if (user.emailVerified) await getIdToken(user, true);
    account.user.verified = user.emailVerified;
  }
  if (!account.user.verified) {
    if (path === 'signup') {
      try {
        await sendEmailVerification(user);
      } catch {
        return {...account, bikes: [], verificationEmailFailed: true};
      }
    } else if (!['session', 'signin', 'verify-status'].includes(path)) {
      throw Object.assign(new Error('Verify your email before saving bikes.'), {code: 'studio/email-unverified'});
    }
    return {...account, bikes: []};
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
    for (let attempt = 0; attempt < 3; attempt++) {
      const saved = await getDocs(bikes);
      const occupied = new Set(saved.docs.map(entry => entry.id));
      if (occupied.size >= 50) throw Object.assign(new Error('Remove a saved bike to make room for a new one.'), {code: 'studio/save-limit'});
      const id = Array.from({length: 50}, (_, i) => 'slot' + String(i).padStart(2, '0')).find(slot => !occupied.has(slot));
      try {
        await setDoc(doc(bikes, id), {name, build: JSON.stringify(build), createdAt: serverTimestamp()});
        createdBike = {...build, id};
        break;
      } catch (error) {
        if (error.code !== 'permission-denied' || attempt === 2) throw error;
      }
    }
  } else if (removal && method === 'DELETE') {
    await deleteDoc(doc(bikes, removal[1]));
    removedBikeId = removal[1];
  } else if (!['session', 'signin', 'signup', 'verify-status'].includes(path)) {
    throw new Error('This action is unavailable for cloud saves.');
  }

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
