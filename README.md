# Air Screen Wake Server

Node.js Express wake server for the Android app.

## Render

1. Push this repo to GitHub.
2. Render: New Web Service.
3. Connect GitHub repo.
4. Root Directory: blank.
5. Runtime: Node.
6. Build Command: `npm install`.
7. Start Command: `npm start`.

## Environment Variables

```text
FIREBASE_DATABASE_URL=https://your-db.firebaseio.com
FIREBASE_SERVICE_ACCOUNT_JSON=<full service account JSON>
WAKE_SECRET=<private secret>
```

## API

```http
GET /
```

Returns:

```json
{ "ok": true }
```

```http
POST /wake
Authorization: Bearer <WAKE_SECRET>
Content-Type: application/json

{
  "hostId": "host-device-id",
  "action": "start_service"
}
```

The server reads `/hosts/{hostId}/fcmToken` from Firebase Realtime Database and sends a high-priority FCM data message.

## Android Setup

Set these constants in `WakeClient.kt`:

```kotlin
const val WAKE_SERVER_URL = "https://your-render-app.onrender.com"
const val WAKE_SECRET = "same-secret-as-render"
```

## Limitations

If the user force-stops the app, Android blocks FCM delivery until the user opens the app again. Render free services may sleep, so the first wake request can take 30-60 seconds.
