const fs = require('fs');
const path = require('path');

/**
 * Decodes base64 image data and saves it directly to the local server folder.
 * @param {string} base64Data - Base64 Data URI (e.g. data:image/png;base64,...)
 * @returns {string} - Public file URL relative path (e.g. /uploads/img-xxxxxx.png)
 */
exports.saveBase64Image = (base64Data) => {
  if (!base64Data) return '';

  // If the path is already saved locally or references a web URL, return as is
  if (base64Data.startsWith('/uploads/')) return base64Data;
  if (base64Data.startsWith('http://') || base64Data.startsWith('https://')) return base64Data;

  try {
    // Match base64 regex patterns
    const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 string format');
    }

    const mimeType = matches[1];
    const base64Content = matches[2];

    // Determine extension
    let extension = 'jpg';
    if (mimeType.includes('png')) extension = 'png';
    else if (mimeType.includes('gif')) extension = 'gif';
    else if (mimeType.includes('webp')) extension = 'webp';

    // Generate unique name
    const filename = `img-${Date.now()}-${Math.floor(Math.random() * 100000)}.${extension}`;
    
    // Server root uploads folder is at ../uploads relative to this utility
    const filePath = path.join(__dirname, '../uploads', filename);

    // Write binary buffer to server disk
    fs.writeFileSync(filePath, Buffer.from(base64Content, 'base64'));

    return `/uploads/${filename}`;
  } catch (error) {
    console.error('Error saving base64 profile image:', error);
    throw new Error('Failed to save profile picture locally: ' + error.message);
  }
};
