import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut, updateProfile, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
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

const emailActions = new Set(['signin', 'signup', 'reset-password', 'resend-verification']);

function accountError(error) {
  const messages = {
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Email or password is incorrect. If you used Google, continue with Google.',
    'auth/user-not-found': 'Email or password is incorrect. If you used Google, continue with Google.',
    'auth/wrong-password': 'Email or password is incorrect. If you used Google, continue with Google.',
    'auth/email-already-in-use': 'Try signing in, resetting your password, or continuing with Google if you used it before.',
    'auth/weak-password': 'Choose a stronger password with at least 12 characters.',
    'auth/password-does-not-meet-requirements': 'Choose a stronger password with at least 12 characters.',
    'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
    'auth/network-request-failed': 'Could not reach the account service. Check your connection and try again.',
    'auth/operation-not-allowed': 'Email accounts are not available yet. You can still continue with Google.'
  };
  return new Error(messages[error?.code] || 'Could not complete the email request. Please try again.');
}

async function emailAction(path, data) {
  const email = data?.email?.trim() || '';
  const password = data?.password || '';
  const signedOut = authNotice => ({user: null, bikes: [], authNotice});
  if (auth.currentUser) throw new Error('Sign out before switching accounts.');
  if (!email) throw new Error('Enter your email address.');
  if (path === 'signup' && password.length < 12) throw new Error('Choose a password with at least 12 characters.');
  try {
    if (path === 'reset-password') {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (error) {
        if (error.code !== 'auth/user-not-found') throw error;
      }
      return signedOut('If there is a password account for that email, a reset link will arrive shortly.');
    }
    if (path === 'signup') {
      const {user} = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await sendEmailVerification(user);
        return signedOut('Check your email for a verification link, then sign in.');
      } catch {
        return signedOut('Account created, but the verification email could not be sent. Use Resend verification to try again.');
      } finally {
        await signOut(auth);
      }
    }
    const {user} = await signInWithEmailAndPassword(auth, email, password);
    if (path === 'resend-verification') {
      try {
        if (!user.emailVerified) await sendEmailVerification(user);
        return signedOut(user.emailVerified ? 'Email already verified. You can sign in now.' : 'Verification link sent. Check your email, then sign in.');
      } finally {
        await signOut(auth);
      }
    }
    if (!user.emailVerified) {
      await signOut(auth);
      return signedOut('Verify your email before signing in. You can resend the verification link below.');
    }
  } catch (error) {
    throw accountError(error);
  }
  return request('session', 'GET');
}

export async function request(path, method, data) {
  await auth.authStateReady();
  if (method === 'POST' && emailActions.has(path)) return emailAction(path, data);
  if (path === 'signout' && method === 'POST') await signOut(auth);
  if (auth.currentUser && !auth.currentUser.emailVerified && auth.currentUser.providerData.some(p => p.providerId === 'password')) await signOut(auth);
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
  } else if (path !== 'session') {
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
