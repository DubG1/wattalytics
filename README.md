# wattalytics quick start

1. Install [Node.js LTS](https://nodejs.org/) and [Git](https://git-scm.com/).
2. Clone the project and install its dependencies:

   ```sh
   git clone https://github.com/dubg1/wattalytics.git
   cd wattalytics
   npm ci
   ```

3. Install Expo Go on your phone. On an iPhone, sign in to Expo Go and the terminal with the same Expo account:

   ```sh
   npx expo login
   ```

4. Start the app:

   ```sh
   npm start
   ```

5. Connect your phone and computer to the same Wi-Fi. Scan the QR code with your iPhone camera or with Expo Go on Android.

# Development guide

## Branches and committing

always create a new branch for features or fixes, commit code changes according to naming conventions

`feat: <msg>` a feature was added

`fix: <msg>` a bug/error was fixed

`refactor: <msg>` code changes that did not change any functionality

`chore: <msg>` anything else e.g. add applied supabase migration

## Pull Requests

the master branch is protected so code can only be added from another branch via a pull request

create a new pull request in github and assign @DubG1 as a reviewer, only if the PR is approved it is possible to merge it
