package com.clientportal.servlet;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.Set;

import com.clientportal.DatabaseConnection;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.MultipartConfig;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Part;

@WebServlet(urlPatterns={"/documents/upload","/documents/download"})
@MultipartConfig(fileSizeThreshold=1024*1024,maxFileSize=10*1024*1024,maxRequestSize=12*1024*1024)
public class DocumentServlet extends HttpServlet {
    private static final Set<String> ALLOWED = Set.of("pdf","doc","docx","xls","xlsx","png","jpg","jpeg","txt");

    @Override
    protected void doPost(HttpServletRequest request,HttpServletResponse response) throws ServletException,IOException {
        if(!SessionUtil.isAuthenticated(request)){response.sendRedirect(request.getContextPath()+"/login.html?error=auth");return;}
        Part part=request.getPart("documentFile");
        if(part==null||part.getSize()==0){response.sendRedirect("../documents.html?error=missing");return;}
        String original=part.getSubmittedFileName();
        String safe=original==null?"":original.replaceAll("[^a-zA-Z0-9._-]","_");
        int dot=safe.lastIndexOf('.'); String ext=dot>=0?safe.substring(dot+1).toLowerCase():"";
        if(!ALLOWED.contains(ext)||safe.length()>255){response.sendRedirect("../documents.html?error=type");return;}
        try{
            File dir=new File(getServletContext().getRealPath("/WEB-INF/uploads")); if(!dir.exists()&&!dir.mkdirs())throw new IOException("Cannot create upload directory");
            String stored=System.currentTimeMillis()+"-"+safe; File target=new File(dir,stored);
            Files.copy(part.getInputStream(),target.toPath(),StandardCopyOption.REPLACE_EXISTING);
            try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement("INSERT INTO documents(client_id,file_name,file_path) VALUES(?,?,?)")){p.setInt(1,SessionUtil.clientId(request));p.setString(2,safe);p.setString(3,"/WEB-INF/uploads/"+stored);p.executeUpdate();}
            response.sendRedirect("../documents.html?success=true");
        } catch (IOException | java.sql.SQLException e) {
            getServletContext().log("Document upload failed", e);
            response.sendRedirect("../documents.html?error=server");
        }
    }

    @Override
    protected void doGet(HttpServletRequest request,HttpServletResponse response) throws IOException {
        String id=request.getParameter("id");
        if(id==null){response.sendError(400);return;}
        try{
            int documentId=Integer.parseInt(id); int clientId=SessionUtil.clientId(request);
            String sql=SessionUtil.isAdmin(request)?"SELECT file_name,file_path FROM documents WHERE document_id=?":"SELECT file_name,file_path FROM documents WHERE document_id=? AND client_id=?";
            try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,documentId);if(!SessionUtil.isAdmin(request))p.setInt(2,clientId);try(ResultSet r=p.executeQuery()){if(!r.next()){response.sendError(404);return;} String path=r.getString("file_path");File file=new File(getServletContext().getRealPath(path));if(!file.exists()){response.sendError(404);return;}response.setHeader("Content-Disposition","attachment; filename=\""+r.getString("file_name")+"\"");response.setContentType(getServletContext().getMimeType(file.getName()) != null ? getServletContext().getMimeType(file.getName()) : "application/octet-stream");response.setContentLengthLong(file.length());Files.copy(file.toPath(),response.getOutputStream());}}
        } catch (NumberFormatException e) {
            response.sendError(HttpServletResponse.SC_BAD_REQUEST);
        } catch (IOException | java.sql.SQLException e) {
            getServletContext().log("Document download failed", e);
            response.sendError(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
        }
    }
}
