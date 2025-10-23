#!/bin/bash

echo ""
echo "========================================"
echo "  Statsig Conversion Event Simulator"
echo "========================================"
echo ""

echo "Step 1: Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies"
    exit 1
fi

echo ""
echo "Step 2: Running setup..."
npm run setup
if [ $? -ne 0 ]; then
    echo "Error: Setup failed"
    exit 1
fi

echo ""
echo "========================================"
echo "  Setup Complete!"
echo "========================================"
echo ""
echo "Your Statsig project now has conversion events!"
echo "Check your Statsig console to see the data."
echo ""
