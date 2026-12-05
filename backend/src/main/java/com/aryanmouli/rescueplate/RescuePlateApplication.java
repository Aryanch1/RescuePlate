package com.aryanmouli.rescueplate;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

/**
 * RescuePlate backend: writes surplus food listings from a shop's rough
 * notes and computes rescue impact. Copyright (c) Aryanmouli Cherupalli.
 */
@SpringBootApplication
public class RescuePlateApplication {
  public static void main(String[] args) {
    SpringApplication.run(RescuePlateApplication.class, args);
  }

  /**
   * ListingWriter and ImpactCalculator are plain Java classes with no
   * Spring dependencies, so the app's on-device demo engine can mirror
   * them exactly. They are exposed as beans here so the controller can
   * receive them by constructor injection.
   */
  @Bean
  public ListingWriter listingWriter() {
    return new ListingWriter();
  }

  @Bean
  public ImpactCalculator impactCalculator() {
    return new ImpactCalculator();
  }
}
