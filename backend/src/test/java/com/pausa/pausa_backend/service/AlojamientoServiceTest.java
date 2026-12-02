package com.pausa.pausa_backend.service;

import com.pausa.pausa_backend.dto.AlojamientoRequestDto;
import com.pausa.pausa_backend.dto.AlojamientoResponseDto;
import com.pausa.pausa_backend.exception.RecursoNoEncontradoException;
import com.pausa.pausa_backend.model.Alojamiento;
import com.pausa.pausa_backend.repository.AlojamientoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AlojamientoServiceTest {

    @Mock
    private AlojamientoRepository repository;

    @InjectMocks
    private AlojamientoService service;

    @Test
    void obtenerPorIdLanzaExcepcionSiNoExiste() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(RecursoNoEncontradoException.class, () -> service.obtenerPorId(999L));
    }

    @Test
    void crearGuardaYDevuelveLosCamposNuevos() {
        when(repository.save(any(Alojamiento.class))).thenAnswer(inv -> inv.getArgument(0));

        AlojamientoRequestDto request = AlojamientoRequestDto.builder()
                .titulo("Casa de prueba")
                .ciudad("Lima")
                .precioPorNoche(new BigDecimal("200.00"))
                .capacidadMaxima(4)
                .tipo("house")
                .region("Lima")
                .dormitorios(2)
                .camas(3)
                .banos(1)
                .tarifaLimpieza(new BigDecimal("30.00"))
                .build();

        AlojamientoResponseDto respuesta = service.crear(request);

        assertEquals("house", respuesta.getTipo());
        assertEquals("Lima", respuesta.getRegion());
        assertEquals(2, respuesta.getDormitorios());
        assertEquals(3, respuesta.getCamas());
        assertEquals(1, respuesta.getBanos());
        assertEquals(new BigDecimal("30.00"), respuesta.getTarifaLimpieza());
    }

    @Test
    void crearSinCamposNuevosLosDejaNulos() {
        when(repository.save(any(Alojamiento.class))).thenAnswer(inv -> inv.getArgument(0));

        AlojamientoRequestDto request = AlojamientoRequestDto.builder()
                .titulo("Casa basica")
                .ciudad("Cusco")
                .precioPorNoche(new BigDecimal("150.00"))
                .capacidadMaxima(2)
                .build();

        AlojamientoResponseDto respuesta = service.crear(request);

        assertNull(respuesta.getTipo());
        assertNull(respuesta.getDormitorios());
        assertNull(respuesta.getTarifaLimpieza());
    }
}