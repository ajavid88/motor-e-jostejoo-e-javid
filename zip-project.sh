#!/usr/bin/env bash
set -e

PROJECT_NAME="Motor_e-jostejoo_e-Javid"
ZIP_NAME="${PROJECT_NAME}.zip"

# پاک کردن زیپ قبلی اگر وجود دارد
rm -f "$ZIP_NAME"

# ساخت زیپ از فایل‌های پروژه (بدون node_modules)
zip -r "$ZIP_NAME" \
  package.json \
  render.yaml \
  .gitignore \
  server/ \
  public/ \
  zip-project.sh

echo "✅ Created: $ZIP_NAME"