package com.pausa.pausa_backend.service;

import com.pausa.pausa_backend.dto.AlojamientoRequestDto;
import com.pausa.pausa_backend.dto.AlojamientoResponseDto;
import com.pausa.pausa_backend.exception.AccesoDenegadoException;
import com.pausa.pausa_backend.exception.RecursoNoEncontradoException;
import com.pausa.pausa_backend.model.Alojamiento;
import com.pausa.pausa_backend.repository.AlojamientoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlojamientoService {

    private final AlojamientoRepository alojamientoRepository;

    @Transactional(readOnly = true)
    public List<AlojamientoResponseDto> obtenerTodos() {
        return alojamientoRepository.findByActivoTrue()
                .stream()
                .map(this::mapToResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public AlojamientoResponseDto obtenerPorId(Long id) {
        return mapToResponseDto(cargar(id));
    }

    @Transactional(readOnly = true)
    public List<AlojamientoResponseDto> buscarPorCiudad(String ciudad) {
        return alojamientoRepository.findByCiudadContainingIgnoreCaseAndActivoTrue(ciudad)
                .stream()
                .map(this::mapToResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AlojamientoResponseDto> filtrarPorPrecioYCapacidad(BigDecimal precioMax, Integer capacidadMin) {
        return alojamientoRepository
                .findByPrecioPorNocheLessThanEqualAndCapacidadMaximaGreaterThanEqualAndActivoTrue(precioMax, capacidadMin)
                .stream()
                .map(this::mapToResponseDto)
                .toList();
    }

    /** Crea sin propietario (compatibilidad). */
    @Transactional
    public AlojamientoResponseDto crear(AlojamientoRequestDto request) {
        return crear(request, null);
    }

    @Transactional
    public AlojamientoResponseDto crear(AlojamientoRequestDto request, Long propietarioId) {
        Alojamiento alojamiento = Alojamiento.builder()
                .titulo(request.getTitulo())
                .descripcion(request.getDescripcion())
                .ciudad(request.getCiudad())
                .direccion(request.getDireccion())
                .precioPorNoche(request.getPrecioPorNoche())
                .capacidadMaxima(request.getCapacidadMaxima())
                .imagenUrl(request.getImagenUrl())
                .tipo(request.getTipo())
                .region(request.getRegion())
                .dormitorios(request.getDormitorios())
                .camas(request.getCamas())
                .banos(request.getBanos())
                .tarifaLimpieza(request.getTarifaLimpieza())
                .propietarioId(propietarioId)
                .activo(true)
                .build();
        return mapToResponseDto(alojamientoRepository.save(alojamiento));
    }

    @Transactional
    public AlojamientoResponseDto actualizar(Long id, AlojamientoRequestDto request, Long usuarioId, boolean esAdmin) {
        Alojamiento a = cargar(id);
        verificarPropiedad(a, usuarioId, esAdmin);
        a.setTitulo(request.getTitulo());
        a.setDescripcion(request.getDescripcion());
        a.setCiudad(request.getCiudad());
        a.setDireccion(request.getDireccion());
        a.setPrecioPorNoche(request.getPrecioPorNoche());
        a.setCapacidadMaxima(request.getCapacidadMaxima());
        a.setImagenUrl(request.getImagenUrl());
        a.setTipo(request.getTipo());
        a.setRegion(request.getRegion());
        a.setDormitorios(request.getDormitorios());
        a.setCamas(request.getCamas());
        a.setBanos(request.getBanos());
        a.setTarifaLimpieza(request.getTarifaLimpieza());
        return mapToResponseDto(alojamientoRepository.save(a));
    }

    /** «Borrar» = desactivar. No se eliminan filas. */
    @Transactional
    public void desactivar(Long id, Long usuarioId, boolean esAdmin) {
        Alojamiento a = cargar(id);
        verificarPropiedad(a, usuarioId, esAdmin);
        a.setActivo(false);
        alojamientoRepository.save(a);
    }

    private Alojamiento cargar(Long id) {
        return alojamientoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Alojamiento no encontrado con id: " + id));
    }

    private void verificarPropiedad(Alojamiento a, Long usuarioId, boolean esAdmin) {
        if (esAdmin) {
            return;
        }
        if (a.getPropietarioId() == null || !a.getPropietarioId().equals(usuarioId)) {
            throw new AccesoDenegadoException("Solo el propietario o un administrador puede modificar este alojamiento");
        }
    }

    private AlojamientoResponseDto mapToResponseDto(Alojamiento entity) {
        return AlojamientoResponseDto.builder()
                .id(entity.getId())
                .titulo(entity.getTitulo())
                .descripcion(entity.getDescripcion())
                .ciudad(entity.getCiudad())
                .direccion(entity.getDireccion())
                .precioPorNoche(entity.getPrecioPorNoche())
                .capacidadMaxima(entity.getCapacidadMaxima())
                .imagenUrl(entity.getImagenUrl())
                .tipo(entity.getTipo())
                .region(entity.getRegion())
                .dormitorios(entity.getDormitorios())
                .camas(entity.getCamas())
                .banos(entity.getBanos())
                .tarifaLimpieza(entity.getTarifaLimpieza())
                .activo(entity.getActivo())
                .build();
    }
}