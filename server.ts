import express from "express";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import { requireAuth, AuthRequest } from "./src/middleware/auth.ts";
import { getOrCreateUser, getUserByUid } from "./src/db/users.ts";
import { db } from "./src/db/index.ts";
import { conversations, messages, conversationParticipants, users } from "./src/db/schema.ts";
import { eq, or, and, desc } from "drizzle-orm";

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Auth sync: Syncs Firebase user to Postgres on login
  app.post("/api/auth/sync", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { email, name, picture } = req.user!;
      const user = await getOrCreateUser(req.user!.uid, email || '', name, picture);
      res.json({ user });
    } catch (error: any) {
      console.error("Auth sync error:", error);
      res.status(500).json({ error: "Failed to sync user profile" });
    }
  });

  // Get current user profile
  app.get("/api/users/me", requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getUserByUid(req.user!.uid);
      if (!user) return res.status(404).json({ error: "User not found" });
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Search users for new conversation
  app.get("/api/users", requireAuth, async (req: AuthRequest, res) => {
    try {
      const q = req.query.q as string;
      if (!q) return res.json([]);
      // Basic search by email or name (case sensitive for simplicity, use ILIKE for better in production)
      const usersList = await db.select().from(users);
      const filtered = usersList.filter(u => 
        u.email.includes(q) || (u.displayName && u.displayName.includes(q))
      ).filter(u => u.uid !== req.user!.uid); // exclude self
      res.json(filtered);
    } catch (error) {
      res.status(500).json({ error: "Failed to search users" });
    }
  });

  // Get user's conversations
  app.get("/api/conversations", requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getUserByUid(req.user!.uid);
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      const parts = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, user.id));
      const convIds = parts.map(p => p.conversationId);
      
      if (convIds.length === 0) return res.json([]);

      // Fetch conversations manually
      const userConvs = [];
      for (const cid of convIds) {
        const c = await db.select().from(conversations).where(eq(conversations.id, cid));
        if (c.length) {
          userConvs.push(c[0]);
        }
      }

      res.json(userConvs);
    } catch (error) {
      console.error("Fetch conversations error:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // --- WhatsApp Webhook & API (Optional Feature) ---
  app.get("/api/whatsapp/status", (req, res) => {
    res.json({
      enabled: !!process.env.WHATSAPP_ACCESS_TOKEN && !!process.env.WHATSAPP_PHONE_NUMBER_ID
    });
  });

  app.post("/api/whatsapp/send", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { to, text, conversationId } = req.body;
      const token = process.env.WHATSAPP_ACCESS_TOKEN;
      const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

      if (!token || !phoneId) {
        return res.status(400).json({ error: "WhatsApp integration not configured" });
      }

      // Call Meta Graph API
      const waResponse = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: to,
          type: "text",
          text: { body: text }
        })
      });

      const waData = await waResponse.json();

      if (!waResponse.ok) {
        console.error("WhatsApp API Error:", waData);
        return res.status(500).json({ error: "Failed to send via WhatsApp" });
      }

      const user = await getUserByUid(req.user!.uid);
      
      // Save message to database
      if (conversationId && user) {
        await db.insert(messages).values({
          conversationId: parseInt(conversationId),
          senderId: user.id,
          content: text,
          isWhatsApp: true,
          whatsappMessageId: waData.messages?.[0]?.id,
          status: 'sent'
        });
      }

      res.json({ success: true, messageId: waData.messages?.[0]?.id });
    } catch (error) {
      console.error("Send WhatsApp error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/whatsapp/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

    if (mode && token) {
      if (mode === "subscribe" && token === verifyToken) {
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
    } else {
      res.sendStatus(400);
    }
  });

  app.post("/api/whatsapp/webhook", async (req, res) => {
    try {
      const body = req.body;
      
      if (body.object === 'whatsapp_business_account') {
        for (const entry of body.entry) {
          for (const change of entry.changes) {
            const value = change.value;
            
            if (value.messages && value.messages[0]) {
              const waMessage = value.messages[0];
              const fromPhone = waMessage.from; // Phone number
              const messageText = waMessage.text?.body;
              const waMessageId = waMessage.id;
              
              if (messageText) {
                // Find or create user by phone number
                let senderUsers = await db.select().from(users).where(eq(users.whatsappNumber, fromPhone));
                let sender;
                if (senderUsers.length > 0) {
                  sender = senderUsers[0];
                } else {
                  // Create a dummy user for the WhatsApp contact
                  const waName = value.contacts?.[0]?.profile?.name || fromPhone;
                  const newUsers = await db.insert(users).values({
                    uid: `wa:${fromPhone}`,
                    email: `${fromPhone}@whatsapp.dummy`,
                    displayName: waName,
                    whatsappNumber: fromPhone
                  }).returning();
                  sender = newUsers[0];
                }

                // Find or create conversation
                // For simplicity in webhook, if there's no existing active conversation for this user, create one.
                let convId;
                const existingParts = await db.select().from(conversationParticipants).where(eq(conversationParticipants.userId, sender.id));
                if (existingParts.length > 0) {
                  convId = existingParts[0].conversationId;
                } else {
                  const newConv = await db.insert(conversations).values({ type: 'whatsapp', title: sender.displayName }).returning();
                  convId = newConv[0].id;
                  await db.insert(conversationParticipants).values({ conversationId: convId, userId: sender.id });
                }

                // Insert message
                await db.insert(messages).values({
                  conversationId: convId,
                  senderId: sender.id,
                  content: messageText,
                  isWhatsApp: true,
                  whatsappMessageId: waMessageId,
                  status: 'delivered'
                });
                
                console.log(`Saved WhatsApp message from ${fromPhone}`);
              }
            }
          }
        }
      }
      res.status(200).send("EVENT_RECEIVED");
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).send("ERROR");
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: { server }
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
