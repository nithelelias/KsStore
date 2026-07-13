import { google } from "googleapis";
import { Product, Photo } from "./types";
import { cached, cacheInvalidate } from "./cache";

const auth = new google.auth.GoogleAuth({
  credentials: {
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
  scopes: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
});

const sheets = google.sheets({ version: "v4", auth });
const drive = google.drive({ version: "v3", auth });

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID!;
const HEADERS = [
  "ID",
  "Nombre",
  "Descripcion",
  "Precio",
  "Estado",
  "FechaRegistro",
  "FechaActualizacion",
  "Publico",
  "CarpetaID",
  "FotoPortada",
  "Tags",
];

function rowToProduct(row: unknown[]): Product {
  const obj: Record<string, unknown> = {};
  HEADERS.forEach((h, i) => {
    obj[h] = row[i];
  });
  return obj as unknown as Product;
}

async function fetchAllProducts(): Promise<Product[]> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Productos!A2:K",
  });
  const rows = res.data.values || [];
  return rows.map(rowToProduct);
}

async function fetchAllConfig(): Promise<Record<string, string>> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Config!A2:B",
  });
  const rows = res.data.values || [];
  const config: Record<string, string> = {};
  for (const row of rows) {
    config[row[0]] = row[1];
  }
  return config;
}

export async function getConfig(): Promise<Record<string, string>> {
  return cached("config", fetchAllConfig);
}

// --- Likes ---

async function fetchAllLikes(): Promise<Record<string, number>> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Likes!A2:B",
  });
  const rows = res.data.values || [];
  const likes: Record<string, number> = {};
  for (const row of rows) {
    likes[row[0]] = Number(row[1]) || 0;
  }
  return likes;
}

export async function getLikes(): Promise<Record<string, number>> {
  return cached("likes", fetchAllLikes);
}

function withLikes(products: Product[], likes: Record<string, number>): Product[] {
  return products.map((p) => ({ ...p, Likes: likes[p.ID] || 0 }));
}

export async function getProducts(includePrivate = false): Promise<Product[]> {
  const [all, likes] = await Promise.all([
    cached("products:all", fetchAllProducts),
    getLikes(),
  ]);
  const products = includePrivate ? [...all].reverse() : all.filter((p) => p.Publico === "TRUE").reverse();
  return withLikes(products, likes);
}

export async function getProduct(id: string): Promise<Product | null> {
  const [all, likes] = await Promise.all([
    cached("products:all", fetchAllProducts),
    getLikes(),
  ]);
  const product = all.find((p) => p.ID === id) || null;
  return product ? withLikes([product], likes)[0] : null;
}

export async function toggleLike(productId: string, action: "like" | "unlike"): Promise<number> {
  const likes = await getLikes();
  const current = likes[productId] || 0;
  const newTotal = action === "like" ? current + 1 : Math.max(0, current - 1);

  // Find or create row in Likes sheet
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Likes!A2:B",
  });
  const rows = res.data.values || [];
  const idx = rows.findIndex((r) => r[0] === productId);

  if (idx >= 0) {
    const rowNum = idx + 2;
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `Likes!A${rowNum}:B${rowNum}`,
      valueInputOption: "RAW",
      requestBody: { values: [[productId, String(newTotal)]] },
    });
  } else {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: "Likes!A:B",
      valueInputOption: "RAW",
      requestBody: { values: [[productId, String(newTotal)]] },
    });
  }

  cacheInvalidate("likes");
  return newTotal;
}

async function fetchDrivePhotos(carpetaId: string): Promise<Photo[]> {
  if (!carpetaId) return [];
  const res = await drive.files.list({
    q: `'${carpetaId}' in parents and trashed = false`,
    fields: "files(id, name, mimeType)",
    orderBy: "name",
  });
  const files = res.data.files || [];
  return files.map((f) => ({
    name: f.name || "",
    id: f.id || "",
    url: `https://drive.google.com/uc?id=${f.id}&export=view`,
    mimeType: f.mimeType || "",
  }));
}

export async function getProductPhotos(carpetaId: string): Promise<Photo[]> {
  if (!carpetaId) return [];
  return cached(`photos:${carpetaId}`, () => fetchDrivePhotos(carpetaId));
}

export async function getProductCover(
  productId: string
): Promise<string | null> {
  const product = await getProduct(productId);
  if (!product || !product.CarpetaID || !product.FotoPortada) return null;

  const photos = await getProductPhotos(product.CarpetaID);
  const cover = photos.find((p) => p.name === product.FotoPortada);
  return cover?.url || null;
}

// --- Sessions ---

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24h

export async function createSession(): Promise<string> {
  // single-session: clear existing rows first
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Sessions!A2:B",
  });
  if (existing.data.values?.length) {
    await sheets.spreadsheets.values.clear({
      spreadsheetId: SPREADSHEET_ID,
      range: `Sessions!A2:B${existing.data.values.length + 1}`,
    });
  }

  const token = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: "Sessions!A:B",
    valueInputOption: "RAW",
    requestBody: { values: [[token, createdAt]] },
  });
  return token;
}

export async function validateSession(token: string): Promise<boolean> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Sessions!A2:B",
  });
  const rows = res.data.values || [];
  const match = rows.find((r) => r[0] === token);
  if (!match) return false;
  const age = Date.now() - new Date(match[1]).getTime();
  if (age > SESSION_TTL_MS) {
    await deleteSession(token);
    return false;
  }
  return true;
}

export async function deleteSession(token: string): Promise<void> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: "Sessions!A2:B",
  });
  const rows = res.data.values || [];
  const idx = rows.findIndex((r) => r[0] === token);
  if (idx === -1) return;
  const rowNum = idx + 2; // 1-indexed, header is row 1
  await sheets.spreadsheets.values.clear({
    spreadsheetId: SPREADSHEET_ID,
    range: `Sessions!A${rowNum}:B${rowNum}`,
  });
}

// --- Mutations ---

export async function addProduct(nombre: string): Promise<Product> {
  const id = `P-${Math.floor(Date.now() / 1000)}`;
  const now = new Date().toISOString().slice(0, 10);

  // Create Drive folder via GAS script
  const GAS_URL = `https://script.google.com/macros/s/${process.env.GOOGLE_GAS_ID}/exec`;
  const folderRes = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "createFolder", folderName: `${id} - ${nombre}` }),
  });
  const folderData = await folderRes.json();
  if (!folderData.success || !folderData.id) {
    throw new Error(`Folder creation failed: ${folderData.message || "no id returned"}`);
  }
  const carpetaId = folderData.id;

  const row = [
    id, nombre, "", "", "Disponible", now, now, "TRUE", carpetaId, "", "",
  ];
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: "Productos!A:K",
    valueInputOption: "RAW",
    requestBody: { values: [row] },
  });
  cacheInvalidate("products");
  return {
    ID: id, Nombre: nombre, Descripcion: "", Precio: 0,
    Estado: "Disponible", FechaRegistro: now, FechaActualizacion: now,
    Publico: "TRUE", CarpetaID: carpetaId, FotoPortada: "", Tags: "",
    Likes: 0,
  };
}

export async function updateProduct(
  id: string,
  fields: Partial<Omit<Product, "ID">>
): Promise<Product | null> {
  const all = await cached("products:all", fetchAllProducts);
  const idx = all.findIndex((p) => p.ID === id);
  if (idx === -1) return null;

  const updated = { ...all[idx], ...fields, FechaActualizacion: new Date().toISOString().slice(0, 10) };
  const rowNum = idx + 2;
  const values = HEADERS.map((h) => (updated as Record<string, unknown>)[h] ?? "");

  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `Productos!A${rowNum}:K${rowNum}`,
    valueInputOption: "RAW",
    requestBody: { values: [values] },
  });
  cacheInvalidate("products");
  return updated;
}

// --- Drive mutations via GAS ---

const GAS_URL = `https://script.google.com/macros/s/${process.env.GOOGLE_GAS_ID}/exec`;

export async function gasUploadPhoto(
  carpetaId: string,
  fileName: string,
  mimeType: string,
  base64Data: string
): Promise<Photo> {
  const res = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "uploadImage",
      folderId: carpetaId,
      fileName,
      mimeType,
      data: base64Data,
    }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
  cacheInvalidate(`photos:${carpetaId}`);
  return {
    name: data.name || "",
    id: data.id || "",
    url: `https://drive.google.com/uc?id=${data.id}&export=view`,
    mimeType: data.mimeType || "",
  };
}

export async function gasDeletePhoto(fileId: string): Promise<void> {
  const res = await fetch(GAS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "deleteImage", fileId }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message);
}
