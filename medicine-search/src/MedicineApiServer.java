
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

public class MedicineApiServer {

    private static MedicineSearchEngine engine;

    public static void main(String[] args) throws Exception {

        if (args.length < 2) {
            System.out.println(
                "Usage: MedicineApiServer <medicineIndexPath> <genericIndexPath>"
            );
            return;
        }

        engine = new MedicineSearchEngine(args[0], args[1]);

        String portValue = System.getenv("PORT");

        int port = (portValue == null || portValue.isBlank())
            ? 8081
            : Integer.parseInt(portValue);

        HttpServer server = HttpServer.create(
            new InetSocketAddress("0.0.0.0", port), 0
        );

        server.createContext("/api/health", exchange -> {
            addCors(exchange);

            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            sendJson(exchange, 200,
                "{\"status\":\"OK\",\"message\":\"HealthBridge Medicine API is running\"}"
            );
        });

        server.createContext("/api/medicines", exchange -> {
            addCors(exchange);

            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                sendJson(exchange, 405,
                    "{\"error\":\"Only GET requests are allowed\"}"
                );
                return;
            }

            try {
                String query = getQueryParameter(
                    exchange.getRequestURI().getRawQuery(), "query"
                );

                if (query == null || query.trim().length() < 2) {
                    sendJson(exchange, 400,
                        "{\"error\":\"Please enter at least 2 characters\"}"
                    );
                    return;
                }

                List<String> results = engine.search(query, 20);

                StringBuilder json = new StringBuilder();

                json.append("{\"query\":\"")
                    .append(escapeJson(query))
                    .append("\",\"totalResults\":")
                    .append(results.size())
                    .append(",\"results\":[");

                for (int i = 0; i < results.size(); i++) {
                    if (i > 0) {
                        json.append(",");
                    }

                    json.append("{\"details\":\"")
                        .append(escapeJson(results.get(i)))
                        .append("\"}");
                }

                json.append("]}");

                sendJson(exchange, 200, json.toString());

            } catch (Exception e) {
                e.printStackTrace();

                sendJson(exchange, 500,
                    "{\"error\":\"Medicine search failed\"}"
                );
            }
        });

        server.start();

        System.out.println("====================================");
        System.out.println("HealthBridge Medicine API Started");
        System.out.println("API Port: " + port);
        System.out.println("Health: http://localhost:" + port + "/api/health");
        System.out.println("====================================");
    }

    private static void addCors(HttpExchange exchange) {

        String origin = exchange.getRequestHeaders()
            .getFirst("Origin");

        if ("http://localhost:5173".equals(origin)
            || "https://health-bridge-omega-five.vercel.app".equals(origin)) {

            exchange.getResponseHeaders().set(
                "Access-Control-Allow-Origin", origin
            );

            exchange.getResponseHeaders().set("Vary", "Origin");
        }

        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Methods", "GET, OPTIONS"
        );

        exchange.getResponseHeaders().set(
            "Access-Control-Allow-Headers", "Content-Type"
        );
    }

    private static String getQueryParameter(
            String rawQuery, String key) throws Exception {

        if (rawQuery == null) {
            return null;
        }

        for (String parameter : rawQuery.split("&")) {

            String[] parts = parameter.split("=", 2);

            String name = URLDecoder.decode(
                parts[0], StandardCharsets.UTF_8
            );

            if (name.equals(key)) {
                return parts.length > 1
                    ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8)
                    : "";
            }
        }

        return null;
    }

    private static String escapeJson(String value) {

        StringBuilder escaped = new StringBuilder();

        for (char c : value.toCharArray()) {

            switch (c) {
                case '"': escaped.append("\\\""); break;
                case '\\': escaped.append("\\\\"); break;
                case '\n': escaped.append("\\n"); break;
                case '\r': escaped.append("\\r"); break;
                case '\t': escaped.append("\\t"); break;

                default:
                    if (c < 32) {
                        escaped.append(
                            String.format("\\u%04x", (int) c)
                        );
                    } else {
                        escaped.append(c);
                    }
            }
        }

        return escaped.toString();
    }

    private static void sendJson(
            HttpExchange exchange, int status, String response)
            throws IOException {

        byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

        exchange.getResponseHeaders().set(
            "Content-Type", "application/json; charset=UTF-8"
        );

        exchange.sendResponseHeaders(status, bytes.length);

        try (OutputStream output = exchange.getResponseBody()) {
            output.write(bytes);
        }
    }
}
