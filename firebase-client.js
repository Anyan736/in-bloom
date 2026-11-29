(() => {
  async function connect(config) {
    const sdk = 'https://www.gstatic.com/firebasejs/12.17.1/';
    const [app, authApi, store] = await Promise.all([
      import(sdk + 'firebase-app.js'),
      import(sdk + 'firebase-auth.js'),
      import(sdk + 'firebase-firestore-lite.js'),
    ]);
    const firebaseApp = app.initializeApp(config);
    const auth = authApi.getAuth(firebaseApp);
    auth.languageCode = 'ru';
    const db = store.getFirestore(firebaseApp);
    const learner = uid => store.doc(db, 'learners', uid);
    const progress = uid => store.doc(db, 'progress', uid);
    const deserialize = snapshot => snapshot.exists() ? JSON.parse(snapshot.data().json) : null;
    const verified = {
      url: location.origin + location.pathname + '#account',
      handleCodeInApp: false,
    };

    return {
      watch(callback) { return authApi.onAuthStateChanged(auth, callback); },
      async register(email, password, name) {
        const { user } = await authApi.createUserWithEmailAndPassword(auth, email, password);
        await authApi.updateProfile(user, { displayName: name });
        await authApi.sendEmailVerification(user, verified);
      },
      login(email, password) { return authApi.signInWithEmailAndPassword(auth, email, password); },
      logout() { return authApi.signOut(auth); },
      reset(email) { return authApi.sendPasswordResetEmail(auth, email, verified); },
      resend(user) { return authApi.sendEmailVerification(user, verified); },
      async verify(user) {
        await authApi.reload(user);
        if (user.emailVerified) await authApi.getIdToken(user, true);
        return user.emailVerified;
      },
      async snapshot(uid) {
        const [saved, profile] = await Promise.all([store.getDoc(progress(uid)), store.getDoc(learner(uid))]);
        return { progress: deserialize(saved), name: profile.data()?.name };
      },
      async owner(uid) {
        return (await store.getDoc(store.doc(db, 'operators', uid))).exists();
      },
      async save(uid, reconcile, summary, fallbackName, newName) {
        return store.runTransaction(db, async transaction => {
          const [existing, profile] = await Promise.all([transaction.get(progress(uid)), transaction.get(learner(uid))]);
          if (auth.currentUser?.uid !== uid) throw new Error('Account changed');
          const next = reconcile(deserialize(existing));
          const json = JSON.stringify(next);
          const name = newName ?? profile.data()?.name ?? fallbackName;
          if (json !== existing.data()?.json || !profile.exists() || name !== profile.data().name) {
            transaction.set(progress(uid), { json });
            transaction.set(learner(uid), { ...summary(next), name, updatedAt: store.serverTimestamp() });
          }
          return { progress: next, name };
        });
      },
      async list(after) {
        const filters = [store.orderBy('updatedAt', 'desc')];
        if (after) filters.push(store.startAfter(after));
        filters.push(store.limit(50));
        const result = await store.getDocs(store.query(store.collection(db, 'learners'), ...filters));
        return { items: result.docs.map(doc => doc.data()), after: result.size === 50 ? result.docs.at(-1) : null };
      },
    };
  }

  globalThis.BloomFirebase = { connect };
})();
