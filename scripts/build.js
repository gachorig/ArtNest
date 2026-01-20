const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

try {
    console.log('\x1b[36m%s\x1b[0m', 'Starting build process...');

    console.log('\x1b[33m%s\x1b[0m', '1. Compiling Electron Main Process...');
    execSync('npx tsc -p electron/tsconfig.json', { stdio: 'inherit' });

    console.log('\x1b[33m%s\x1b[0m', '2. Building React Frontend...');
    execSync('npx vite build', { stdio: 'inherit' });

    console.log('\x1b[32m%s\x1b[0m', 'Build complete successfully!');
} catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'Build failed.');
    process.exit(1);
}
