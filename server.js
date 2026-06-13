const express = require("express");
const admin = require("firebase-admin");

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const databaseURL = process.env.FIREBASE_DATABASE_URL;
const wakeSecret = process.env.WAKE_SECRET;

if (!serviceAccountJson) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is required");
if (!databaseURL) throw new Error("FIREBASE_DATABASE_URL is required");
if (!wakeSecret) throw new Error("WAKE_SECRET is required");

admin.initializeApp({
  credential: admin.credential.cert(JSON.parse(serviceAccountJson)),
  databaseURL,
});

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ ok: true });
});

app.post("/wake", async (req, res) => {
  try {
    const auth = req.header("authorization") || "";
    if (auth !== `Bearer ${wakeSecret}`) {
      return res.status(401).json({ ok: false, error: "unauthorized" });
    }

    const { hostId, action } = req.body || {};
    if (!hostId || !action) {
      return res.status(400).json({ ok: false, error: "hostId and action are required" });
    }

    const tokenSnapshot = await admin.database().ref(`/hosts/${hostId}/fcmToken`).get();
    const token = tokenSnapshot.val();
    if (!token) {
      return res.status(404).json({ ok: false, error: "fcmToken not found" });
    }

    const messageId = await admin.messaging().send({
      token,
      android: {
        priority: "high",
      },
      data: {
        action: String(action),
        hostId: String(hostId),
      },
    });

    res.json({ ok: true, messageId });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Wake server listening on ${port}`);
});
