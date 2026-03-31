import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function uploadImage(file: any, folder: string): Promise<string | null> {
  if (!file || typeof file.arrayBuffer !== 'function') {
    return null;
  }
  
  if (file.type && !file.type.startsWith('image/')) {
    return null;
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // Ensure unique filename to prevent collisions and caching issues
  const extension = file.name.split('.').pop() || 'png';
  const filename = `${uuidv4()}.${extension}`;
  
  // Public directory path
  const relativePath = `/assets/${folder}/${filename}`;
  const absolutePath = join(process.cwd(), 'public', relativePath);

  try {
    // Ensure parent directory exists
    await mkdir(join(process.cwd(), 'public', 'assets', folder), { recursive: true });
    
    await writeFile(absolutePath, buffer);
    return relativePath;
  } catch (error) {
    console.error('Upload Error:', error);
    return null;
  }
}
