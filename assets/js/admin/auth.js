import { onAuthStateChanged, sendEmailVerification, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, getSiteRoot, isFirebaseConfigured } from '../firebase.js';
import { adminEmail } from '../configuration.js';

const form = document.querySelector('#admin-login-form');
const status = document.querySelector('#admin-auth-status');
const button = document.querySelector('#admin-login-submit');
let submitting = false;

function showStatus(message, state = 'error') {
  status.textContent = message;
  status.dataset.state = state;
}

if (!isFirebaseConfigured || !auth) {
  showStatus('Firebase is not configured. Follow the setup steps in README.md.');
  button.disabled = true;
} else {
  button.disabled = true;
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      button.disabled = false;
      return;
    }
    if (submitting) return;
    try {
      if (user.email !== adminEmail) {
        await signOut(auth);
        showStatus(`Only ${adminEmail} can access the admin panel.`);
      } else if (!user.emailVerified) {
        await signOut(auth);
        showStatus(`Verify ${adminEmail} using the link sent to your inbox, then sign in again.`);
      } else {
        window.location.replace(`${getSiteRoot()}admin/projects.html`);
      }
    } catch (error) {
      showStatus(`Administrator access could not be verified: ${error.message}`);
    }
  });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity() || !auth) return;

  const values = new FormData(form);
  const email = String(values.get('email') || '').trim();
  const password = String(values.get('password') || '');
  button.disabled = true;
  button.textContent = 'Signing in…';
  submitting = true;
  status.textContent = '';
  delete status.dataset.state;

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    if (result.user.email !== adminEmail) {
      await signOut(auth);
      throw new Error(`Only ${adminEmail} can access the admin panel.`);
    }
    if (!result.user.emailVerified) {
      try {
        await sendEmailVerification(result.user);
      } finally {
        await signOut(auth);
      }
      showStatus(`A verification link was sent to ${adminEmail}. Verify your email, then sign in again.`, 'success');
      return;
    }
    window.location.replace(`${getSiteRoot()}admin/projects.html`);
  } catch (error) {
    const messages = {
      'auth/invalid-credential': 'The email or password is incorrect.',
      'auth/user-not-found': 'No administrator account exists for this email.',
      'auth/wrong-password': 'The password is incorrect.',
      'auth/invalid-email': 'Enter a valid administrator email address.',
      'auth/too-many-requests': 'Too many sign-in attempts. Wait a moment and try again.',
      'auth/operation-not-allowed': 'Email/password sign-in is disabled in Firebase Authentication.',
      'auth/unauthorized-domain': 'This website domain is not authorized in Firebase Authentication.'
    };
    showStatus(messages[error.code] || error.message || 'Sign in failed. Please try again.');
  } finally {
    submitting = false;
    button.disabled = false;
    button.textContent = 'Sign in';
  }
});
