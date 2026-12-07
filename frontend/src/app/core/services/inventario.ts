import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface MovimientoRequest {
  productoId: number;
  tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  motivo?: string;
}

export interface Movimiento {
  id?: number;
  productoId?: number;
  productoNombre?: string;
  tipo?: string;
  cantidad?: number;
  motivo?: string;
  stockResultante?: number;
  fecha?: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventarioService {

  private readonly API = 'http://localhost:8080/api/inventario';

  constructor(private http: HttpClient) {}

  listarMovimientos(): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(`${this.API}/movimientos`);
  }

  registrarMovimiento(movimiento: MovimientoRequest): Observable<Movimiento> {
    return this.http.post<Movimiento>(`${this.API}/movimientos`, movimiento);
  }
}