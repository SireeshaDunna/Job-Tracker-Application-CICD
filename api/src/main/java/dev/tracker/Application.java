package dev.tracker;

import java.time.LocalDate;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "job_applications")
public class Application {
    public enum Stage { Applied, Interview, Offer, Rejected }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    public Long id;
    @NotBlank @Size(max=120) @Column(nullable=false, length=120)
    public String company;
    @NotBlank @Size(max=160) @Column(nullable=false, length=160)
    public String role;
    @NotNull @Column(nullable=false)
    public LocalDate appliedOn;
    @NotNull @Enumerated(EnumType.STRING) @Column(nullable=false)
    public Stage stage;
    @Size(max=2000) @Column(length=2000)
    public String notes;
}
