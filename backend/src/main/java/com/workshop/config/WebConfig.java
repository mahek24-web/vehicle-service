package com.workshop.config;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**").allowedOriginPatterns("http://localhost:4200", "http://127.0.0.1:4200", "https://*.trycloudflare.com")
                .allowedMethods("GET","POST","PUT","DELETE","OPTIONS").allowedHeaders("*");
    }
}
