import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'assets/starforge-icon.svg'), 'utf8');
const star = '<path d="M256 54 305 197 458 256 305 315 256 458 207 315 54 256 207 197Z" fill="#83e3ff"/><path d="m256 145 26 85 85 26-85 26-26 85-26-85-85-26 85-26Z" fill="#f4fdff"/><circle cx="256" cy="256" r="12" fill="#fff"/>';
const foreground = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><circle cx="256" cy="256" r="220" fill="#48caff" opacity=".12"/>' + star + '</svg>');
const sizes = { mdpi:48, hdpi:72, xhdpi:96, xxhdpi:144, xxxhdpi:192 };
for (const [density, size] of Object.entries(sizes)) {
  const dir = path.join(root, 'android/app/src/main/res', 'mipmap-' + density);
  fs.mkdirSync(dir, { recursive: true });
  await sharp(Buffer.from(source)).resize(size, size).png().toFile(path.join(dir, 'ic_launcher.png'));
  await sharp(Buffer.from(source)).resize(size, size).png().toFile(path.join(dir, 'ic_launcher_round.png'));
  await sharp(foreground).resize(size * 2, size * 2).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
}
const anydpi = path.join(root, 'android/app/src/main/res/mipmap-anydpi-v26');
fs.mkdirSync(anydpi, { recursive: true });
const adaptive = '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>';
fs.writeFileSync(path.join(anydpi, 'ic_launcher.xml'), adaptive);
fs.writeFileSync(path.join(anydpi, 'ic_launcher_round.xml'), adaptive);
const values = path.join(root, 'android/app/src/main/res/values');
fs.mkdirSync(values, { recursive: true });
fs.writeFileSync(path.join(values, 'ic_launcher_background.xml'), '<resources><color name="ic_launcher_background">#061225</color></resources>');
console.log('Generated STARFORGE launcher icons.');
