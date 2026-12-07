
import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Categoria, CategoriaService } from '../../core/services/categoria';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html'
})
export class Categorias implements OnInit, OnDestroy {

  categorias: Categoria[] = [];

  busqueda = '';

  loading = false;
  guardando = false;
  procesandoEstado = false;

  error = '';

  mostrarModal = false;
  categoriaEditando: Categoria | null = null;

  nombre = '';
  descripcion = '';
  activo = true;

  // Modal de confirmación
  mostrarConfirmacionEstado = false;
  categoriaPendiente: Categoria | null = null;

  // Notificaciones toast
  toastVisible = false;
  toastMensaje = '';
  toastTipo: 'success' | 'error' = 'success';

  private toastTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private categoriaService: CategoriaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  get categoriasFiltradas(): Categoria[] {
    const termino = this.busqueda.trim().toLowerCase();

    if (!termino) {
      return this.categorias;
    }

    return this.categorias.filter(categoria =>
      categoria.nombre.toLowerCase().includes(termino) ||
      (categoria.descripcion ?? '').toLowerCase().includes(termino)
    );
  }

  get totalActivas(): number {
    return this.categorias.filter(c => c.activo).length;
  }

  get totalInactivas(): number {
    return this.categorias.filter(c => !c.activo).length;
  }

  // Cargar categorías
  cargarCategorias(): void {
    this.loading = true;
    this.error = '';

    this.cdr.detectChanges();

    this.categoriaService.listar().subscribe({
      next: (data) => {
        this.categorias = data ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar categorías:', err);

        this.error = 'No se pudieron cargar las categorías. Verifica la conexión con el servidor.';
        this.loading = false;

        this.mostrarToast(this.error, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  // Abrir formulario para crear
  abrirNuevo(): void {
    this.categoriaEditando = null;
    this.nombre = '';
    this.descripcion = '';
    this.activo = true;
    this.error = '';
    this.mostrarModal = true;
  }

  // Abrir formulario para editar
  editar(categoria: Categoria): void {
    this.categoriaEditando = categoria;
    this.nombre = categoria.nombre;
    this.descripcion = categoria.descripcion ?? '';
    this.activo = categoria.activo ?? true;
    this.error = '';
    this.mostrarModal = true;
  }

  // Cerrar formulario
  cerrarModal(): void {
    if (this.guardando) {
      return;
    }

    this.mostrarModal = false;
    this.categoriaEditando = null;
    this.error = '';
  }

  // Crear o actualizar categoría
  guardar(): void {
    const nombreLimpio = this.nombre.trim();
    const descripcionLimpia = this.descripcion.trim();

    if (!nombreLimpio) {
      this.error = 'El nombre de la categoría es obligatorio.';
      return;
    }

    if (nombreLimpio.length > 80) {
      this.error = 'El nombre no puede superar los 80 caracteres.';
      return;
    }

    if (descripcionLimpia.length > 255) {
      this.error = 'La descripción no puede superar los 255 caracteres.';
      return;
    }

    const estabaEditando = this.categoriaEditando !== null;
    const id = this.categoriaEditando?.id;

    const categoria: Categoria = {
      nombre: nombreLimpio,
      descripcion: descripcionLimpia,
      activo: this.activo
    };

    this.guardando = true;
    this.error = '';

    const peticion = estabaEditando && id != null
      ? this.categoriaService.actualizar(id, categoria)
      : this.categoriaService.crear(categoria);

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarModal = false;
        this.categoriaEditando = null;

        this.mostrarToast(
          estabaEditando
            ? 'La categoría se actualizó correctamente.'
            : 'La categoría se creó correctamente.',
          'success'
        );

        this.cargarCategorias();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al guardar categoría:', err);

        this.guardando = false;

        this.error = err.error?.message ||
          err.error?.mensaje ||
          'No se pudo guardar la categoría. Verifica los datos e inténtalo nuevamente.';

        this.cdr.detectChanges();
      }
    });
  }

  // Abrir confirmación de activación o desactivación
  abrirConfirmacionEstado(categoria: Categoria): void {
    this.categoriaPendiente = categoria;
    this.mostrarConfirmacionEstado = true;
  }

  // Cancelar confirmación
  cancelarConfirmacionEstado(): void {
    if (this.procesandoEstado) {
      return;
    }

    this.mostrarConfirmacionEstado = false;
    this.categoriaPendiente = null;
  }

  // Confirmar activación o desactivación
  confirmarCambioEstado(): void {
    const categoria = this.categoriaPendiente;

    if (!categoria?.id || this.procesandoEstado) {
      return;
    }

    const activar = !categoria.activo;

    this.procesandoEstado = true;

    const peticion: Observable<unknown> = activar
  ? this.categoriaService.actualizar(categoria.id, {
      nombre: categoria.nombre,
      descripcion: categoria.descripcion ?? '',
      activo: true
    })
  : this.categoriaService.eliminar(categoria.id);

    peticion.subscribe({
      next: () => {
        this.procesandoEstado = false;
        this.mostrarConfirmacionEstado = false;
        this.categoriaPendiente = null;

        this.mostrarToast(
          activar
            ? 'La categoría se activó correctamente.'
            : 'La categoría se desactivó correctamente.',
          'success'
        );

        this.cargarCategorias();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);

        this.procesandoEstado = false;
        this.mostrarConfirmacionEstado = false;
        this.categoriaPendiente = null;

        const mensaje = err.error?.message ||
          err.error?.mensaje ||
          'No se pudo completar la operación. Inténtalo nuevamente.';

        this.mostrarToast(mensaje, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  // Mostrar notificación
  mostrarToast(
    mensaje: string,
    tipo: 'success' | 'error' = 'success'
  ): void {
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
    }
  }
}
