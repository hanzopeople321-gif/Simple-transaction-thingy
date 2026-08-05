#!/bin/bash

# Install dependencies
npm install

# Build Android APK
npx expo build:android

# Or if using EAS Build
# eas build -p android --profile preview