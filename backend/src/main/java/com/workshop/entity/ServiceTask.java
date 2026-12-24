package com.workshop.entity;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
// Value object stored as JSON inside the JobCard table, not a sixth entity.
public record ServiceTask(
    @NotBlank @Size(max=200) String description,
    @NotNull @DecimalMin("0.00") @Digits(integer=8,fraction=2) BigDecimal labourCharge,
    @NotNull Boolean completed
) {}
