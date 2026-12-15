# Tickets app setup

About 15 minutes. You need a Google account and a GitHub account.

## Part 1: Firebase (the shared ticket list and logins)

1. Go to https://console.firebase.google.com and tap **Create a project**. Name it `tickets`. You can turn Google Analytics off. Tap **Create project**.
2. **Logins:** in the left menu open **Build > Authentication** and tap **Get started**. Choose **Email/Password**, switch it on and **Save**.
3. Open the **Users** tab and tap **Add user**. Add yourself, then each gate person, with an email and password. You'll give them these to sign in.
4. Still in Authentication, open **Settings > User actions** and untick **Enable create (sign-up)** so strangers can't make accounts.
5. **Database:** open **Build > Firestore Database** and tap **Create database**. Pick a location in Europe (for example `europe-west1`) and **production mode**.
6. In Firestore, open the **Rules** tab. Delete what's there and paste everything from `firestore.rules`. Replace the two example emails with yours and the gate staff's, in lowercase. Tap **Publish**. Whenever you add a staff member later, add their email here too.
7. **Connect the app:** tap the gear icon next to **Project Overview** > **Project settings**. Under **Your apps** tap the web icon `</>`, name it `Tickets`, and tap **Register app** (skip Firebase Hosting). Firebase shows a `firebaseConfig` block.
8. Open `config.js` from this folder in any text editor and replace each `PASTE...` value with the matching value from that block. Save it.

## Part 2: GitHub Pages (free hosting)

9. Go to https://github.com and create a **New repository** named `tickets`. Make it **Public**. Tap **Create repository**.
10. Tap **uploading an existing file**. Drag in **everything inside** this folder (index.html, config.js, sw.js, manifest.webmanifest, the icons, logo.png and the `lib` folder). Tap **Commit changes**.
11. Open the repo's **Settings > Pages**. Under **Branch** choose `main` and `/ (root)`, then **Save**. After a minute or two your app is live at `https://YOUR-USERNAME.github.io/tickets/`.
12. Back in Firebase: **Authentication > Settings > Authorized domains** > **Add domain**, and add `YOUR-USERNAME.github.io`.

## Part 3: Phones

13. Open `https://YOUR-USERNAME.github.io/tickets/` in **Chrome** and sign in.
14. Tap the three dots > **Install app** (or **Add to Home screen**). A **Tickets** icon appears on the home screen. On iPhone: Safari > Share > **Add to Home Screen**.
15. Do the same on each gate phone with that person's login.
16. At the gate: **Door check > Start camera scanner**, allow the camera, and point it at each QR. Green and a high beep means let them in. Red and a low buzz means no.

## Good to know

- The values in `config.js` are meant to be public. The logins and the email list in the rules are what keep the tickets safe.
- Phones need internet at the gate so the app can catch copied tickets.
- To change something later, edit the file on GitHub (pencil icon) and commit. Phones pick it up the next time the app opens with internet.
- Firebase's free plan is far more than two shows need.
