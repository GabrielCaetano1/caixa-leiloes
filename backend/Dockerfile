# Build com Maven wrapper (JDK 21) e execução só com JRE, sem root.
FROM docker.io/library/eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B -DskipTests package && cp target/*.jar app.jar

FROM docker.io/library/eclipse-temurin:21-jre
RUN useradd --system --uid 10001 app
WORKDIR /app
COPY --from=build /app/app.jar app.jar
USER app
EXPOSE 8080
# JWT_SECRET (>= 32 bytes), DATABASE_URL/USER/PASSWORD e CORS_ORIGINS vêm do ambiente. Nunca use o perfil dev.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
