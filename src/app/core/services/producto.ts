import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Producto {
  id?: number;
  nombre: string;
  codigo: string;
  categoriaId?: number;
  categoriaNombre?: string;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  emoji?: string;
  activo?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private readonly API = 'http://localhost:8080/api/productos';

  constructor(private http: HttpClient) {}

  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(this.API);
  }

  listarActivos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.API}/activos`);
  }

  obtenerPorId(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.API}/${id}`);
  }

  buscar(nombre: string): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.API}/buscar?nombre=${nombre}`);
  }

  listarStockBajo(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.API}/stock-bajo`);
  }

  crear(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(this.API, producto);
  }

  actualizar(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.API}/${id}`, producto);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}
