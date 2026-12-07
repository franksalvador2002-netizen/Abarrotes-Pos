import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService, Producto } from '../../core/services/producto';
import { InventarioService, Movimiento, MovimientoRequest } from '../../core/services/inventario';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css',
})
export class Inventario implements OnInit {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  movimientos: Movimiento[] = [];

  busqueda = '';
  filtroStock = 'todos';
  mostrarModal = false;
  tipoMovimiento: 'ENTRADA' | 'SALIDA' = 'ENTRADA';
  loading = false;
  error = '';

  form = {
    productoId: null as number | null,
    cantidad: 1,
    motivo: 'Compra a proveedor',
  };

  constructor(
    private productoService: ProductoService,
    private inventarioService: InventarioService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarMovimientos();
  }

  // ===== Getters resumen =====
  get totalProductos(): number {
    return this.productos.length;
  }

  get valorInventario(): number {
    return this.productos.reduce((sum, p) => {
      const precio = p.precioCompra || 0;
      return sum + p.stock * precio;
    }, 0);
  }

  get productosStockBajo(): Producto[] {
    return this.productos.filter((p) => p.activo && p.stock > 0 && p.stock <= p.stockMinimo);
  }

  get productosSinStock(): number {
    return this.productos.filter((p) => p.stock === 0).length;
  }

  // ===== Cargar datos =====
  cargarProductos(): void {
  this.loading = true;
  this.error = '';

  this.productoService.listar().subscribe({
    next: (data) => {
      console.log('Productos recibidos:', data);

      this.productos = data;
      this.filtrar();
      this.loading = false;

      // Forzar la actualización de la interfaz
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error al cargar productos:', err);

      this.error = 'Error al cargar inventario';
      this.loading = false;

      this.cdr.detectChanges();
    },
  });
}

  cargarMovimientos(): void {
  this.inventarioService.listarMovimientos().subscribe({
    next: (data) => {
      this.movimientos = data;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error movimientos', err);
      this.cdr.detectChanges();
    },
  });
}

  filtrar(): void {
    let resultado = [...this.productos];

    if (this.busqueda.trim()) {
      const termino = this.busqueda.toLowerCase();
      resultado = resultado.filter(
        (p) => p.nombre.toLowerCase().includes(termino) || p.codigo.toLowerCase().includes(termino),
      );
    }

    if (this.filtroStock === 'bajo') {
      resultado = resultado.filter((p) => p.stock > 0 && p.stock <= p.stockMinimo);
    } else if (this.filtroStock === 'sin') {
      resultado = resultado.filter((p) => p.stock === 0);
    } else if (this.filtroStock === 'ok') {
      resultado = resultado.filter((p) => p.stock > p.stockMinimo);
    }

    this.productosFiltrados = resultado;
  }

  getStockClass(producto: Producto): string {
    if (producto.stock === 0) return 'text-red-700';
    if (producto.stock <= producto.stockMinimo) return 'text-orange-600';
    return 'text-gray-800';
  }

  // ===== Modal =====
  abrirModal(tipo: 'ENTRADA' | 'SALIDA', producto?: Producto): void {
    this.tipoMovimiento = tipo;
    this.form = {
      productoId: producto?.id ?? null,
      cantidad: 1,
      motivo: tipo === 'ENTRADA' ? 'Compra a proveedor' : 'Venta',
    };
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }

  guardarMovimiento(): void {
    if (!this.form.productoId || this.form.cantidad < 1) {
      alert('Selecciona un producto y una cantidad válida');
      return;
    }

    const request: MovimientoRequest = {
      productoId: this.form.productoId,
      tipo: this.tipoMovimiento,
      cantidad: this.form.cantidad,
      motivo: this.form.motivo,
    };

    this.inventarioService.registrarMovimiento(request).subscribe({
      next: () => {
        this.cerrarModal();
        this.cargarProductos();
        this.cargarMovimientos();
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.mensaje || err.error?.message || 'Error al registrar movimiento');
      },
    });
  }
}
