package com.calendar.calendar_app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.calendar")
@EnableJpaRepositories(basePackages = "com.calendar.domain.repository")
@EntityScan(basePackages = "com.calendar.domain.model")
@EnableScheduling
public class CalendarAppApplication {

	public static void main(String[] args) {
		SpringApplication.run(CalendarAppApplication.class, args);
	}

}
