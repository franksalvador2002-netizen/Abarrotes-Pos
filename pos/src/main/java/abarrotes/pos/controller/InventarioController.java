package abarrotes.pos.controller;

import abarrotes.pos.dto.request.MovimientoInventarioRequest;
import abarrotes.pos.dto.response.MovimientoInventarioResponse;
import abarrotes.pos.service.InventarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventario")
@RequiredArgsConstructor
@CrossOrigin("*")
public class InventarioController {
    private final InventarioService inventarioService;

    @GetMapping("/movimientos")
    public ResponseEntity<List<MovimientoInventarioResponse>> listarMovimientos(){
        return ResponseEntity.ok(inventarioService.listarMovimientos());
    }

    @PostMapping("/movimientos")
    public ResponseEntity<MovimientoInventarioResponse> registrarMovimiento(@Valid @RequestBody MovimientoInventarioRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(inventarioService.registrarMovimiento(request));
    }


}
