package com.workshop.entity;
import jakarta.persistence.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import java.util.List;
@Converter
public class TaskListConverter implements AttributeConverter<List<ServiceTask>, String> {
    private static final ObjectMapper MAPPER = new ObjectMapper();
    @Override public String convertToDatabaseColumn(List<ServiceTask> tasks) {
        try { return MAPPER.writeValueAsString(tasks); }
        catch(Exception e) { throw new IllegalArgumentException("Could not store service tasks", e); }
    }
    @Override public List<ServiceTask> convertToEntityAttribute(String json) {
        try { return MAPPER.readValue(json, new TypeReference<List<ServiceTask>>() {}); }
        catch(Exception e) { throw new IllegalArgumentException("Could not read service tasks", e); }
    }
}
