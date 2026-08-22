const fs = require('fs');
const path = require('path');

// 1x1 transparent PNG buffer fallback for icons
const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAA7SURBVHhe7cEBDQAAAMKg909tDwcUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8GIN0gABTzI1GgAAAABJRU5ErkJggg==";
const buffer = Buffer.from(pngBase64, 'base64');

['icon16.png', 'icon48.png', 'icon128.png'].forEach(filename => {
    fs.writeFileSync(path.join(__dirname, filename), buffer);
});
console.log('Icon PNGs generated successfully');
