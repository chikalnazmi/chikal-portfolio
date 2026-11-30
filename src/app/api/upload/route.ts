import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { supabaseAdmin, isSupabaseAdminConfigured } from '@/lib/supabase-server';
import { applySessionCookies, verifyAdminSession, verifySameOrigin } from '@/lib/admin-auth';

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
]);

type DetectedFormat = 'jpeg' | 'png' | 'webp' | 'gif' | 'avif';

function detectImageFormat(buf: Buffer): DetectedFormat | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // GIF: GIF87a or GIF89a
  const head6 = buf.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'gif';
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // AVIF / ISO BMFF: ....ftypavif or ....ftypavis
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') return 'avif';
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json(
        { error: 'Forbidden: invalid request origin.' },
        { status: 403 }
      );
    }

    const session = await verifyAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized: admin authentication required.' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'File size must be between 1 byte and 20 MB.' },
        { status: 413 }
      );
    }

    const cleanName = path.basename(file.name).replace(/[^a-zA-Z0-9.-]/g, '_');
    const ext = path.extname(cleanName).toLowerCase();
    const rawMime = (file.type || '').toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext) || (rawMime && !ALLOWED_MIME_TYPES.has(rawMime))) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed formats: JPG, PNG, WebP, GIF, AVIF.' },
        { status: 415 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const detected = detectImageFormat(buffer);
    if (!detected) {
      return NextResponse.json(
        { error: 'Invalid image content: file signature does not match an allowed image format.' },
        { status: 415 }
      );
    }

    const contentHash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
    const filename = `${contentHash}_${cleanName}`;
    const MIME_BY_FORMAT: Record<DetectedFormat, string> = {
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      avif: 'image/avif',
    };
    const contentType = MIME_BY_FORMAT[detected];

    // 1. If Supabase Admin is configured, check content-hash deduplication & upload to Supabase Storage
    if (isSupabaseAdminConfigured && supabaseAdmin) {
      try {
        const storagePath = `uploads/${filename}`;
        const { data: existingMedia } = await supabaseAdmin
          .from('portfolio_media')
          .select('url')
          .eq('storage_path', storagePath)
          .limit(1)
          .maybeSingle();

        if (existingMedia?.url) {
          return NextResponse.json({
            success: true,
            url: existingMedia.url,
            deduplicated: true,
          });
        }

        const { data: buckets } = await supabaseAdmin.storage.listBuckets();
        const hasBucket = buckets?.some((b) => b.name === 'portfolio');
        if (!hasBucket) {
          await supabaseAdmin.storage.createBucket('portfolio', {
            public: true,
            fileSizeLimit: MAX_UPLOAD_BYTES,
            allowedMimeTypes: Array.from(ALLOWED_MIME_TYPES),
          });
        }

        const { data: uploadData, error: uploadErr } = await supabaseAdmin.storage
          .from('portfolio')
          .upload(storagePath, buffer, {
            contentType,
            upsert: true,
          });

        if (!uploadErr && uploadData) {
          const { data: publicUrlData } = supabaseAdmin.storage
            .from('portfolio')
            .getPublicUrl(storagePath);

          if (publicUrlData?.publicUrl) {
            try {
              await supabaseAdmin.from('portfolio_media').upsert(
                {
                  url: publicUrlData.publicUrl,
                  storage_path: storagePath,
                  filename: cleanName,
                  mime_type: contentType,
                  size_bytes: buffer.length,
                  source: 'upload',
                },
                { onConflict: 'url' }
              );
            } catch {}

            const res = NextResponse.json({ success: true, url: publicUrlData.publicUrl });
            if (session.refreshedSession) {
              applySessionCookies(res, session.refreshedSession);
            }
            return res;
          }
        } else if (uploadErr) {
          console.warn('Supabase storage upload error:', uploadErr);
        }
      } catch (storageErr) {
        console.warn('Supabase storage upload fallback to local disk:', storageErr);
      }
    }

    // 2. Fallback to local disk (public/uploads)
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    const filePath = path.join(uploadsDir, filename);
    await fs.writeFile(filePath, buffer);

    const res = NextResponse.json({ success: true, url: `/uploads/${filename}` });
    if (session.refreshedSession) {
      applySessionCookies(res, session.refreshedSession);
    }
    return res;
  } catch (error: unknown) {
    console.error('Upload API error:', error);
    const message = error instanceof Error ? error.message : 'Failed to upload file';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
