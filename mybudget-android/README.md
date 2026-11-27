# MY BUDGET TRACKER – Android app

1. Apps Script: add `apps-script/Api.gs` as a file named **Api**, set Script property `API_KEY`, Deploy → New version → Execute as *Me*, Access *Anyone*.
2. Build the APK: push this folder to a GitHub repo → Actions → "Build APK" → download artifact `MyBudgetTracker-apk` (app-debug.apk).
   Or locally: `npm install && npx cap add android && npx cap sync android && cd android && ./gradlew assembleDebug`.
3. Install the APK on the phone, enter the /exec URL + API_KEY once. The app auto-updates Design.html from your script.
