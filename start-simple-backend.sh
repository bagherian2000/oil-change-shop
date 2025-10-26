#!/bin/bash

echo "🚀 Starting Oil Change Shop Backend..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

# Check if package.json exists
if [ ! -f package.json ]; then
    echo "📦 Setting up backend..."
    cp package-backend.json package.json
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d node_modules ]; then
    echo "📥 Installing dependencies..."
    npm install
fi

# Start the server
echo "🚀 Starting server..."
echo "📊 Server will run on: http://localhost:5000"
echo "👤 Default admin: username=admin, password=admin123"
echo "👤 Default customer: username=customer, password=customer123"
echo
echo "Press Ctrl+C to stop the server"
echo

node simple-backend.js


