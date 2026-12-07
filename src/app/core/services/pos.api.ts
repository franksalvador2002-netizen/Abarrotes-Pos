
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaces basadas en los DTO del backend

export interface ProductoDto {
  id: number;
  nombre: string;
  codigo: string;
  categoriaId: number;
  categoriaNombre: string;
  precioCompra: number;
  precioVenta: number;
  stock: number;
  stockMinimo: number;
  emoji: string;
  activo: boolean;
}

export interface ClienteDto {
  id: number;
  nombre: string;
  apellido: string;
  tipoDoc: string;
  documento: string;
  telefono: string;
  email: string;
  direccion: string;
  totalComprado: number;
  activo: boolean;
}

export interface VentaDetalleDto {
  id: number;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subTotal: number;
}

export interface VentaDto {
  id: number;
  codigo: string;
  clienteId: number | null;
  clienteNombre: string;
  subTotal: number;
  igv: number;
  total: number;
  metodoPago: string;
  estado: string;
  fecha: string;
  detalles: VentaDetalleDto[];
}

export interface CategoriaDto {
  id: number;
  nombre: string;
  descripcion: string;
  activo: boolean;
}

export interface MovimientoInventarioDto {
  id: number;
  productoId: number;
  productoNombre: string;
  tipo: string;
  cantidad: number;
  motivo: string;
  stockResultante: number;
  fecha: string;
}

@Injectable({
  providedIn: 'root'
})
export class PosApiService {

  private readonly API = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // PRODUCTOS

  listarProductos(): Observable<ProductoDto[]> {
    return this.http.get<ProductoDto[]>(`${this.API}/productos`);
  }

  listarProductosActivos(): Observable<ProductoDto[]> {
    return this.http.get<ProductoDto[]>(`${this.API}/productos/activos`);
  }

  listarStockBajo(): Observable<ProductoDto[]> {
    return this.http.get<ProductoDto[]>(`${this.API}/productos/stock-bajo`);
  }

  crearProducto(datos: Partial<ProductoDto>): Observable<ProductoDto> {
    return this.http.post<ProductoDto>(`${this.API}/productos`, datos);
  }

  actualizarProducto(id: number, datos: Partial<ProductoDto>): Observable<ProductoDto> {
    return this.http.put<ProductoDto>(`${this.API}/productos/${id}`, datos);
  }

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/productos/${id}`);
  }

  // CLIENTES

  listarClientes(): Observable<ClienteDto[]> {
    return this.http.get<ClienteDto[]>(`${this.API}/clientes`);
  }

  crearCliente(datos: Partial<ClienteDto>): Observable<ClienteDto> {
    return this.http.post<ClienteDto>(`${this.API}/clientes`, datos);
  }

  actualizarCliente(id: number, datos: Partial<ClienteDto>): Observable<ClienteDto> {
    return this.http.put<ClienteDto>(`${this.API}/clientes/${id}`, datos);
  }

  eliminarCliente(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/clientes/${id}`);
  }

  // CATEGORÍAS

  listarCategorias(): Observable<CategoriaDto[]> {
    return this.http.get<CategoriaDto[]>(`${this.API}/categorias`);
  }

  // VENTAS

  listarVentas(): Observable<VentaDto[]> {
    return this.http.get<VentaDto[]>(`${this.API}/ventas`);
  }

  registrarVenta(datos: {
    clienteId?: number;
    metodoPago: string;
    detalles: { productoId: number; cantidad: number }[];
  }): Observable<VentaDto> {
    return this.http.post<VentaDto>(`${this.API}/ventas`, datos);
  }

  // INVENTARIO

  listarMovimientos(): Observable<MovimientoInventarioDto[]> {
    return this.http.get<MovimientoInventarioDto[]>(
      `${this.API}/inventario/movimientos`
    );
  }

  registrarMovimiento(datos: {
    productoId: number;
    tipo: string;
    cantidad: number;
    motivo?: string;
  }): Observable<MovimientoInventarioDto> {
    return this.http.post<MovimientoInventarioDto>(
      `${this.API}/inventario/movimientos`,
      datos
    );
  }
}