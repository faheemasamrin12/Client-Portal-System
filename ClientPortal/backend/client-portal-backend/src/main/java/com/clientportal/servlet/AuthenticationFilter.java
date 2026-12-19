package com.clientportal.servlet;

import java.io.IOException;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebFilter("/*")
public class AuthenticationFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response,
                         FilterChain chain) throws IOException, ServletException {
        HttpServletRequest http = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        httpResponse.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        httpResponse.setHeader("X-Content-Type-Options", "nosniff");
        httpResponse.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
        httpResponse.setHeader("X-Frame-Options", "DENY");

        String uri = http.getRequestURI();
        String context = http.getContextPath();
        String path = uri.substring(context.length());

        boolean publicPage = path.equals("/") || path.endsWith("/index.html")
                || path.endsWith("/index.jsp") || path.endsWith("/login.html")
                || path.endsWith("/register.html") || path.equals("/login")
                || path.equals("/register") || path.equals("/test")
                || path.startsWith("/css/") || path.startsWith("/js/")
                || path.startsWith("/assets/");

        if (!publicPage && !SessionUtil.isAuthenticated(http)) {
            if (path.startsWith("/api/") || path.startsWith("/documents/")) {
                httpResponse.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                httpResponse.setContentType("application/json");
                httpResponse.getWriter().write("{\"error\":\"Authentication required\"}");
            } else {
                httpResponse.sendRedirect(context + "/login.html?error=auth");
            }
            return;
        }

        if (path.equals("/admin.html") && !SessionUtil.isAdmin(http)) {
            httpResponse.sendRedirect(context + "/dashboard.html");
            return;
        }

        if (path.startsWith("/api/admin") && !SessionUtil.isAdmin(http)) {
            httpResponse.setStatus(HttpServletResponse.SC_FORBIDDEN);
            httpResponse.setContentType("application/json");
            httpResponse.getWriter().write("{\"error\":\"Administrator access required\"}");
            return;
        }

        chain.doFilter(request, response);
    }
}
