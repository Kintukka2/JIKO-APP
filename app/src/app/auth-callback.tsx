// Where Apple and Google sign-in comes back to. The browser session closes itself (see lib/account.ts);
// anything that still lands here goes home.
import { Redirect } from 'expo-router';

import '@/lib/account';

export default function AuthCallback() {
  return <Redirect href="/" />;
}
