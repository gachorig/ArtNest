const { execSync } = require('child_process');

try {
    console.log('\x1b[36m%s\x1b[0m', 'Starting packaging process...');

    // Ensure build is run first
    console.log('\x1b[33m%s\x1b[0m', 'Ensuring latest build...');
    require('./build');

    console.log('\x1b[33m%s\x1b[0m', 'Running Electron Builder...');
    execSync('npx electron-builder', { stdio: 'inherit' });

    console.log('\x1b[32m%s\x1b[0m', 'Packaging complete!');
} catch (error) {
    console.error('\x1b[31m%s\x1b[0m', 'Packaging failed.');
    process.exit(1);
}
