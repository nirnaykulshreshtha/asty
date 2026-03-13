#!/bin/bash

# Script to remove and reinstall @paykit/react from GitHub
# This ensures we get the latest version from the git repository

echo "Removing @paykit/react from node_modules..."
rm -rf node_modules/@paykit/react

echo "Removing package from package-lock.json..."
npm uninstall @paykit/react

echo "Installing updated @paykit/react from GitHub..."
npm install github:nirnaykulshreshtha/payment-widget#v1.8

echo "Payment widget package update completed!"

