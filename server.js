import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist')));

import fs from 'fs';

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// API Routes
// Middleware for Checking Content-Type and Body
const checkJson = (req, res, next) => {
  if (req.method === 'POST' && !req.is('application/json')) {
    return res.status(400).json({ error: 'Content-Type must be application/json' });
  }
  next();
};

const checkAuth = (req, res, next) => {
  // Mock Auth Check
  // In production: verify firebase token here
  // const token = req.headers.authorization;
  // if (!token) return res.status(401).json({ error: 'Unauthorized: missing token' });
  next();
};

// API Routes
app.post('/api/user/upload-avatar', checkJson, checkAuth, (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'Empty request body. Ensure JSON is valid.' });
    }

    const { image } = req.body;

    if (!image) return res.status(400).json({ error: 'No image provided in body' });

    // Validate Format
    const matches = image.match(/^data:image\/([a-zA-Z0-9]+);base64,/);
    if (!matches || matches.length !== 2) {
      return res.status(400).json({ error: 'Invalid image format. Please use a valid image file.' });
    }

    const extension = matches[1].toLowerCase();
    const allowedTypes = ['jpeg', 'jpg', 'png', 'webp'];
    if (!allowedTypes.includes(extension)) {
      return res.status(400).json({ error: 'Unsupported file type. Only JPG, PNG, and WEBP are allowed.' });
    }

    // Decode
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    // Check if empty
    if (!base64Data) return res.status(400).json({ error: 'Image data is empty' });

    const buffer = Buffer.from(base64Data, 'base64');

    // Validate Size (5MB)
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File is too large. Maximum allowed size is 5MB.' });
    }

    const fileName = `avatar_${Date.now()}.${extension === 'jpeg' ? 'jpg' : extension}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, buffer);

    // Return public URL
    const fileUrl = `/uploads/${fileName}`;
    res.json({ url: fileUrl, success: true });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Server error while uploading image. Please try again.' });
  }
});

app.get('/api/user/activity', checkAuth, (req, res) => {
  // Mock Activity Data
  const activities = [
    { id: 1, user: 'أسامة محمد', action: 'تعديل', object: 'قمع منتج ديسمبر', time: 'منذ 5 دقائق', type: 'edit' },
    { id: 2, user: 'النظام', action: 'نشر', object: 'موقع شركتنا', time: 'منذ 2 ساعة', type: 'publish' },
    { id: 3, user: 'عميل جديد', action: 'شراء', object: 'قمع كورس اليوتيوب', amount: '250 ل.د', time: 'منذ 4 ساعات', type: 'sale' },
    { id: 4, user: 'سارة علي', action: 'إضافة', object: 'صورة جديدة إلى الأصول', time: 'أمس الساعة 4:30 م', type: 'upload' },
    { id: 5, user: 'أسامة محمد', action: 'تعديل', object: 'صفحة الهبوط الرئيسية', time: 'أمس الساعة 2:15 م', type: 'edit' },
  ];

  res.json(activities);
});

// System Status (In-memory for demo)
let systemStatus = {
  status: 'operational', // 'operational' | 'partial' | 'down'
  message: 'جميع الأنظمة تعمل بكفاءة'
};

app.get('/api/status', (req, res) => {
  res.json(systemStatus);
});

app.post('/api/status', checkJson, checkAuth, (req, res) => {
  const { status, message } = req.body;
  if (status) systemStatus.status = status;
  if (message) systemStatus.message = message;
  res.json({ success: true, systemStatus });
});

// API 404 Handler - MUST be before the catch-all '*'
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: 'API Endpoint not found' });
});

// Handle all other routes by serving the index.html from dist
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      // If dist/index.html doesn't exist, tell the user to build
      res.status(500).send(`
        <html>
          <head>
            <style>
              body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f3f4f6; color: #333; }
              .container { text-align: center; padding: 2rem; background: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
              code { background: #eee; padding: 4px 8px; border-radius: 4px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Build Required</h1>
              <p>The <code>dist/index.html</code> file was not found.</p>
              <p>Please run <code>npm run build</code> to compile the application.</p>
            </div>
          </body>
        </html>
      `);
    }
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
