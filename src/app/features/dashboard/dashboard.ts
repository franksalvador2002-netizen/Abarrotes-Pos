
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { forkJoin,Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { PosApiService, ProductoDto, VentaDto } from '../../core/services/pos.api';

interface DetalleVenta {
  productoId: number;
  productoNombre: string;
  cantidad: number;
  subTotal: number;
}

@Component({
  imports: [CommonModule, DatePipe, DecimalPipe],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
  standalone: true
})
export class Dashboard implements OnInit, OnDestroy {

  constructor(
    private api: PosApiService,
    private cdr: ChangeDetectorRef
  ) {}

  hoy = new Date();

  ventasHoy = 0;
  productosVendidos = 0;
  clientesHoy = 0;
  stockBajo = 0;

  productosMasVendidos: any[] = [];
  ultimasVentas: any[] = [];
  productosStockBajo: any[] = [];

  cargando = true;
  error = '';

  private actualizacionSub?: Subscription;

  ngOnInit(): void {
    this.cargarDashboard();
  }

  ngOnDestroy(): void {
    this.actualizacionSub?.unsubscribe();
  }

  cargarDashboard(): void {

    // Evitar suscripciones duplicadas
    this.actualizacionSub?.unsubscribe();

    this.cargando = true;
    this.error = '';

    // Primera consulta inmediata y después cada 5 segundos
    this.actualizacionSub = timer(0, 5000).pipe(

      switchMap(() =>
        forkJoin({
          ventas: this.api.listarVentas(),
          productos: this.api.listarProductos()
        })
      )

    ).subscribe({

      next: (respuesta) => {

        this.procesarDatos(
          respuesta.ventas,
          respuesta.productos
        );

        this.cargando = false;
        this.error = '';

        this.cdr.detectChanges();
      },

      error: (e) => {

        console.error('Error al cargar el Dashboard:', e);

        this.error = e.error?.mensaje ||
          'No se pudieron cargar los datos del Dashboard.';

        this.cargando = false;

        this.cdr.detectChanges();
      }

    });
  }

  private procesarDatos(
    ventas: VentaDto[],
    productos: ProductoDto[]
  ): void {

    this.hoy = new Date();

    // Ventas realizadas durante el día actual
    const ventasDelDia = ventas.filter(v =>
      this.esDeHoy(v.fecha)
    );

    // Total vendido hoy
    this.ventasHoy = ventasDelDia.reduce(
      (total, venta) => total + Number(venta.total || 0),
      0
    );

    // Cantidad de productos vendidos hoy
    this.productosVendidos = ventasDelDia.reduce(
      (total, venta) => {

        const detalles = (venta.detalles || []) as DetalleVenta[];

        return total + detalles.reduce(
          (cantidad, detalle) =>
            cantidad + Number(detalle.cantidad || 0),
          0
        );

      },
      0
    );

    // Clientes distintos atendidos hoy
    const clientes = ventasDelDia
      .map(v => v.clienteId)
      .filter((id): id is number => id !== null && id !== undefined);

    this.clientesHoy = new Set(clientes).size;

    // Productos con stock bajo
    this.productosStockBajo = productos

      .filter(p =>
        p.activo && p.stock <= p.stockMinimo
      )

      .map(p => ({
        nombre: p.nombre,
        categoria: p.categoriaNombre || 'Sin categoría',
        stock: p.stock,
        minimo: p.stockMinimo
      }));

    this.stockBajo = this.productosStockBajo.length;

    // Relacionar detalles de ventas con productos
    const mapaProductos = new Map<number, ProductoDto>(
      productos.map(p => [p.id, p])
    );

    const acumulado = new Map<number, {
      nombre: string;
      categoria: string;
      emoji: string;
      cantidad: number;
      total: number;
    }>();

    ventasDelDia.forEach(venta => {

      const detalles = (venta.detalles || []) as DetalleVenta[];

      detalles.forEach(detalle => {

        const producto = mapaProductos.get(detalle.productoId);
        const actual = acumulado.get(detalle.productoId);

        if (actual) {

          actual.cantidad += Number(detalle.cantidad || 0);
          actual.total += Number(detalle.subTotal || 0);

        } else {

          acumulado.set(detalle.productoId, {

            nombre: detalle.productoNombre,
            categoria: producto?.categoriaNombre || 'Sin categoría',
            emoji: producto?.emoji || '📦',
            cantidad: Number(detalle.cantidad || 0),
            total: Number(detalle.subTotal || 0)

          });

        }

      });

    });

    // Cinco productos más vendidos
    this.productosMasVendidos = Array.from(acumulado.values())

      .sort((a, b) => b.cantidad - a.cantidad)

      .slice(0, 5);

    // Últimas cinco ventas registradas
    this.ultimasVentas = [...ventas]

      .sort((a, b) =>
        new Date(b.fecha).getTime() -
        new Date(a.fecha).getTime()
      )

      .slice(0, 5)

      .map(v => ({

        id: v.codigo,
        hora: new Date(v.fecha),
        metodo: v.metodoPago,
        total: Number(v.total)

      }));

  }

  private esDeHoy(fecha: string): boolean {

    const fechaVenta = new Date(fecha);

    return fechaVenta.getFullYear() === this.hoy.getFullYear()
      && fechaVenta.getMonth() === this.hoy.getMonth()
      && fechaVenta.getDate() === this.hoy.getDate();

  }

}