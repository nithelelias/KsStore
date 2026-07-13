import { NextResponse } from 'next/server';
import { getProduct, getProductPhotos, gasUploadPhoto, gasDeletePhoto } from '@/lib/google';
import { cacheInvalidate } from '@/lib/cache';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProduct(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    const photos = await getProductPhotos(product.CarpetaID);
    return NextResponse.json(photos);
  } catch (error) {
    console.error('GET /api/products/[id]/photos error:', error);
    return NextResponse.json({ error: 'Failed to fetch photos' }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const product = await getProduct(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    if (!product.CarpetaID) {
      return NextResponse.json({ error: 'No CarpetaID' }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: 'No file' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64Data = buffer.toString('base64');
    const photo = await gasUploadPhoto(product.CarpetaID, file.name, file.type, base64Data);
    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    console.error('POST /api/products/[id]/photos error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!await requireAdmin()) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    const product = await getProduct(id);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get('photoId');
    if (!photoId) {
      return NextResponse.json({ error: 'photoId required' }, { status: 400 });
    }

    await gasDeletePhoto(photoId);
    if (product.CarpetaID) {
      cacheInvalidate(`photos:${product.CarpetaID}`);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('DELETE /api/products/[id]/photos error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
