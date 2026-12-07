import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductoService, Producto } from '../../core/services/producto';
import { VentaService, VentaRequest } from '../../core/services/venta';
import { ClienteService, Cliente } from '../../core/services/cliente';

interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

@Component({
  imports: [CommonModule, DecimalPipe, FormsModule],
  selector: 'app-ventas',
  styleUrl: './ventas.css',
  templateUrl: './ventas.html',
  standalone: true,
})
export class Ventas implements OnInit, OnDestroy {
  constructor(
    private productoService: ProductoService,
    private ventaService: VentaService,
    private clienteService: ClienteService,
    private cdr: ChangeDetectorRef,
  ) {}

  busqueda = '';
  categoriaActiva = 'Todos';
  metodoPago = 'Efectivo';

  categorias: string[] = ['Todos'];

  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];

  carrito: ItemCarrito[] = [];

  cargando = false;
  cargandoClientes = false;
  procesandoVenta = false;

  error = '';

  metodosPago = ['Efectivo', 'Yape', 'Plin', 'Tarjeta'];

  clientes: Cliente[] = [];
  clienteSeleccionadoId: number | null = null;

  // Ventana de confirmación
  mostrarConfirmacionVenta = false;

  // Notificaciones toast
  toastVisible = false;
  toastMensaje = '';
  toastTipo: 'success' | 'error' = 'success';

  private toastTimer?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarClientes();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  // Cargar productos.
  // El parámetro silencioso permite actualizar el stock sin mostrar el cargando.
  cargarProductos(silencioso = false): void {
    if (!silencioso) {
      this.cargando = true;
      this.error = '';
      this.cdr.detectChanges();
    }

    this.productoService.listarActivos().subscribe({
      next: (data) => {
        this.productos = data ?? [];

        const nombresCategorias = this.productos
          .map((p) => p.categoriaNombre)
          .filter((nombre): nombre is string => !!nombre);

        this.categorias = ['Todos', ...new Set(nombresCategorias)];

        this.aplicarFiltros();

        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Error cargando productos:', err);

        this.cargando = false;

        if (!silencioso) {
          this.error = err.error?.mensaje || 'No se pudieron cargar los productos.';

          this.mostrarToast(this.error, 'error');
        }

        this.cdr.detectChanges();
      },
    });
  }

  // Cargar clientes activos
  cargarClientes(): void {
    this.cargandoClientes = true;
    this.cdr.detectChanges();

    this.clienteService.listarActivos().subscribe({
      next: (data) => {
        this.clientes = data ?? [];
        this.cargandoClientes = false;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Error cargando clientes:', err);

        this.cargandoClientes = false;

        this.mostrarToast('No se pudieron cargar los clientes.', 'error');

        this.cdr.detectChanges();
      },
    });
  }

  // Obtener cliente seleccionado
  get clienteSeleccionado(): Cliente | undefined {
    return this.clientes.find((cliente) => cliente.id === this.clienteSeleccionadoId);
  }

  // Calcular subtotal
  get subtotal(): number {
    return this.carrito.reduce(
      (sum, item) => sum + Number(item.producto.precioVenta) * item.cantidad,
      0,
    );
  }

  // Calcular IGV
  get igv(): number {
    return this.subtotal * 0.18;
  }

  // Calcular total
  get total(): number {
    return this.subtotal + this.igv;
  }

  // Buscar productos
  filtrarProductos(): void {
    this.aplicarFiltros();
  }

  // Filtrar por categoría
  filtrarCategoria(categoria: string): void {
    this.categoriaActiva = categoria;
    this.aplicarFiltros();
  }

  // Aplicar filtros
  private aplicarFiltros(): void {
    let resultado = [...this.productos];

    if (this.categoriaActiva !== 'Todos') {
      resultado = resultado.filter((p) => p.categoriaNombre === this.categoriaActiva);
    }

    if (this.busqueda.trim()) {
      const termino = this.busqueda.toLowerCase().trim();

      resultado = resultado.filter(
        (p) => p.nombre.toLowerCase().includes(termino) || p.codigo.toLowerCase().includes(termino),
      );
    }

    this.productosFiltrados = resultado;
  }

  // Agregar producto al carrito
  agregarAlCarrito(producto: Producto): void {
    if (producto.stock <= 0) {
      this.mostrarToast('Este producto no tiene stock disponible.', 'error');
      return;
    }

    const existente = this.carrito.find((item) => item.producto.id === producto.id);

    if (existente) {
      if (existente.cantidad >= producto.stock) {
        this.mostrarToast('No hay suficiente stock disponible.', 'error');
        return;
      }

      existente.cantidad++;
    } else {
      this.carrito.push({
        producto,
        cantidad: 1,
      });
    }

    this.cdr.detectChanges();
  }

  // Cambiar cantidad de un producto
  cambiarCantidad(item: ItemCarrito, cambio: number): void {
    const nuevaCantidad = item.cantidad + cambio;

    if (nuevaCantidad <= 0) {
      this.eliminarDelCarrito(item);
      return;
    }

    if (nuevaCantidad > item.producto.stock) {
      this.mostrarToast('La cantidad supera el stock disponible.', 'error');
      return;
    }

    item.cantidad = nuevaCantidad;
    this.cdr.detectChanges();
  }

  // Quitar producto del carrito
  eliminarDelCarrito(item: ItemCarrito): void {
    this.carrito = this.carrito.filter((i) => i.producto.id !== item.producto.id);

    this.cdr.detectChanges();
  }

  // Vaciar carrito
  limpiarCarrito(): void {
    if (this.procesandoVenta) {
      return;
    }

    this.carrito = [];
    this.cdr.detectChanges();
  }

  // Validar y abrir confirmación
  cobrar(): void {
    if (this.procesandoVenta || this.mostrarConfirmacionVenta) {
      return;
    }

    // El cliente es obligatorio
    if (this.clienteSeleccionadoId === null || !this.clienteSeleccionado) {
      this.mostrarToast('Debes seleccionar un cliente antes de realizar la venta.', 'error');
      return;
    }

    // Verificar que haya productos
    if (this.carrito.length === 0) {
      this.mostrarToast('Agrega al menos un producto al carrito.', 'error');
      return;
    }

    // Verificar stock
    const sinStock = this.carrito.find((item) => item.cantidad > item.producto.stock);

    if (sinStock) {
      this.mostrarToast(`Stock insuficiente para ${sinStock.producto.nombre}.`, 'error');

      this.cargarProductos(true);
      return;
    }

    // Mostrar ventana de confirmación
    this.mostrarConfirmacionVenta = true;
    this.cdr.detectChanges();
  }

  // Cancelar confirmación
  cancelarConfirmacionVenta(): void {
    if (this.procesandoVenta) {
      return;
    }

    this.mostrarConfirmacionVenta = false;
    this.cdr.detectChanges();
  }

  // Confirmar y registrar venta
  confirmarVenta(): void {
    if (
      this.procesandoVenta ||
      this.clienteSeleccionadoId === null ||
      !this.clienteSeleccionado ||
      this.carrito.length === 0
    ) {
      return;
    }

    // Verificar stock nuevamente antes de enviar
    const sinStock = this.carrito.find((item) => item.cantidad > item.producto.stock);

    if (sinStock) {
      this.mostrarConfirmacionVenta = false;

      this.mostrarToast(`Stock insuficiente para ${sinStock.producto.nombre}.`, 'error');

      this.cargarProductos(true);
      return;
    }

    const venta: VentaRequest = {
      clienteId: this.clienteSeleccionadoId,
      metodoPago: this.metodoPago,
      detalles: this.carrito.map((item) => ({
        productoId: item.producto.id!,
        cantidad: item.cantidad,
      })),
    };

    this.procesandoVenta = true;
    this.error = '';
    this.cdr.detectChanges();

    this.ventaService.registrar(venta).subscribe({
      next: (respuesta) => {
        const codigo = respuesta.codigo || respuesta.id || 'registrada';

        // Actualizar el stock local inmediatamente
        const cantidadesVendidas = new Map<number, number>();

        this.carrito.forEach((item) => {
          const id = item.producto.id!;

          cantidadesVendidas.set(id, (cantidadesVendidas.get(id) ?? 0) + item.cantidad);
        });

        this.productos = this.productos.map((producto) => {
          const cantidadVendida = cantidadesVendidas.get(producto.id!);

          if (cantidadVendida) {
            return {
              ...producto,
              stock: Math.max(0, producto.stock - cantidadVendida),
            };
          }

          return producto;
        });

        // Finalizar venta
        this.procesandoVenta = false;
        this.mostrarConfirmacionVenta = false;

        this.carrito = [];
        this.clienteSeleccionadoId = null;

        this.aplicarFiltros();

        this.mostrarToast(`La venta ${codigo} se registró correctamente.`, 'success');

        this.cdr.detectChanges();

        // Actualizar stock real en segundo plano, sin mostrar cargando
        this.cargarProductos(true);
      },

      error: (err) => {
        console.error('Error registrando venta:', err);

        this.procesandoVenta = false;

        const mensaje =
          err.error?.mensaje ||
          err.error?.message ||
          'No se pudo registrar la venta. Inténtalo nuevamente.';

        // La ventana de confirmación permanece abierta
        // para que puedas revisar e intentar nuevamente.
        this.mostrarToast(mensaje, 'error');

        this.cargarProductos(true);
        this.cdr.detectChanges();
      },
    });
  }

  // Mostrar notificación en la esquina superior derecha
  mostrarToast(mensaje: string, tipo: 'success' | 'error' = 'success'): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastMensaje = mensaje;
    this.toastTipo = tipo;
    this.toastVisible = true;

    this.cdr.detectChanges();

    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, 3500);
  }

  // Cerrar notificación manualmente
  cerrarToast(): void {
    this.toastVisible = false;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
      this.toastTimer = undefined;
    }

    this.cdr.detectChanges();
  }
}
