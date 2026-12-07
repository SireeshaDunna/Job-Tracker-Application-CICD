package dev.tracker;
import org.springframework.data.jpa.repository.JpaRepository;

interface Applications extends JpaRepository<Application, Long> {}
