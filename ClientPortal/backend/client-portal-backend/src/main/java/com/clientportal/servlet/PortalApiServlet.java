package com.clientportal.servlet;

import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

import com.clientportal.DatabaseConnection;

import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebServlet("/api/*")
public class PortalApiServlet extends HttpServlet {

    private static String json(String value) {
        if (value == null) return "null";
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r") + "\"";
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int clientId = SessionUtil.clientId(request);
        String path = request.getPathInfo() == null ? "" : request.getPathInfo();
        try {
            switch (path) {
                case "/profile" -> profile(response, clientId);
                case "/projects" -> projects(response, clientId);
                case "/documents" -> documents(response, clientId);
                case "/invoices" -> invoices(response, clientId);
                case "/tickets" -> tickets(response, clientId);
                case "/messages" -> messages(response, clientId);
                case "/dashboard" -> dashboard(response, clientId);
                case "/admin/summary" -> adminSummary(response);
                case "/admin/clients" -> adminClients(response);
                case "/admin/projects" -> adminProjects(response);
                case "/admin/documents" -> adminDocuments(response);
                case "/admin/tickets" -> adminTickets(response);
                case "/admin/invoices" -> adminInvoices(response);
                default -> SessionUtil.json(response, 404, "{\"error\":\"Unknown API endpoint\"}");
            }
        } catch (Exception e) {
            getServletContext().log("Portal API failed: " + path, e);
            SessionUtil.json(response, 500, "{\"error\":\"Unable to load data\"}");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.setCharacterEncoding("UTF-8");
        int clientId = SessionUtil.clientId(request);
        String path = request.getPathInfo() == null ? "" : request.getPathInfo();
        try {
            switch (path) {
                case "/profile" -> updateProfile(request, response, clientId);
                case "/tickets" -> createTicket(request, response, clientId);
                case "/messages" -> createMessage(request, response, clientId);
                case "/admin/project" -> { if (SessionUtil.isAdmin(request)) updateProject(request, response); else SessionUtil.json(response,403,"{\"error\":\"Administrator access required\"}"); }
                case "/admin/ticket-status" -> { if (SessionUtil.isAdmin(request)) updateTicketStatus(request, response); else SessionUtil.json(response,403,"{\"error\":\"Administrator access required\"}"); }
                case "/admin/invoice-status" -> { if (SessionUtil.isAdmin(request)) updateInvoiceStatus(request, response); else SessionUtil.json(response,403,"{\"error\":\"Administrator access required\"}"); }
                default -> SessionUtil.json(response,404,"{\"error\":\"Unknown API endpoint\"}");
            }
        } catch (Exception e) {
            getServletContext().log("Portal API POST failed: " + path, e);
            SessionUtil.json(response, 500, "{\"error\":\"Unable to save data\"}");
        }
    }

    private void profile(HttpServletResponse response, int clientId) throws Exception {
        String sql = "SELECT client_id, full_name, email, phone, company_name, address FROM clients WHERE client_id=?";
        try (Connection c=DatabaseConnection.getConnection(); PreparedStatement p=c.prepareStatement(sql)) {
            p.setInt(1, clientId); try(ResultSet r=p.executeQuery()) { if(r.next()) {
                String out="{\"clientId\":"+r.getInt("client_id")+",\"name\":"+json(r.getString("full_name"))+
                        ",\"email\":"+json(r.getString("email"))+",\"phone\":"+json(r.getString("phone"))+
                        ",\"company\":"+json(r.getString("company_name"))+",\"address\":"+json(r.getString("address"))+"}";
                SessionUtil.json(response,200,out); return;
            }}
        }
        SessionUtil.json(response,404,"{\"error\":\"Profile not found\"}");
    }

    private void updateProfile(HttpServletRequest request,HttpServletResponse response,int clientId) throws Exception {
        String sql="UPDATE clients SET full_name=?, phone=?, company_name=?, address=? WHERE client_id=?";
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)) {
            String name=request.getParameter("name");
            String phone=request.getParameter("phone");
            String company=request.getParameter("company");
            String address=request.getParameter("address");
            if(name==null||name.trim().isEmpty()||name.length()>100||phone!=null&&phone.length()>20||company!=null&&company.length()>100||address!=null&&address.length()>2000){SessionUtil.json(response,400,"{\"error\":\"Invalid profile details\"}");return;}
            p.setString(1,name.trim()); p.setString(2,phone == null ? null : phone.trim());
            p.setString(3,company == null ? null : company.trim()); p.setString(4,address == null ? null : address.trim()); p.setInt(5,clientId);
            p.executeUpdate();
        }
        SessionUtil.json(response,200,"{\"success\":true}");
    }

    private void projects(HttpServletResponse response,int clientId) throws Exception {
        String sql="SELECT project_id,project_name,description,status,progress,start_date,end_date FROM projects WHERE client_id=? ORDER BY project_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)) { p.setInt(1,clientId); try(ResultSet r=p.executeQuery()) {while(r.next()){if(!first)a.append(',');first=false;
            a.append("{\"id\":").append(r.getInt("project_id")).append(",\"name\":").append(json(r.getString("project_name"))).append(",\"description\":").append(json(r.getString("description"))).append(",\"status\":").append(json(r.getString("status"))).append(",\"progress\":").append(r.getInt("progress")).append(",\"startDate\":").append(json(r.getString("start_date"))).append(",\"endDate\":").append(json(r.getString("end_date"))).append("}");}}
        } a.append(']'); SessionUtil.json(response,200,a.toString());
    }

    private void documents(HttpServletResponse response,int clientId) throws Exception {
        String sql="SELECT document_id,file_name,uploaded_at FROM documents WHERE client_id=? ORDER BY document_id DESC";
        // documents table has no status column; expose only available metadata
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("document_id")).append(",\"name\":").append(json(r.getString("file_name"))).append(",\"status\":\"Available\",\"uploadedAt\":").append(json(r.getString("uploaded_at"))).append("}");}}}
        a.append(']'); SessionUtil.json(response,200,a.toString());
    }

    private void invoices(HttpServletResponse response,int clientId) throws Exception {
        String sql="SELECT invoice_id,invoice_number,amount,status,invoice_date,due_date FROM invoices WHERE client_id=? ORDER BY invoice_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("invoice_id")).append(",\"number\":").append(json(r.getString("invoice_number"))).append(",\"amount\":").append(r.getBigDecimal("amount")).append(",\"status\":").append(json(r.getString("status"))).append(",\"invoiceDate\":").append(json(r.getString("invoice_date"))).append(",\"dueDate\":").append(json(r.getString("due_date"))).append("}");}}}
        a.append(']'); SessionUtil.json(response,200,a.toString());
    }

    private void tickets(HttpServletResponse response,int clientId) throws Exception {
        String sql="SELECT ticket_id,subject,category,priority,status,description,created_at FROM support_tickets WHERE client_id=? ORDER BY ticket_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("ticket_id")).append(",\"subject\":").append(json(r.getString("subject"))).append(",\"category\":").append(json(r.getString("category"))).append(",\"priority\":").append(json(r.getString("priority"))).append(",\"status\":").append(json(r.getString("status"))).append(",\"description\":").append(json(r.getString("description"))).append(",\"createdAt\":").append(json(r.getString("created_at"))).append("}");}}}
        a.append(']'); SessionUtil.json(response,200,a.toString());
    }

    private void createTicket(HttpServletRequest request,HttpServletResponse response,int clientId) throws Exception {
        String sql="INSERT INTO support_tickets(client_id,subject,category,priority,description,status) VALUES(?,?,?,?,?,?)";
        String subject=request.getParameter("subject");
        String category=request.getParameter("category");
        String priority=request.getParameter("priority");
        String description=request.getParameter("description");
        if(subject==null||subject.trim().isEmpty()||subject.length()>200||category==null||category.length()>100||priority==null||priority.length()>30||description==null||description.length()>5000){SessionUtil.json(response,400,"{\"error\":\"Invalid ticket details\"}");return;}
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);p.setString(2,request.getParameter("subject"));p.setString(3,request.getParameter("category"));p.setString(4,request.getParameter("priority"));p.setString(5,request.getParameter("description"));p.setString(6,"Pending");p.executeUpdate();}
        SessionUtil.json(response,200,"{\"success\":true}");
    }

    private void messages(HttpServletResponse response,int clientId) throws Exception {
        String sql="SELECT message_id,sender,message,sent_at FROM messages WHERE client_id=? ORDER BY sent_at ASC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("message_id")).append(",\"sender\":").append(json(r.getString("sender"))).append(",\"message\":").append(json(r.getString("message"))).append(",\"sentAt\":").append(json(r.getString("sent_at"))).append("}");}}}
        a.append(']'); SessionUtil.json(response,200,a.toString());
    }

    private void createMessage(HttpServletRequest request,HttpServletResponse response,int clientId) throws Exception {
        String text=request.getParameter("message"); if(text==null||text.trim().isEmpty()||text.length()>5000){SessionUtil.json(response,400,"{\"error\":\"Message is required and must be under 5000 characters\"}");return;}
        String sql="INSERT INTO messages(client_id,sender,message) VALUES(?,?,?)";
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)){p.setInt(1,clientId);p.setString(2,"Client");p.setString(3,text.trim());p.executeUpdate();}
        SessionUtil.json(response,200,"{\"success\":true}");
    }

    private void dashboard(HttpServletResponse response,int clientId) throws Exception {
        int projects=0,active=0,pendingInvoices=0;
        try(Connection c=DatabaseConnection.getConnection()) {
            try(PreparedStatement p=c.prepareStatement("SELECT COUNT(*) c FROM projects WHERE client_id=?")){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){if(r.next())projects=r.getInt("c");}}
            try(PreparedStatement p=c.prepareStatement("SELECT COUNT(*) c FROM projects WHERE client_id=? AND LOWER(status) IN ('in progress','active')")){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){if(r.next())active=r.getInt("c");}}
            try(PreparedStatement p=c.prepareStatement("SELECT COUNT(*) c FROM invoices WHERE client_id=? AND LOWER(status) NOT IN ('paid','completed')")){p.setInt(1,clientId);try(ResultSet r=p.executeQuery()){if(r.next())pendingInvoices=r.getInt("c");}}
        }
        SessionUtil.json(response,200,"{\"projects\":"+projects+",\"activeProjects\":"+active+",\"pendingInvoices\":"+pendingInvoices+"}");
    }

    private void adminSummary(HttpServletResponse response) throws Exception {
        int clients=0,projects=0,documents=0;
        try(Connection c=DatabaseConnection.getConnection(); Statement s=c.createStatement()) {try(ResultSet r=s.executeQuery("SELECT COUNT(*) c FROM clients")){if(r.next())clients=r.getInt("c");}try(ResultSet r=s.executeQuery("SELECT COUNT(*) c FROM projects WHERE LOWER(status) IN ('in progress','active')")){if(r.next())projects=r.getInt("c");}try(ResultSet r=s.executeQuery("SELECT COUNT(*) c FROM documents")){if(r.next())documents=r.getInt("c");}}
        SessionUtil.json(response,200,"{\"clients\":"+clients+",\"activeProjects\":"+projects+",\"documents\":"+documents+"}");
    }

    private void adminClients(HttpServletResponse response) throws Exception {
        String sql="SELECT client_id,full_name,email,COALESCE(company_name,'') company_name FROM clients ORDER BY client_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql);ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("client_id")).append(",\"name\":").append(json(r.getString("full_name"))).append(",\"email\":").append(json(r.getString("email"))).append(",\"company\":").append(json(r.getString("company_name"))).append(",\"status\":\"Active\"}");}}
        a.append(']');SessionUtil.json(response,200,a.toString());
    }

    private void adminProjects(HttpServletResponse response) throws Exception {
        String sql="SELECT p.project_id,p.project_name,c.full_name,p.progress,p.status FROM projects p JOIN clients c ON c.client_id=p.client_id ORDER BY p.project_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql);ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("project_id")).append(",\"name\":").append(json(r.getString("project_name"))).append(",\"client\":").append(json(r.getString("full_name"))).append(",\"progress\":").append(r.getInt("progress")).append(",\"status\":").append(json(r.getString("status"))).append("}");}}
        a.append(']');SessionUtil.json(response,200,a.toString());
    }

    private void adminDocuments(HttpServletResponse response) throws Exception {
        String sql="SELECT d.document_id,d.file_name,c.full_name,d.uploaded_at FROM documents d JOIN clients c ON c.client_id=d.client_id ORDER BY d.document_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql);ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("document_id")).append(",\"name\":").append(json(r.getString("file_name"))).append(",\"client\":").append(json(r.getString("full_name"))).append(",\"status\":\"Available\",\"uploadedAt\":").append(json(r.getString("uploaded_at"))).append("}");}}
        a.append(']');SessionUtil.json(response,200,a.toString());
    }

    private void adminTickets(HttpServletResponse response) throws Exception {
        String sql="SELECT t.ticket_id,t.subject,c.full_name,t.category,t.priority,t.status FROM support_tickets t JOIN clients c ON c.client_id=t.client_id ORDER BY t.ticket_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql);ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("ticket_id")).append(",\"subject\":").append(json(r.getString("subject"))).append(",\"client\":").append(json(r.getString("full_name"))).append(",\"category\":").append(json(r.getString("category"))).append(",\"priority\":").append(json(r.getString("priority"))).append(",\"status\":").append(json(r.getString("status"))).append("}");}}
        a.append(']');SessionUtil.json(response,200,a.toString());
    }

    private void adminInvoices(HttpServletResponse response) throws Exception {
        String sql="SELECT i.invoice_id,i.invoice_number,c.full_name,i.amount,i.status,i.invoice_date,i.due_date FROM invoices i JOIN clients c ON c.client_id=i.client_id ORDER BY i.invoice_id DESC";
        StringBuilder a=new StringBuilder("["); boolean first=true;
        try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql);ResultSet r=p.executeQuery()){while(r.next()){if(!first)a.append(',');first=false;a.append("{\"id\":").append(r.getInt("invoice_id")).append(",\"number\":").append(json(r.getString("invoice_number"))).append(",\"client\":").append(json(r.getString("full_name"))).append(",\"amount\":").append(r.getBigDecimal("amount")).append(",\"status\":").append(json(r.getString("status"))).append(",\"invoiceDate\":").append(json(r.getString("invoice_date"))).append(",\"dueDate\":").append(json(r.getString("due_date"))).append("}");}}
        a.append(']');SessionUtil.json(response,200,a.toString());
    }

    private void updateProject(HttpServletRequest request,HttpServletResponse response) throws Exception { updateStatus(request,response,"UPDATE projects SET status=?,progress=? WHERE project_id=?",true); }
    private void updateTicketStatus(HttpServletRequest request,HttpServletResponse response) throws Exception { updateStatus(request,response,"UPDATE support_tickets SET status=? WHERE ticket_id=?",false); }
    private void updateInvoiceStatus(HttpServletRequest request,HttpServletResponse response) throws Exception { updateStatus(request,response,"UPDATE invoices SET status=? WHERE invoice_id=?",false); }

    private void updateStatus(HttpServletRequest request,HttpServletResponse response,String sql,boolean withProgress) throws Exception {
        try {
            int id=Integer.parseInt(request.getParameter("id"));
            String status=request.getParameter("status");
            if(id<=0||status==null||status.trim().isEmpty()||status.length()>50){SessionUtil.json(response,400,"{\"error\":\"Invalid update details\"}");return;}
            try(Connection c=DatabaseConnection.getConnection();PreparedStatement p=c.prepareStatement(sql)) {
                p.setString(1,status.trim());
                if(withProgress){
                    int progress=Integer.parseInt(request.getParameter("progress"));
                    if(progress<0||progress>100){SessionUtil.json(response,400,"{\"error\":\"Invalid progress\"}");return;}
                    p.setInt(2,progress); p.setInt(3,id);
                }else p.setInt(2,id);
                p.executeUpdate();
            }
            SessionUtil.json(response,200,"{\"success\":true}");
        } catch(NumberFormatException e){SessionUtil.json(response,400,"{\"error\":\"Invalid numeric update details\"}");}
    }
}
