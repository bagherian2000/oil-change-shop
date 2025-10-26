#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🚀 Starting Oil Change Shop Backend...\n');

// Check if backend directory exists
const backendDir = path.join(__dirname, 'oil-change-backend');
if (!fs.existsSync(backendDir)) {
  console.log('📁 Creating backend directory...');
  fs.mkdirSync(backendDir);
}

// Check if package.json exists
const packageJsonPath = path.join(backendDir, 'package.json');
if (!fs.existsSync(packageJsonPath)) {
  console.log('📦 Initializing backend project...');
  
  // Create package.json
  const packageJson = {
    "name": "oil-change-backend",
    "version": "1.0.0",
    "description": "Backend server for oil change shop",
    "main": "server.js",
    "scripts": {
      "start": "node server.js",
      "dev": "nodemon server.js"
    },
    "dependencies": {
      "express": "^4.18.2",
      "cors": "^2.8.5",
      "dotenv": "^16.3.1",
      "bcryptjs": "^2.4.3",
      "jsonwebtoken": "^9.0.2",
      "mysql2": "^3.6.0"
    },
    "devDependencies": {
      "nodemon": "^3.0.1"
    }
  };
  
  fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  
  // Install dependencies
  console.log('📥 Installing dependencies...');
  const npmInstall = spawn('npm', ['install'], { cwd: backendDir, stdio: 'inherit' });
  
  npmInstall.on('close', (code) => {
    if (code === 0) {
      console.log('✅ Dependencies installed successfully!');
      console.log('\n📋 Next steps:');
      console.log('1. Setup your MySQL database');
      console.log('2. Create the database tables (see BACKEND_SETUP.md)');
      console.log('3. Configure your .env file');
      console.log('4. Run: npm run dev');
    } else {
      console.log('❌ Failed to install dependencies');
    }
  });
} else {
  console.log('✅ Backend project already exists');
  console.log('🚀 Starting development server...');
  
  // Start the development server
  const server = spawn('npm', ['run', 'dev'], { cwd: backendDir, stdio: 'inherit' });
  
  server.on('close', (code) => {
    console.log(`Server exited with code ${code}`);
  });
  
  // Handle Ctrl+C
  process.on('SIGINT', () => {
    console.log('\n🛑 Stopping server...');
    server.kill('SIGINT');
    process.exit(0);
  });
}
