package com.civicissues.config;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

@Component
public class DatabaseInitializer {
    private static final String DB_URL = "jdbc:mysql://localhost:3306/";
    private static final String DB_NAME = "civic_issue_system";
    private static final String DB_USERNAME = "root";
    private static final String DB_PASSWORD = "anish";

    @EventListener(ApplicationReadyEvent.class)
    public void initializeDatabase() {
        try {
            createDatabaseIfNotExists();
        } catch (SQLException e) {
            System.err.println("Failed to initialize database: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void createDatabaseIfNotExists() throws SQLException {
        try (Connection connection = DriverManager.getConnection(DB_URL, DB_USERNAME, DB_PASSWORD);
             Statement statement = connection.createStatement()) {
            String createDbSql = "CREATE DATABASE IF NOT EXISTS " + DB_NAME;
            statement.executeUpdate(createDbSql);
            System.out.println("Database '" + DB_NAME + "' is ready.");
        }
    }
}
