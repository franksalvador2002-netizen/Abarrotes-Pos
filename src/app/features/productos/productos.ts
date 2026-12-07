import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';

import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductoService, Producto } from '../../core/services/producto';

import { CategoriaService, Categoria } from '../../core/services/categoria';
import { Observable } from 'rxjs';
@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit, OnDestroy {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  categorias: Categoria[] = [];

  busqueda = '';
  categoriaFiltro = 'Todos';

  mostrarModal = false;
  productoEditando: Producto | null = null;

  loading = false;
  guardando = false;
  procesandoAccion = false;

  error = '';
  errorFormulario = '';

  form = {
    nombre: '',
    codigo: '',
    categoriaId: null as number | null,
    precioCompra: 0,
    precioVenta: 0,
    stock: 0,
    stockMinimo: 5,
    emoji: '📦',
    activo: true,
  };

  // Confirmación de acciones
  mostrarConfirmacion = false;
  productoPendiente: Producto | null = null;

  accionPendiente: 'estado' | 'eliminar' | null = null;

  // Notificaciones Toast
  toastVisible = false;
  toastMensaje = '';
  toastTipo: 'success' | 'error' = 'success';

  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private productoService: ProductoService,
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarCategorias();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  // ==========================================
  // CARGAR PRODUCTOS
  // ==========================================

  cargarProductos(): void {
    this.loading = true;
    this.error = '';

    this.cdr.detectChanges();

    this.productoService.listar().subscribe({
      next: (data) => {
        this.productos = data ?? [];
        this.filtrar();

        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);

        this.error = 'No se pudieron cargar los productos. Verifica la conexión con el servidor.';

        this.loading = false;

        this.mostrarToast(this.error, 'error');

        this.cdr.detectChanges();
      },
    });
  }

  // ==========================================
  // CARGAR CATEGORÍAS
  // ==========================================

  cargarCategorias(): void {
    this.categoriaService.listarActivas().subscribe({
      next: (data) => {
        this.categorias = data ?? [];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);
        this.mostrarToast('No se pudieron cargar las categorías.', 'error');
      },
    });
  }

  // ==========================================
  // FILTRAR PRODUCTOS
  // ==========================================

  filtrar(): void {
    let resultado = [...this.productos];

    if (this.categoriaFiltro !== 'Todos') {
      const catId = Number(this.categoriaFiltro);

      resultado = resultado.filter((p) => p.categoriaId === catId);
    }

    const termino = this.busqueda.trim().toLowerCase();

    if (termino) {
      resultado = resultado.filter(
        (p) => p.nombre.toLowerCase().includes(termino) || p.codigo.toLowerCase().includes(termino),
      );
    }

    this.productosFiltrados = resultado;
  }

  // ==========================================
  // ABRIR MODAL NUEVO PRODUCTO
  // ==========================================

  abrirModal(): void {
    this.productoEditando = null;

    this.errorFormulario = '';

    this.form = {
      nombre: '',
      codigo: '',
      categoriaId: this.categorias.length ? this.categorias[0].id! : null,
      precioCompra: 0,
      precioVenta: 0,
      stock: 0,
      stockMinimo: 5,
      emoji: '📦',
      activo: true,
    };

    this.mostrarModal = true;
  }

  // ==========================================
  // EDITAR PRODUCTO
  // ==========================================

  editarProducto(producto: Producto): void {
    this.productoEditando = producto;

    this.errorFormulario = '';

    this.form = {
      nombre: producto.nombre,
      codigo: producto.codigo,
      categoriaId: producto.categoriaId ?? null,
      precioCompra: producto.precioCompra,
      precioVenta: producto.precioVenta,
      stock: producto.stock,
      stockMinimo: producto.stockMinimo,
      emoji: producto.emoji || '📦',
      activo: producto.activo ?? true,
    };

    this.mostrarModal = true;
  }

  // ==========================================
  // CERRAR MODAL
  // ==========================================

  cerrarModal(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarModal = false;
    this.productoEditando = null;
    this.errorFormulario = '';
  }

  // ==========================================
  // GUARDAR PRODUCTO
  // ==========================================

  guardarProducto(): void {
    if (!this.form.nombre.trim() || !this.form.codigo.trim()) {
      this.errorFormulario = 'El nombre y el código son obligatorios.';
      return;
    }

    if (this.form.precioCompra < 0 || this.form.precioVenta < 0) {
      this.errorFormulario = 'Los precios no pueden ser negativos.';
      return;
    }

    if (this.form.stock < 0 || this.form.stockMinimo < 0) {
      this.errorFormulario = 'El stock no puede ser negativo.';
      return;
    }

    const estabaEditando = this.productoEditando !== null;
    const id = this.productoEditando?.id;

    const payload: Producto = {
      nombre: this.form.nombre.trim(),
      codigo: this.form.codigo.trim(),
      categoriaId: this.form.categoriaId ?? undefined,
      precioCompra: this.form.precioCompra,
      precioVenta: this.form.precioVenta,
      stock: this.form.stock,
      stockMinimo: this.form.stockMinimo,
      emoji: this.form.emoji,
      activo: this.form.activo,
    };

    this.guardando = true;
    this.errorFormulario = '';

    const peticion =
      estabaEditando && id != null
        ? this.productoService.actualizar(id, payload)
        : this.productoService.crear(payload);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarModal = false;
        this.productoEditando = null;

        this.mostrarToast(
          estabaEditando
            ? 'El producto se actualizó correctamente.'
            : 'El producto se registró correctamente.',
          'success',
        );

        this.cargarProductos();

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al guardar producto:', err);

        this.guardando = false;

        this.errorFormulario =
          err.error?.mensaje ||
          err.error?.message ||
          'No se pudo guardar el producto. Verifica los datos e inténtalo nuevamente.';

        this.cdr.detectChanges();
      },
    });
  }

  // ==========================================
  // ABRIR CONFIRMACIÓN DE ESTADO
  // ==========================================

  toggleActivo(producto: Producto): void {
    if (!producto.id) {
      return;
    }

    this.productoPendiente = producto;
    this.accionPendiente = 'estado';
    this.mostrarConfirmacion = true;
  }

  // ==========================================
  // ABRIR CONFIRMACIÓN DE ELIMINACIÓN
  // ==========================================

  eliminarProducto(producto: Producto): void {
    if (!producto.id) {
      return;
    }

    this.productoPendiente = producto;
    this.accionPendiente = 'eliminar';
    this.mostrarConfirmacion = true;
  }

  // ==========================================
  // CANCELAR CONFIRMACIÓN
  // ==========================================

  cancelarConfirmacion(): void {
    if (this.procesandoAccion) {
      return;
    }

    this.mostrarConfirmacion = false;
    this.productoPendiente = null;
    this.accionPendiente = null;
  }

  // ==========================================
  // CONFIRMAR ACCIÓN
  // ==========================================

  confirmarAccion(): void {
  const producto = this.productoPendiente;

  if (!producto?.id || !this.accionPendiente || this.procesandoAccion) {
    return;
  }

  this.procesandoAccion = true;

  const accion = this.accionPendiente;
  const activar = !producto.activo;

  const peticion: Observable<Producto | void> =
    accion === 'estado'
      ? this.productoService.actualizar(producto.id, {
          ...producto,
          activo: activar,
        })
      : this.productoService.eliminar(producto.id);

  peticion.subscribe({
    next: () => {
      this.procesandoAccion = false;
      this.mostrarConfirmacion = false;
      this.productoPendiente = null;
      this.accionPendiente = null;

      let mensaje = '';

      if (accion === 'eliminar') {
        mensaje = 'El producto se eliminó correctamente.';
      } else {
        mensaje = activar
          ? 'El producto se activó correctamente.'
          : 'El producto se desactivó correctamente.';
      }

      this.mostrarToast(mensaje, 'success');
      this.cargarProductos();
      this.cdr.detectChanges();
    },

    error: (err) => {
      console.error('Error al procesar acción:', err);

      this.procesandoAccion = false;
      this.mostrarConfirmacion = false;
      this.productoPendiente = null;
      this.accionPendiente = null;
      const mensaje =
        err.error?.mensaje ||
        err.error?.message ||
        'No se pudo completar la operación. Inténtalo nuevamente.';
      this.mostrarToast(mensaje, 'error');
      this.cdr.detectChanges();
    },
  });
}
  // ==========================================
  // NOTIFICACIONES TOAST
  // ==========================================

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

  // ==========================================
  // CERRAR NOTIFICACIÓN
  // ==========================================

  cerrarToast(): void {
    this.toastVisible = false;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.cdr.detectChanges();
  }
}
