package ar.edu.utn.frsf.api.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "usuarios_consultores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioConsultor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 15)
    private String username; // Siempre en mayusculas segun CU001

    @Column(nullable = false, length = 20)
    private String password;

    @Column(nullable = false)
    private String nombreCompleto;
}