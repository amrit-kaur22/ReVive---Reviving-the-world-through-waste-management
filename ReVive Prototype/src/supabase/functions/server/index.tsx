import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client for server operations
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-94192b22/health", (c) => {
  return c.json({ status: "ok" });
});

// Authentication endpoints
app.post("/make-server-94192b22/signup", async (c) => {
  try {
    const { email, password, role, name, mobile } = await c.req.json();

    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      user_metadata: {
        name: name,
        role: role, // 'citizen', 'worker', 'admin'
        mobile: mobile,
        segregation_score: role === 'citizen' ? 0 : undefined,
        reward_points: role === 'citizen' ? 0 : undefined
      },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: `Signup failed: ${error.message}` }, 400);
    }

    // Store additional user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email: email,
      name: name,
      role: role,
      mobile: mobile,
      segregation_score: role === 'citizen' ? 0 : undefined,
      reward_points: role === 'citizen' ? 0 : undefined,
      created_at: new Date().toISOString()
    });

    return c.json({ user: data.user, message: 'User created successfully' });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: `Signup failed: ${error}` }, 500);
  }
});

// Get user profile
app.get("/make-server-94192b22/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    return c.json({ user: userData || user });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return c.json({ error: `Profile fetch failed: ${error}` }, 500);
  }
});

// Update user profile
app.put("/make-server-94192b22/profile", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const updates = await c.req.json();
    const existingData = await kv.get(`user:${user.id}`) || {};
    const updatedData = { ...existingData, ...updates, id: user.id };

    await kv.set(`user:${user.id}`, updatedData);
    return c.json({ user: updatedData, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Profile update error:', error);
    return c.json({ error: `Profile update failed: ${error}` }, 500);
  }
});

// Report waste complaint
app.post("/make-server-94192b22/complaints", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { photo, location, description } = await c.req.json();
    const complaintId = `complaint:${Date.now()}:${user.id}`;

    const complaint = {
      id: complaintId,
      user_id: user.id,
      photo: photo,
      location: location,
      description: description,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await kv.set(complaintId, complaint);
    return c.json({ complaint, message: 'Complaint registered successfully' });
  } catch (error) {
    console.error('Complaint creation error:', error);
    return c.json({ error: `Complaint creation failed: ${error}` }, 500);
  }
});

// Get user's complaints
app.get("/make-server-94192b22/complaints", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const complaints = await kv.getByPrefix('complaint:');
    const userComplaints = complaints.filter(c => c.user_id === user.id);
    return c.json({ complaints: userComplaints });
  } catch (error) {
    console.error('Complaints fetch error:', error);
    return c.json({ error: `Complaints fetch failed: ${error}` }, 500);
  }
});

// Admin: Get all complaints
app.get("/make-server-94192b22/admin/complaints", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const complaints = await kv.getByPrefix('complaint:');
    return c.json({ complaints });
  } catch (error) {
    console.error('Admin complaints fetch error:', error);
    return c.json({ error: `Admin complaints fetch failed: ${error}` }, 500);
  }
});

// Admin: Update complaint status
app.put("/make-server-94192b22/admin/complaints/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }

    const complaintId = c.req.param('id');
    const { status, assigned_worker } = await c.req.json();

    const complaint = await kv.get(complaintId);
    if (!complaint) {
      return c.json({ error: 'Complaint not found' }, 404);
    }

    const updatedComplaint = {
      ...complaint,
      status,
      assigned_worker,
      updated_at: new Date().toISOString()
    };

    await kv.set(complaintId, updatedComplaint);
    return c.json({ complaint: updatedComplaint, message: 'Complaint updated successfully' });
  } catch (error) {
    console.error('Complaint update error:', error);
    return c.json({ error: `Complaint update failed: ${error}` }, 500);
  }
});

// Training progress tracking
app.post("/make-server-94192b22/training/progress", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Authorization token required' }, 401);
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (!user || error) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { module_id, completed, quiz_score } = await c.req.json();
    const progressId = `training:${user.id}:${module_id}`;

    const progress = {
      user_id: user.id,
      module_id,
      completed,
      quiz_score,
      completed_at: completed ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    };

    await kv.set(progressId, progress);

    // Award points if completed
    if (completed && quiz_score >= 80) {
      const userData = await kv.get(`user:${user.id}`);
      if (userData) {
        userData.reward_points = (userData.reward_points || 0) + 50;
        await kv.set(`user:${user.id}`, userData);
      }
    }

    return c.json({ progress, message: 'Training progress updated' });
  } catch (error) {
    console.error('Training progress error:', error);
    return c.json({ error: `Training progress update failed: ${error}` }, 500);
  }
});

// Get leaderboard
app.get("/make-server-94192b22/leaderboard", async (c) => {
  try {
    const users = await kv.getByPrefix('user:');
    const citizens = users
      .filter(u => u.role === 'citizen')
      .sort((a, b) => (b.reward_points || 0) - (a.reward_points || 0))
      .slice(0, 10)
      .map(u => ({
        name: u.name,
        reward_points: u.reward_points || 0,
        segregation_score: u.segregation_score || 0
      }));

    return c.json({ leaderboard: citizens });
  } catch (error) {
    console.error('Leaderboard fetch error:', error);
    return c.json({ error: `Leaderboard fetch failed: ${error}` }, 500);
  }
});

Deno.serve(app.fetch);