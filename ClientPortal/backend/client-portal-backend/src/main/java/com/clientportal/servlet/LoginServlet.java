package com.clientportal.servlet;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.spec.KeySpec;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

import com.clientportal.DatabaseConnection;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/login")
public class LoginServlet extends HttpServlet {

    private boolean verifyPassword(String password, String storedHash) throws Exception {
        if (storedHash == null || !storedHash.startsWith("pbkdf2$")) return false;
        String[] parts = storedHash.split("\\$");
        if (parts.length != 4) return false;
        int iterations = Integer.parseInt(parts[1]);
        if (iterations < 10000 || iterations > 1000000) return false;
        byte[] salt = Base64.getDecoder().decode(parts[2]);
        byte[] expectedHash = Base64.getDecoder().decode(parts[3]);
        KeySpec spec = new PBEKeySpec(password.toCharArray(), salt, iterations, expectedHash.length * 8);
        byte[] actualHash = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
                .generateSecret(spec).getEncoded();
        return MessageDigest.isEqual(expectedHash, actualHash);
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        request.setCharacterEncoding(StandardCharsets.UTF_8.name());
        String email = request.getParameter("email");
        String password = request.getParameter("password");
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            response.sendRedirect("login.html?error=missing");
            return;
        }
        email = email.trim().toLowerCase();

        String sql = "SELECT client_id, full_name, password FROM clients WHERE email = ?";
        try (Connection connection = DatabaseConnection.getConnection();
             PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setString(1, email);
            try (ResultSet result = statement.executeQuery()) {
                if (result.next() && verifyPassword(password, result.getString("password"))) {
                    HttpSession session = request.getSession(true);
                    session.invalidate();
                    session = request.getSession(true);
                    session.setMaxInactiveInterval(30 * 60);
                    session.setAttribute("clientId", result.getInt("client_id"));
                    session.setAttribute("email", email);
                    session.setAttribute("fullName", result.getString("full_name"));

                    String adminEmail = System.getenv("ADMIN_EMAIL");
                    boolean admin = adminEmail != null && email.equals(adminEmail.trim().toLowerCase());
                    session.setAttribute("role", admin ? "admin" : "client");
                    response.sendRedirect(admin ? "admin.html" : "dashboard.html");
                    return;
                }
            }
            response.sendRedirect("login.html?error=invalid");
        } catch (Exception e) {
            getServletContext().log("Login failed.", e);
            response.sendRedirect("login.html?error=server");
        }
    }
}