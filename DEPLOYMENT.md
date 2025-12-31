# Deployment Guide (Ubuntu VPS)

This guide provides the exact steps to deploy your Next.js application on a Linux VPS (Ubuntu) using Nginx and PM2.

## 1. Update and Upgrade Server
Connect to your server via SSH and run:
```bash
sudo apt update && sudo apt upgrade -y
```

## 2. Install Node.js (v20), Nginx, and PM2
We will install Node.js version 20 (LTS).
```bash
# Install Curl
sudo apt install curl -y

# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify Node version (should be v20.x.x)
node -v

# Install Nginx
sudo apt install nginx -y

# Install PM2 (Process Manager) globally
sudo npm install -g pm2
```

## 3. Get Your Code onto the Server
Choose **Option A** (Git) or **Option B** (SFTP).

### Option A: Using Git (Recommended)
```bash
# Install Git
sudo apt install git -y

# Clone your repository (Replace URL with yours)
# If it's private, you'll need to generate an SSH key or use a Personal Access Token
git clone https://github.com/YOUR_USERNAME/webly-repo.git

# Enter the directory
cd webly-repo
```

### Option B: Using SFTP (FileZilla)
1. Open FileZilla on your local computer.
2. Connect to your VPS (IP, Username, Password/Key).
3. Drag and drop your project folder to `/var/www/webly` or your home directory.
   > **Important:** Do NOT upload `node_modules` or `.next` folders. We will generate them on the server.
4. On the server terminal:
```bash
cd /var/www/webly
```

## 4. Install Dependencies & Build
Run these commands inside your project folder:
```bash
# Install libraries
npm install

# Build the Next.js application for production
npm run build
```

## 5. Start the Application with PM2
PM2 keeps your app running in the background and restarts it if it crashes.
```bash
# Start the app
pm2 start npm --name "webly-app" -- start

# Save the list so it starts on reboot
pm2 save

# Generate startup script (Follow the instruction output by this command)
pm2 startup
```

## 6. Configure Nginx as Reverse Proxy
This masks port 3000 and serves your app on port 80 (standard HTTP).

1. Create a new Nginx config file:
```bash
sudo nano /etc/nginx/sites-available/webly
```

2. Paste the following code into the editor (Right-click to paste):
```nginx
server {
    listen 80;
    server_name _;  # Replace '_' with your domain (e.g., example.com) if you have one

    # Serve static assets (images) directly from the public folder
    # This fixes 404 errors for logo.png and dashboard-mockup.png
    location ~ \.(png|jpg|jpeg|gif|ico|svg)$ {
        root /var/www/WebLY-Platform/public;  # IMPORTANT: Update this path to match your actual project folder!
        try_files $uri $uri/ @nextjs;
        expires 30d;
        access_log off;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location @nextjs {
        proxy_pass http://localhost:3000;
    }
}
```

### Important: Fix Permissions
If images are still returning 404, run this command to verify Nginx can read the folder:
```bash
# Give ownership to Nginx user (www-data)
sudo chown -R www-data:www-data /var/www/WebLY-Platform

# Set correct read permissions
sudo chmod -R 755 /var/www/WebLY-Platform
```
   > Press `Ctrl+X` to exit, then `Y` to save, then `Enter`.

3. Enable the site and restart Nginx:
```bash
# Create symbolic link
sudo ln -s /etc/nginx/sites-available/webly /etc/nginx/sites-enabled/

# Remove default Nginx page (Optional but good practice)
sudo rm /etc/nginx/sites-enabled/default

# Test configuration for errors
sudo nginx -t

# Restart Nginx to apply changes
sudo systemctl restart nginx
```

## 7. Firewall (UFW)
Ensure HTTP traffic is allowed.
```bash
sudo ufw allow 'Nginx Full'
```

---
**Done!** visit your server's IP address (http://YOUR_SERVER_IP) in your browser. You should see your Next.js app running.
