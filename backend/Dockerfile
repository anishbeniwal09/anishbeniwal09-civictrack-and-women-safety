FROM eclipse-temurin:17-jdk-jammy
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN apt-get update && apt-get install -y maven && mvn clean package -DskipTests
EXPOSE 8080
CMD ["java", "-jar", "target/civic-issue-women-safety-system-1.0.0.jar"]
