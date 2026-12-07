import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit, Pipe, ChangeDetectorRef } from '@angular/core';
import { forkJoin } from 'rxjs';

import { ProductoService, Producto } from '../../core/services/producto';
import { VentaService, Venta } from '../../core/services/venta';

@Pipe({ name: 'abs', standalone: true })
export class AbsPipe {
  transform(value: number): number {
    return Math.abs(value);
  }
}

interface DetalleVenta {
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

interface VentaReporte extends Venta {
  detalles?: DetalleVenta[];
}

@Component({
  imports: [CommonModule, DecimalPipe, AbsPipe],
  selector: 'app-reportes',
  styleUrl: './reportes.css',
  templateUrl: './reportes.html',
  standalone: true,
})
export class Reportes implements OnInit {
  periodos = ['Hoy', 'Semana', 'Mes', 'Año'];
  periodoActivo = 'Semana';

  ventas: VentaReporte[] = [];
  productos: Producto[] = [];

  loading = false;
  error = '';

  kpis = {
    ventasTotales: 0,
    variacionVentas: 0,
    numeroVentas: 0,
    variacionNumero: 0,
    ticketPromedio: 0,
    productosVendidos: 0,
  };

  ventasPorDia: { dia: string; total: number }[] = [];

  metodosPago: {
    nombre: string;
    porcentaje: number;
    monto: number;
    color: string;
  }[] = [];

  topProductos: {
    nombre: string;
    categoria: string;
    cantidad: number;
    total: number;
    emoji: string;
  }[] = [];

  ventasPorCategoria: {
    nombre: string;
    total: number;
    porcentaje: number;
    color: string;
  }[] = [];

  historialVentas: {
    id: string;
    fecha: string;
    cliente: string;
    metodo: string;
    items: number;
    total: number;
  }[] = [];

  private colores = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-orange-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];

  constructor(
    private ventaService: VentaService,
    private productoService: ProductoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  // ==============================
  // CARGAR DATOS
  // ==============================

  cargarDatos(): void {
    this.loading = true;
    this.error = '';

    this.cdr.detectChanges();

    forkJoin({
      ventas: this.ventaService.listar(),
      productos: this.productoService.listar(),
    }).subscribe({
      next: ({ ventas, productos }) => {
        this.ventas = ventas as VentaReporte[];
        this.productos = productos;

        this.actualizarDatos();

        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar reportes:', err);

        this.error = 'No se pudieron cargar los datos de los reportes';
        this.loading = false;

        this.cdr.detectChanges();
      },
    });
  }
  // ==============================
  // FILTRAR VENTAS POR PERIODO
  // ==============================

  private obtenerRango(): { inicio: Date; fin: Date; anteriorInicio: Date; anteriorFin: Date } {
    const ahora = new Date();

    const inicio = new Date(ahora);
    const fin = new Date(ahora);
    fin.setDate(fin.getDate() + 1);
    fin.setHours(0, 0, 0, 0);

    let anteriorInicio: Date;
    let anteriorFin: Date;

    if (this.periodoActivo === 'Hoy') {
      inicio.setHours(0, 0, 0, 0);

      anteriorInicio = new Date(inicio);
      anteriorInicio.setDate(anteriorInicio.getDate() - 1);

      anteriorFin = new Date(inicio);
    } else if (this.periodoActivo === 'Semana') {
      inicio.setHours(0, 0, 0, 0);

      const dia = inicio.getDay();
      inicio.setDate(inicio.getDate() - (dia === 0 ? 6 : dia - 1));

      anteriorFin = new Date(inicio);
      anteriorInicio = new Date(inicio);
      anteriorInicio.setDate(anteriorInicio.getDate() - 7);
    } else if (this.periodoActivo === 'Mes') {
      inicio.setDate(1);
      inicio.setHours(0, 0, 0, 0);

      anteriorFin = new Date(inicio);
      anteriorInicio = new Date(inicio.getFullYear(), inicio.getMonth() - 1, 1);
    } else {
      inicio.setMonth(0, 1);
      inicio.setHours(0, 0, 0, 0);

      anteriorFin = new Date(inicio);
      anteriorInicio = new Date(inicio.getFullYear() - 1, 0, 1);
    }

    return { inicio, fin, anteriorInicio, anteriorFin };
  }

  private obtenerVentasValidas(): VentaReporte[] {
    return this.ventas.filter((venta) => venta.estado?.toUpperCase() === 'COMPLETADA');
  }

  private filtrarPorFechas(ventas: VentaReporte[], inicio: Date, fin: Date): VentaReporte[] {
    return ventas.filter((venta) => {
      if (!venta.fecha) return false;

      const fecha = new Date(venta.fecha);

      return !isNaN(fecha.getTime()) && fecha >= inicio && fecha < fin;
    });
  }

  // ==============================
  // ACTUALIZAR REPORTES
  // ==============================

  actualizarDatos(): void {
    const ventasValidas = this.obtenerVentasValidas();
    const rango = this.obtenerRango();

    const ventasPeriodo = this.filtrarPorFechas(ventasValidas, rango.inicio, rango.fin);

    const ventasAnteriores = this.filtrarPorFechas(
      ventasValidas,
      rango.anteriorInicio,
      rango.anteriorFin,
    );

    const totalActual = this.sumarVentas(ventasPeriodo);
    const totalAnterior = this.sumarVentas(ventasAnteriores);

    const cantidadActual = ventasPeriodo.length;
    const cantidadAnterior = ventasAnteriores.length;

    const productosVendidos = ventasPeriodo.reduce(
      (total, venta) =>
        total +
        (venta.detalles || []).reduce((suma, detalle) => suma + Number(detalle.cantidad || 0), 0),
      0,
    );

    this.kpis = {
      ventasTotales: totalActual,
      variacionVentas: this.calcularVariacion(totalActual, totalAnterior),
      numeroVentas: cantidadActual,
      variacionNumero: this.calcularVariacion(cantidadActual, cantidadAnterior),
      ticketPromedio: cantidadActual > 0 ? totalActual / cantidadActual : 0,
      productosVendidos,
    };

    this.generarVentasPorDia(ventasPeriodo);
    this.generarMetodosPago(ventasPeriodo);
    this.generarTopProductos(ventasPeriodo);
    this.generarVentasPorCategoria(ventasPeriodo);
    this.generarHistorial(ventasPeriodo);
  }

  private sumarVentas(ventas: VentaReporte[]): number {
    return ventas.reduce((total, venta) => total + Number(venta.total || 0), 0);
  }

  private calcularVariacion(actual: number, anterior: number): number {
    if (anterior === 0) {
      return actual > 0 ? 100 : 0;
    }

    return Number((((actual - anterior) / anterior) * 100).toFixed(1));
  }

  // ==============================
  // VENTAS POR DÍA
  // ==============================

  private generarVentasPorDia(ventas: VentaReporte[]): void {
    const grupos: { dia: string; total: number }[] = [];

    if (this.periodoActivo === 'Hoy') {
      for (let hora = 8; hora <= 20; hora += 2) {
        const total = ventas
          .filter(
            (v) =>
              new Date(v.fecha!).getHours() >= hora && new Date(v.fecha!).getHours() < hora + 2,
          )
          .reduce((suma, v) => suma + Number(v.total || 0), 0);

        grupos.push({
          dia: `${hora}h`,
          total,
        });
      }
    } else if (this.periodoActivo === 'Semana') {
      const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

      dias.forEach((dia, index) => {
        const total = ventas
          .filter((v) => {
            const fecha = new Date(v.fecha!);
            const diaSemana = fecha.getDay() === 0 ? 6 : fecha.getDay() - 1;
            return diaSemana === index;
          })
          .reduce((suma, v) => suma + Number(v.total || 0), 0);

        grupos.push({ dia, total });
      });
    } else if (this.periodoActivo === 'Mes') {
      const rango = this.obtenerRango();
      const diasDelMes = new Date(
        rango.inicio.getFullYear(),
        rango.inicio.getMonth() + 1,
        0,
      ).getDate();

      const numeroSemanas = Math.ceil(diasDelMes / 7);

      for (let i = 0; i < numeroSemanas; i++) {
        const inicioDia = i * 7 + 1;
        const finDia = Math.min(inicioDia + 7, diasDelMes + 1);

        const total = ventas
          .filter((v) => {
            const dia = new Date(v.fecha!).getDate();
            return dia >= inicioDia && dia < finDia;
          })
          .reduce((suma, v) => suma + Number(v.total || 0), 0);

        grupos.push({
          dia: `Sem ${i + 1}`,
          total,
        });
      }
    } else {
      const meses = [
        'Ene',
        'Feb',
        'Mar',
        'Abr',
        'May',
        'Jun',
        'Jul',
        'Ago',
        'Sep',
        'Oct',
        'Nov',
        'Dic',
      ];

      meses.forEach((mes, index) => {
        const total = ventas
          .filter((v) => new Date(v.fecha!).getMonth() === index)
          .reduce((suma, v) => suma + Number(v.total || 0), 0);

        grupos.push({ dia: mes, total });
      });
    }

    this.ventasPorDia = grupos;
  }

  get maxVentaDia(): number {
    return Math.max(...this.ventasPorDia.map((d) => d.total), 1);
  }

  // ==============================
  // MÉTODOS DE PAGO
  // ==============================

  private generarMetodosPago(ventas: VentaReporte[]): void {
    const colores: Record<string, string> = {
      EFECTIVO: 'bg-green-500',
      YAPE: 'bg-purple-500',
      PLIN: 'bg-blue-500',
      TARJETA: 'bg-orange-500',
    };

    const agrupados = new Map<string, number>();

    ventas.forEach((venta) => {
      const metodo = venta.metodoPago || 'OTRO';
      agrupados.set(metodo, (agrupados.get(metodo) || 0) + Number(venta.total || 0));
    });

    const total = this.sumarVentas(ventas);

    this.metodosPago = Array.from(agrupados.entries()).map(([nombre, monto]) => ({
      nombre,
      monto,
      porcentaje: total > 0 ? Number(((monto / total) * 100).toFixed(1)) : 0,
      color: colores[nombre.toUpperCase()] || 'bg-gray-500',
    }));
  }

  // ==============================
  // PRODUCTOS MÁS VENDIDOS
  // ==============================

  private generarTopProductos(ventas: VentaReporte[]): void {
    const agrupados = new Map<
      number,
      {
        nombre: string;
        cantidad: number;
        total: number;
      }
    >();

    ventas.forEach((venta) => {
      (venta.detalles || []).forEach((detalle) => {
        const id = Number(detalle.productoId);
        const existente = agrupados.get(id);

        if (existente) {
          existente.cantidad += Number(detalle.cantidad || 0);
          existente.total += Number(detalle.subtotal || 0);
        } else {
          agrupados.set(id, {
            nombre: detalle.productoNombre || 'Producto',
            cantidad: Number(detalle.cantidad || 0),
            total: Number(detalle.subtotal || 0),
          });
        }
      });
    });

    this.topProductos = Array.from(agrupados.entries())
      .map(([id, datos]) => {
        const producto = this.productos.find((p) => p.id === id);

        return {
          ...datos,
          categoria: producto?.categoriaNombre || 'Sin categoría',
          emoji: producto?.emoji || '📦',
        };
      })
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5);
  }

  // ==============================
  // VENTAS POR CATEGORÍA
  // ==============================

  private generarVentasPorCategoria(ventas: VentaReporte[]): void {
    const agrupados = new Map<string, number>();

    ventas.forEach((venta) => {
      (venta.detalles || []).forEach((detalle) => {
        const producto = this.productos.find((p) => p.id === Number(detalle.productoId));

        const categoria = producto?.categoriaNombre || 'Sin categoría';

        agrupados.set(categoria, (agrupados.get(categoria) || 0) + Number(detalle.subtotal || 0));
      });
    });

    const total = Array.from(agrupados.values()).reduce((suma, monto) => suma + monto, 0);

    this.ventasPorCategoria = Array.from(agrupados.entries())
      .map(([nombre, monto], index) => ({
        nombre,
        total: monto,
        porcentaje: total > 0 ? Number(((monto / total) * 100).toFixed(1)) : 0,
        color: this.colores[index % this.colores.length],
      }))
      .sort((a, b) => b.total - a.total);
  }

  // ==============================
  // HISTORIAL DE VENTAS
  // ==============================

  private generarHistorial(ventas: VentaReporte[]): void {
    this.historialVentas = [...ventas]
      .sort((a, b) => new Date(b.fecha || '').getTime() - new Date(a.fecha || '').getTime())
      .slice(0, 8)
      .map((venta) => ({
        id: venta.codigo || `V-${venta.id}`,
        fecha: venta.fecha ? new Date(venta.fecha).toLocaleString('es-PE') : '',
        cliente: venta.clienteNombre || 'Cliente general',
        metodo: venta.metodoPago || 'No especificado',
        items: (venta.detalles || []).reduce(
          (suma, detalle) => suma + Number(detalle.cantidad || 0),
          0,
        ),
        total: Number(venta.total || 0),
      }));
  }
  exportarHistorial(): void {
    if (this.historialVentas.length === 0) {
      alert('No hay ventas para exportar');
      return;
    }

    const encabezados = ['Numero de venta', 'Fecha', 'Cliente', 'Metodo de pago', 'Items', 'Total'];

    const filas = this.historialVentas.map((v) => [
      v.id,
      v.fecha,
      v.cliente,
      v.metodo,
      v.items,
      v.total.toFixed(2),
    ]);

    const csv = [encabezados, ...filas]
      .map((fila) => fila.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = `reporte_ventas_${this.periodoActivo.toLowerCase()}.csv`;
    enlace.click();

    URL.revokeObjectURL(url);
  }
}
