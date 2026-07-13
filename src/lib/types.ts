export interface Product {
  ID: string;
  Nombre: string;
  Descripcion: string;
  Precio: number;
  Estado: 'Disponible' | 'Apartado' | 'Vendido' | 'No disponible';
  FechaRegistro: string;
  FechaActualizacion: string;
  Publico: 'TRUE' | 'FALSE';
  CarpetaID: string;
  FotoPortada: string;
  Tags: string;
  Likes: number;
}

export interface Photo {
  name: string;
  id: string;
  url: string;
  mimeType: string;
}

export interface Session {
  Token: string;
  CreatedAt: string;
}
