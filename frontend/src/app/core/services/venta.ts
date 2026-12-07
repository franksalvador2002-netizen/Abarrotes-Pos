import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface VentaDetalleRequest {
  productoId: number;
  cantidad: number;
}

export interface VentaRequest {
  clienteId?: number;
  metodoPago: string;
  detalles: VentaDetalleRequest[];
}

export interface Venta {
  id?: number;
  codigo?: string;
  clienteId?: number;
  clienteNombre?: string;
  subtotal?: number;
  igv?: number;
  total?: number;
  metodoPago?: string;
  estado?: string;
  fecha?: string;
  detalles?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class VentaService {

  private readonly API = 'http://localhost:8080/api/ventas';

  constructor(private http: HttpClient) {}

  listar(): Observable<Venta[]> {
    return this.http.get<Venta[]>(this.API);
  }

  obtenerPorId(id: number): Observable<Venta> {
    return this.http.get<Venta>(`${this.API}/${id}`);
  }

  registrar(venta: VentaRequest): Observable<Venta> {
    return this.http.post<Venta>(this.API, venta);
  }
}
