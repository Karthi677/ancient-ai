import sharp from 'sharp';
import { mkdirSync } from 'fs';

mkdirSync('public/icons', { recursive: true });

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Gold circle with "A" — matches your app theme
const svg = `
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="80" fill="#0A0A0B"/>
  <circle cx="256" cy="256" r="200"
          fill="none" stroke="#F5A623" stroke-width="12"/>
  <text x="256" y="340"
        font-family="serif" font-size="260"
        font-weight="bold" fill="#F5A623"
        text-anchor="middle">A</text>
</svg>`;

async function generate() {
  for (const size of sizes) {
    await sharp(Buffer.from(svg))
      .resize(size, size)
      .png()
      .toFile(`public/icons/icon-${size}.png`);
    console.log(`Generated icon-${size}.png`);
  }
  console.log('All icons done!');
}

generate().catch(console.error);
