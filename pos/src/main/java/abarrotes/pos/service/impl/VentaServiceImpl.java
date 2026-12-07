package abarrotes.pos.service.impl;

import abarrotes.pos.dto.request.VentaDetalleRequest;
import abarrotes.pos.dto.request.VentaRequest;
import abarrotes.pos.dto.response.VentaDetalleResponse;
import abarrotes.pos.dto.response.VentaResponse;
import abarrotes.pos.entity.Cliente;
import abarrotes.pos.entity.Producto;
import abarrotes.pos.entity.Venta;
import abarrotes.pos.entity.VentaDetalle;
import abarrotes.pos.repository.ClienteRepository;
import abarrotes.pos.repository.ProductoRepository;
import abarrotes.pos.repository.VentaRepository;
import abarrotes.pos.service.VentaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VentaServiceImpl implements VentaService {

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository clienteRepository;

    private static final BigDecimal IGV_RATE = new BigDecimal("0.18");



    @Override
    @Transactional(readOnly = true)
    public List<VentaResponse> listarTodas() {
        return ventaRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public VentaResponse obtenerPorId(Long id) {

        Venta venta = ventaRepository.findById(id)
                .orElseThrow(()-> new RuntimeException("Venta no encontrada"));
        return toResponse(venta);
    }

    @Override
    @Transactional
    public VentaResponse registrarVenta(VentaRequest request) {

        Cliente cliente = null;
        if (request.getClienteId() != null){
            cliente = clienteRepository.findById(request.getClienteId())
                    .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
        }

        List<VentaDetalle> detalles = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (VentaDetalleRequest item : request.getDetalles()){
            Producto producto = productoRepository.findById(item.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado" + item
                            .getProductoId()));
            if (!producto.getActivo()){
                throw new RuntimeException("El producto" + producto.getNombre()
                + "esta inactivo");
            }

            if (producto.getStock() < item.getCantidad()){
                throw  new RuntimeException("Stock insuficiente para : "
                + producto.getNombre() + "disponible" + producto.getStock());
            }

            BigDecimal precioUnitario = producto.getPrecioVenta();
            BigDecimal itemSubTotal = precioUnitario.multiply(BigDecimal
                    .valueOf(item.getCantidad()));

            VentaDetalle detalle = VentaDetalle.builder()
                    .producto(producto)
                    .cantidad(item.getCantidad())
                    .precioUnitario(precioUnitario)
                    .subtotal(itemSubTotal)
                    .build();

            detalles.add(detalle);
            subtotal = subtotal.add(itemSubTotal);

            producto.setStock(producto.getStock() - item.getCantidad());
            productoRepository.save(producto);

        }

        BigDecimal igv = subtotal.multiply(IGV_RATE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(igv);

        String codigo = generarCodigoVenta();

        Venta venta = Venta.builder().
                codigo(codigo)
                .cliente(cliente)
                .subtotal(subtotal)
                .igv(igv)
                .total(total)
                .metodoPago(request.getMetodoPago())
                .estado("COMPLETADA")
                .detalles(detalles)
                .build();

        for (VentaDetalle detalle : detalles){
            detalle.setVenta(venta);

            if (cliente != null){
                BigDecimal nuevoTotal = cliente.getTotalComprado().add(total);
                cliente.setTotalComprado(nuevoTotal);
                clienteRepository.save(cliente);
            }


        }
        return toResponse(ventaRepository.save(venta));
    }

    private String generarCodigoVenta(){
        String fecha = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = ventaRepository.count()+1;
        return "V-" + fecha + "-" + String.format("%04d", count);
    }

    private  VentaResponse toResponse(Venta venta){
        List<VentaDetalleResponse> detalleResponses = venta.getDetalles().stream()
                .map(d -> VentaDetalleResponse.builder()
                        .id(d.getId())
                        .productoId(d.getProducto().getId())
                        .productoNombre(d.getProducto().getNombre())
                        .cantidad(d.getCantidad())
                        .precioUnitario(d.getPrecioUnitario())
                        .subTotal(d.getSubtotal())
                        .build())
                .collect(Collectors.toList());

        return VentaResponse.builder()
                .id(venta.getId())
                .codigo(venta.getCodigo())
                .clienteId(venta.getCliente() != null ? venta .getCliente().getId():null)
                .clienteNombre(venta.getCliente() != null ? venta.getCliente().getNombre()+ ""
                        + venta.getCliente().getApellido():"Cliente general")
                .subTotal(venta.getSubtotal())
                .igv(venta.getIgv())
                .total(venta.getTotal())
                .metodoPago(venta.getMetodoPago())
                .estado(venta.getEstado())
                .fecha(venta.getFecha())
                .detalles(detalleResponses)
                .build();
    }
}
