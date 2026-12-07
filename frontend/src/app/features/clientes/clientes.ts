import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Cliente, ClienteService } from '../../core/services/cliente';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, DatePipe],
  templateUrl: './clientes.html',
})
export class Clientes implements OnInit, OnDestroy {
  busqueda = '';
  filtroEstado = 'todos';

  mostrarModal = false;
  clienteEditando: Cliente | null = null;

  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  loading = false;
  guardando = false;
  procesandoEstado = false;

  error = '';

  // Confirmación de activación/desactivación
  mostrarConfirmacionEstado = false;
  clientePendiente: Cliente | null = null;

  // Notificaciones
  toastVisible = false;
  toastMensaje = '';
  toastTipo: 'success' | 'error' = 'success';

  private toastTimer?: ReturnType<typeof setTimeout>;

  form = {
    nombre: '',
    apellido: '',
    tipoDoc: 'DNI',
    documento: '',
    telefono: '',
    email: '',
    direccion: '',
  };

  constructor(
    private clienteService: ClienteService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  ngOnDestroy(): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }

  cargarClientes(): void {
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.clienteService.listar().subscribe({
      next: (data) => {
        this.clientes = data ?? [];
        this.filtrar();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar clientes:', err);
        this.error = 'No se pudieron cargar los clientes.';
        this.loading = false;
        this.mostrarToast(this.error, 'error');
        this.cdr.detectChanges();
      },
    });
  }

  get clientesActivos(): number {
    return this.clientes.filter((c) => c.activo).length;
  }

  get totalComprado(): number {
    return this.clientes.reduce((sum, c) => sum + (Number(c.totalComprado) || 0), 0);
  }

  filtrar(): void {
    let resultado = [...this.clientes];

    if (this.filtroEstado === 'activo') {
      resultado = resultado.filter((c) => c.activo);
    } else if (this.filtroEstado === 'inactivo') {
      resultado = resultado.filter((c) => !c.activo);
    }

    const termino = this.busqueda.trim().toLowerCase();

    if (termino) {
      resultado = resultado.filter(
        (c) =>
          c.nombre.toLowerCase().includes(termino) ||
          c.apellido.toLowerCase().includes(termino) ||
          c.documento.toLowerCase().includes(termino) ||
          (c.telefono ?? '').toLowerCase().includes(termino),
      );
    }

    this.clientesFiltrados = resultado;
  }

  abrirModal(): void {
    this.clienteEditando = null;
    this.form = {
      nombre: '',
      apellido: '',
      tipoDoc: 'DNI',
      documento: '',
      telefono: '',
      email: '',
      direccion: '',
    };
    this.error = '';
    this.mostrarModal = true;
  }

  editarCliente(cliente: Cliente): void {
    this.clienteEditando = cliente;
    this.form = {
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      tipoDoc: cliente.tipoDoc,
      documento: cliente.documento,
      telefono: cliente.telefono ?? '',
      email: cliente.email ?? '',
      direccion: cliente.direccion ?? '',
    };
    this.error = '';
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    if (this.guardando) return;

    this.mostrarModal = false;
    this.clienteEditando = null;
    this.error = '';
  }

  guardarCliente(): void {
    if (!this.form.nombre.trim() || !this.form.apellido.trim() || !this.form.documento.trim()) {
      this.error = 'Nombre, apellido y documento son obligatorios.';
      return;
    }

    const cliente: Cliente = {
      ...this.form,
      nombre: this.form.nombre.trim(),
      apellido: this.form.apellido.trim(),
      documento: this.form.documento.trim(),
    };

    const estabaEditando = this.clienteEditando !== null;

    const peticion =
      this.clienteEditando?.id != null
        ? this.clienteService.actualizar(this.clienteEditando.id, cliente)
        : this.clienteService.crear(cliente);

    this.guardando = true;
    this.error = '';

    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.mostrarModal = false;
        this.clienteEditando = null;

        this.mostrarToast(
          estabaEditando
            ? 'El cliente se actualizó correctamente.'
            : 'El cliente se registró correctamente.',
          'success',
        );

        this.cargarClientes();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al guardar cliente:', err);

        this.guardando = false;
        this.error =
          err.error?.mensaje ||
          err.error?.message ||
          'No se pudo guardar el cliente. Verifica los datos e inténtalo nuevamente.';

        this.cdr.detectChanges();
      },
    });
  }

  // Abrir confirmación personalizada
  abrirConfirmacionEstado(cliente: Cliente): void {
    this.clientePendiente = cliente;
    this.mostrarConfirmacionEstado = true;
  }

  cancelarConfirmacionEstado(): void {
    if (this.procesandoEstado) return;

    this.mostrarConfirmacionEstado = false;
    this.clientePendiente = null;
  }

  // Confirmar activación o desactivación
  confirmarCambioEstado(): void {
    const cliente = this.clientePendiente;

    if (cliente?.id == null || this.procesandoEstado) return;

    const activar = !cliente.activo;

    const peticion: Observable<unknown> = activar
      ? this.clienteService.actualizar(cliente.id, {
          ...cliente,
          activo: true,
        })
      : this.clienteService.eliminar(cliente.id);

    this.procesandoEstado = true;

    peticion.subscribe({
      next: () => {
        this.procesandoEstado = false;
        this.mostrarConfirmacionEstado = false;
        this.clientePendiente = null;

        this.mostrarToast(
          activar
            ? 'El cliente se activó correctamente.'
            : 'El cliente se desactivó correctamente.',
          'success',
        );

        this.cargarClientes();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cambiar estado del cliente:', err);

        this.procesandoEstado = false;
        this.mostrarConfirmacionEstado = false;
        this.clientePendiente = null;

        const mensaje =
          err.error?.mensaje || err.error?.message || 'No se pudo cambiar el estado del cliente.';

        this.mostrarToast(mensaje, 'error');
        this.cdr.detectChanges();
      },
    });
  }

  // Notificaciones tipo toast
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

  cerrarToast(): void {
    this.toastVisible = false;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
  }
}
