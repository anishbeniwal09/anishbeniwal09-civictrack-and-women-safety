<<<<<<< HEAD
# anishbeniwal09-civictrack-and-women-safety
=======
# Civic Issue & Women Safety System

## Overview
A full-stack web application built with:
- Frontend: HTML, Tailwind CSS, JavaScript
- Backend: Java Spring Boot with Maven
- Database: MySQL
- Authentication: JWT + OTP + role-based admin/user access
- Real-time updates: Server-Sent Events (SSE)
- Image upload: Stored in local `uploads/` folder
- Map integration: OpenStreetMap / Leaflet

## Project Structure
```
frontend/
  index.html
  register.html
  dashboard.html
  report.html
  issues.html
  safety.html
  auth.js
  dashboard.js
  report.js
  issues.js
  safety.js
backend/
  pom.xml
  src/main/java/com/civicissues/
    CivicIssueWomenSafetySystemApplication.java
    config/
      DataInitializer.java
      JwtAuthenticationFilter.java
      SecurityConfig.java
      WebConfig.java
    controller/
      AuthController.java
      IssueController.java
    dto/
      ApiResponse.java
      IssueRequest.java
      JwtResponse.java
      LoginRequest.java
      OtpRequest.java
      RegisterRequest.java
      StatusUpdateRequest.java
    entity/
      Issue.java
      User.java
    repository/
      IssueRepository.java
      UserRepository.java
    service/
      IssueBroadcastService.java
      JwtService.java
      OtpService.java
      UserDetailsServiceImpl.java
  src/main/resources/application.properties
database/
  schema.sql
  init_data.sql
uploads/ (generated at runtime)
```

## MySQL Setup
1. Start MySQL and create the database schema:
   ```sql
   SOURCE database/schema.sql;
   ```
2. Use credentials:
   - Host: `localhost`
   - Port: `3306`
   - Username: `root`
   - Password: `anish`

## Backend Setup
1. Open a terminal in `backend/`.
2. Build the Spring Boot application:
   ```bash
   mvn clean package
   ```
3. Run the backend:
   ```bash
   mvn spring-boot:run
   ```
4. Backend endpoints:
   - `POST /auth/register`
   - `POST /auth/login`
   - `POST /auth/request-otp`
   - `POST /auth/login-otp`
   - `POST /issues/create`
   - `GET /issues/all`
   - `GET /issues/my`
   - `PUT /issues/update-status`
   - `GET /issues/stream`

## Frontend Setup
1. Open `frontend/` in a static server or open the HTML files directly.
2. Recommended quick server (Node.js installed):
   ```bash
   npx http-server . -p 5500
   ```
3. Access UI at `http://localhost:5500/index.html`.

## Admin Credentials
- Admin user is created automatically at runtime:
  - Email: `admin@civicissues.local`
  - Password: `admin123`

## Running Locally
1. Start MySQL.
2. Run backend with Maven.
3. Serve frontend via static server.
4. Open browser and use the app.

## Docker Deployment
### Backend Dockerfile
```Dockerfile
FROM eclipse-temurin:17-jdk-jammy
WORKDIR /app
COPY backend/pom.xml backend/
COPY backend/src backend/src
RUN mvn -f backend/pom.xml clean package -DskipTests
EXPOSE 8080
CMD ["java", "-jar", "backend/target/civic-issue-women-safety-system-1.0.0.jar"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: anish
      MYSQL_DATABASE: civic_issue_system
    ports:
      - '3306:3306'
    volumes:
      - dbdata:/var/lib/mysql

  backend:
    build: .
    ports:
      - '8080:8080'
    depends_on:
      - db
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://db:3306/civic_issue_system?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: anish

volumes:
  dbdata:
```

## Notes
- Use a modern browser for Geolocation and API features.
- Image uploads are saved locally in `uploads/`.
- Issue tracking updates in real time through SSE.
>>>>>>> 10b7bfe (Initial commit: CivicTrack and Women Safety project)
