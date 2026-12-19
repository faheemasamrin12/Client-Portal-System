package com.clientportal;

import java.sql.Connection;

public class TestConnection {

    public static void main(String[] args) {

        try (Connection connection = DatabaseConnection.getConnection()) {

            if (connection.isValid(2)) {
                System.out.println("Database Connected Successfully!");
            } else {
                System.out.println("Database Connection is not valid.");
            }

        } catch (Exception e) {

            System.err.println("Database Connection Failed: " + e.getMessage());
        }
    }
}
